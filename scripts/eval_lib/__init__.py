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
"""Pure-stdlib evaluation framework library for agent skills."""

from __future__ import annotations

import hashlib
import json
import pathlib
import sys
from typing import Any

sys.dont_write_bytecode = True

FRAMEWORK_ROOT: pathlib.Path = pathlib.Path(__file__).resolve().parents[2]

_SKIP_DIRS: frozenset[str] = frozenset({
    'node_modules',
    '__pycache__',
    'venv',
    'dist',
    'build',
})

DEFAULT_WORKSPACE_DIR = '.eval-workspaces'


def _reject_json_constant(token: str) -> Any:
    """Rejects non-standard JSON tokens (NaN, Infinity, -Infinity)."""
    raise ValueError(f'Non-RFC-8259 JSON constant: {token}')


def load_json_strict(path: pathlib.Path) -> Any:
    """Loads UTF-8 JSON with strict RFC-8259 constant rejection."""
    text = path.read_text(encoding='utf-8')
    return json.loads(text, parse_constant=_reject_json_constant)


def parse_json_strict(text: str) -> Any:
    """Parses a JSON string with strict RFC-8259 constant rejection."""
    return json.loads(text, parse_constant=_reject_json_constant)


def write_json(path: pathlib.Path, payload: Any) -> None:
    """Writes deterministic UTF-8 JSON with trailing newline."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(payload, indent=2, sort_keys=False, allow_nan=False) + '\n',
        encoding='utf-8',
    )


def sha256_file(path: pathlib.Path) -> str:
    """Returns lowercase hex SHA-256 digest of a file."""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def discover_skills(root: pathlib.Path) -> list[tuple[str, pathlib.Path]]:
    """Returns sorted `(domain, skill_dir)` tuples for all repository skills.

    Supports three repository layouts:
      1. Single-skill: `<root>/SKILL.md` -> `('default', root)`
      2. Flat: `<root>/skills/<skill>/SKILL.md` -> `('default', skill_dir)`
      3. Multi-domain: `<root>/<domain>/skills/<skill>/SKILL.md`
    """
    resolved = root.resolve()
    if not resolved.is_dir():
        return []
    if (resolved / 'SKILL.md').is_file():
        return [('default', resolved)]

    found: list[tuple[str, pathlib.Path]] = []
    flat_root = resolved / 'skills'
    if flat_root.is_dir():
        for entry in sorted(flat_root.iterdir()):
            if (
                entry.is_dir()
                and not entry.name.startswith('.')
                and (entry / 'SKILL.md').is_file()
            ):
                found.append(('default', entry))

    for domain_dir in sorted(resolved.iterdir()):
        if (
            not domain_dir.is_dir()
            or domain_dir.name.startswith('.')
            or domain_dir.name in _SKIP_DIRS
        ):
            continue
        skills_root = domain_dir / 'skills'
        if not skills_root.is_dir():
            continue
        for entry in sorted(skills_root.iterdir()):
            if (
                entry.is_dir()
                and not entry.name.startswith('.')
                and (entry / 'SKILL.md').is_file()
            ):
                found.append((domain_dir.name, entry))

    found.sort(key=lambda item: (item[0], item[1].name))
    return found


def resolve_skill(
    root: pathlib.Path,
    skill_name: str,
) -> tuple[str, pathlib.Path] | None:
    """Finds a skill by name or 'domain/skill' selector."""
    for domain, sdir in discover_skills(root):
        if sdir.name == skill_name or f'{domain}/{sdir.name}' == skill_name:
            return domain, sdir
    return None
