# Copyright 2026 agent-skills-eval contributors
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
"""Lightweight pure-stdlib JSON Schema validator for evaluation contracts.

Supports the Draft 2020-12 subset used across `schemas/eval/*.schema.json`:
`type`, `const`, `enum`, `required`, `properties`, `additionalProperties`,
`items`, `minItems`, `maxItems`, `minLength`, `maxLength`, `pattern`,
`minimum`, and `maximum`.
"""

from __future__ import annotations

import pathlib
import re
import sys
from typing import Any

from eval_lib import FRAMEWORK_ROOT, load_json_strict

sys.dont_write_bytecode = True

QUADRANTS: frozenset[str] = frozenset({
    'explicit',
    'implicit',
    'contextual',
    'negative',
})


def _matches_type(value: Any, expected: str) -> bool:
    """Checks JSON Schema primitive type without treating bool as integer."""
    if expected == 'object':
        return isinstance(value, dict)
    if expected == 'array':
        return isinstance(value, list)
    if expected == 'string':
        return isinstance(value, str)
    if expected == 'boolean':
        return isinstance(value, bool)
    if expected == 'integer':
        return isinstance(value, int) and not isinstance(value, bool)
    if expected == 'number':
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if expected == 'null':
        return value is None
    return False


def _json_equal(left: Any, right: Any) -> bool:
    """Compares JSON values without treating bool as int."""
    if isinstance(left, bool) != isinstance(right, bool):
        return False
    return bool(left == right)


def validate_instance(
    instance: Any,
    schema: dict[str, Any],
    path: str = '$',
) -> list[str]:
    """Validates `instance` against a JSON Schema subset; returns error list."""
    errors: list[str] = []
    expected_type = schema.get('type')
    if isinstance(expected_type, str) and not _matches_type(
        instance, expected_type
    ):
        errors.append(
            f'{path}: expected type {expected_type!r}, '
            f'got {type(instance).__name__!r}'
        )
        return errors
    if isinstance(expected_type, list) and not any(
        _matches_type(instance, t) for t in expected_type
    ):
        errors.append(
            f'{path}: expected one of {expected_type!r}, '
            f'got {type(instance).__name__!r}'
        )
        return errors

    if 'const' in schema and not _json_equal(instance, schema['const']):
        errors.append(f'{path}: expected const {schema["const"]!r}')
    if 'enum' in schema and not any(
        _json_equal(instance, opt) for opt in schema['enum']
    ):
        errors.append(
            f'{path}: value {instance!r} not in enum {schema["enum"]!r}'
        )

    if isinstance(instance, str):
        if 'minLength' in schema and len(instance) < schema['minLength']:
            errors.append(f'{path}: length < minLength {schema["minLength"]}')
        if 'maxLength' in schema and len(instance) > schema['maxLength']:
            errors.append(f'{path}: length > maxLength {schema["maxLength"]}')
        if 'pattern' in schema and re.search(schema['pattern'], instance) is None:
            errors.append(f'{path}: does not match pattern {schema["pattern"]!r}')

    if isinstance(instance, (int, float)) and not isinstance(instance, bool):
        if 'minimum' in schema and instance < schema['minimum']:
            errors.append(f'{path}: {instance} < minimum {schema["minimum"]}')
        if 'maximum' in schema and instance > schema['maximum']:
            errors.append(f'{path}: {instance} > maximum {schema["maximum"]}')

    if isinstance(instance, list):
        if 'minItems' in schema and len(instance) < schema['minItems']:
            errors.append(f'{path}: len < minItems {schema["minItems"]}')
        if 'maxItems' in schema and len(instance) > schema['maxItems']:
            errors.append(f'{path}: len > maxItems {schema["maxItems"]}')
        item_schema = schema.get('items')
        if isinstance(item_schema, dict):
            for idx, item in enumerate(instance):
                errors.extend(
                    validate_instance(item, item_schema, f'{path}[{idx}]')
                )

    if isinstance(instance, dict):
        props = schema.get('properties', {})
        for req_key in schema.get('required', []):
            if req_key not in instance:
                errors.append(f'{path}: missing required key {req_key!r}')
        add_props = schema.get('additionalProperties', True)
        for key, val in instance.items():
            child_path = f'{path}.{key}'
            if key in props and isinstance(props[key], dict):
                errors.extend(validate_instance(val, props[key], child_path))
            elif add_props is False:
                errors.append(f'{path}: unexpected property {key!r}')
            elif isinstance(add_props, dict):
                errors.extend(validate_instance(val, add_props, child_path))

    return errors


def load_schema(
    schema_name: str,
    schema_root: pathlib.Path | None = None,
) -> dict[str, Any]:
    """Loads a schema file from `schemas/eval/<schema_name>`.

    Defaults to the built-in schemas shipped in `FRAMEWORK_ROOT` so target
    repositories do not need to vendor schemas and cannot spoof built-ins.
    """
    base = (
        schema_root
        if schema_root is not None
        else FRAMEWORK_ROOT / 'schemas' / 'eval'
    )
    return load_json_strict(base / schema_name)


def validate_eval_suite(
    domain: str,
    skill_dir: pathlib.Path,
    schema_root: pathlib.Path | None = None,
) -> tuple[list[str], list[str]]:
    """Validates a skill's `evals/evals.json` and optional contract files.

    Returns:
        `(errors, warnings)` tuples of human-readable diagnostic strings.
    """
    errors: list[str] = []
    warnings: list[str] = []
    evals_dir = skill_dir / 'evals'
    evals_file = evals_dir / 'evals.json'
    if not evals_file.is_file():
        return [f'{evals_file}: missing evals.json'], warnings

    try:
        suite = load_json_strict(evals_file)
    except (OSError, ValueError) as err:
        return [f'{evals_file}: invalid JSON: {err}'], warnings

    schema = load_schema('evals.schema.json', schema_root=schema_root)
    errors.extend(validate_instance(suite, schema))
    if errors:
        return errors, warnings

    if suite['skill'] != skill_dir.name:
        errors.append(
            f'$.skill {suite["skill"]!r} != directory {skill_dir.name!r}'
        )
    if suite['domain'] != domain:
        errors.append(f'$.domain {suite["domain"]!r} != domain {domain!r}')

    seen_triggers: set[str] = set()
    quadrants_present: set[str] = set()
    for trig in suite['triggers']:
        tid = trig['id']
        if tid in seen_triggers:
            errors.append(f'$.triggers: duplicate id {tid!r}')
        seen_triggers.add(tid)
        quad = trig['quadrant']
        quadrants_present.add(quad)
        if quad == 'negative' and trig['should_trigger']:
            errors.append(
                f'$.triggers.{tid}: negative control must set should_trigger=false'
            )
        if quad != 'negative' and not trig['should_trigger']:
            errors.append(
                f'$.triggers.{tid}: {quad} quadrant must set should_trigger=true'
            )

    missing_quads = sorted(QUADRANTS - quadrants_present)
    if missing_quads:
        errors.append(
            f'$.triggers: missing quadrants {missing_quads} '
            '(require explicit, implicit, contextual, negative)'
        )

    seen_evals: set[str] = set()
    categories_present: set[str] = set()
    fixtures_root = (evals_dir / 'fixtures').resolve()
    for case in suite['evals']:
        cid = case['id']
        if cid in seen_evals:
            errors.append(f'$.evals: duplicate id {cid!r}')
        seen_evals.add(cid)
        categories_present.add(case['goal_category'])
        fixture = case.get('fixture')
        if fixture:
            fix_path = (fixtures_root / fixture).resolve()
            if not fix_path.is_relative_to(fixtures_root):
                errors.append(
                    f'$.evals.{cid}.fixture: escapes evals/fixtures directory: '
                    f'{fixture}'
                )
            elif not fix_path.is_dir():
                errors.append(
                    f'$.evals.{cid}.fixture: fixture must be an existing '
                    f'directory: {fixture}'
                )
        for assertion in case.get('assertions', []):
            aid = assertion.get('id', '?')
            for rfield in ('pattern', 'command_pattern'):
                raw_pat = assertion.get(rfield)
                if raw_pat is not None:
                    if not isinstance(raw_pat, str):
                        errors.append(
                            f'$.evals.{cid}.assertions.{aid}.{rfield}: '
                            'must be a string'
                        )
                    else:
                        try:
                            re.compile(raw_pat)
                        except re.error as err:
                            errors.append(
                                f'$.evals.{cid}.assertions.{aid}.{rfield}: '
                                f'invalid regex: {err}'
                            )

    if len(suite['evals']) < 3:
        warnings.append(
            f'L2 requires >= 3 functional evals; found {len(suite["evals"])}'
        )
    if len(categories_present) < 2:
        warnings.append(
            'L2 requires >= 2 goal_category values; '
            f'found {sorted(categories_present)}'
        )

    rubric_override = evals_dir / 'rubric.schema.json'
    if rubric_override.is_file():
        try:
            load_json_strict(rubric_override)
        except (OSError, ValueError) as err:
            errors.append(f'{rubric_override}: invalid JSON: {err}')

    cert_file = evals_dir / 'certification.json'
    if cert_file.is_file():
        try:
            cert = load_json_strict(cert_file)
            cert_schema = load_schema(
                'certification.schema.json', schema_root=schema_root
            )
            errors.extend(
                validate_instance(cert, cert_schema, 'certification$')
            )
        except (OSError, ValueError) as err:
            errors.append(f'{cert_file}: invalid JSON: {err}')

    return errors, warnings
