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
"""Seeded blind side-by-side comparison with optional position-swap check."""

from __future__ import annotations

import json
import pathlib
import random
import re
import sys
from collections.abc import Callable
from typing import Any

from eval_lib import parse_json_strict, write_json
from eval_lib.schema_check import load_schema, validate_instance

sys.dont_write_bytecode = True

_REDACT_PATTERNS: tuple[tuple[str, str], ...] = (
    (r'\b[0-9a-f]{40}\b', '<REDACTED_SHA>'),
    (r'\b[0-9a-f]{64}\b', '<REDACTED_SHA256>'),
    (
        r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?',
        '<REDACTED_TS>',
    ),
    (r'\b(?:with_skill|without_skill)\b', '<REDACTED_ARM>'),
)


def strip_identifying_metadata(text: str) -> str:
    """Removes revision SHAs, ISO timestamps, and arm labels before judging."""
    cleaned = text
    for pattern, repl in _REDACT_PATTERNS:
        cleaned = re.sub(pattern, repl, cleaned)
    return cleaned


def assign_blind_labels(
    left_label: str,
    right_label: str,
    seed: int,
) -> dict[str, str]:
    """Deterministically maps anonymized labels `A`/`B` to revision labels."""
    rng = random.Random(seed)  # noqa: S311
    if rng.choice([True, False]):
        return {'A': left_label, 'B': right_label}
    return {'A': right_label, 'B': left_label}


def _collect_artifact_text(trial_dir: pathlib.Path) -> str:
    """Reads and sanitizes outputs + assistant messages from a trial dir."""
    parts: list[str] = []
    for base in (trial_dir / 'outputs', trial_dir / 'workdir' / 'outputs'):
        if base.is_dir():
            for entry in sorted(base.rglob('*')):
                if entry.is_file() and not entry.is_symlink():
                    rel = entry.relative_to(trial_dir).as_posix()
                    parts.append(
                        f'### {rel}\n'
                        + entry.read_text(encoding='utf-8', errors='replace')
                    )
    trace_path = trial_dir / 'trace.jsonl'
    if trace_path.is_file():
        for raw in trace_path.read_text(
            encoding='utf-8', errors='replace'
        ).splitlines():
            line = raw.strip()
            if not line:
                continue
            try:
                ev = parse_json_strict(line)
            except ValueError:
                continue
            if isinstance(ev, dict) and ev.get('type') == 'assistant_message':
                content = str(ev.get('content', ''))
                if content:
                    parts.append(content)
    return strip_identifying_metadata('\n\n'.join(parts))


def _unblind_winner(winner: str, mapping: dict[str, str]) -> str:
    """Maps `A`/`B`/`tie` back to the underlying candidate label."""
    if winner in ('A', 'B'):
        return mapping[winner]
    return 'tie'


def compare_blind(
    left_label: str,
    left_dir: pathlib.Path,
    right_label: str,
    right_dir: pathlib.Path,
    out_dir: pathlib.Path,
    seed: int,
    judge_fn: Callable[[str, str], dict[str, Any]],
    position_swap: bool = True,
    schema_root: pathlib.Path | None = None,
) -> dict[str, Any]:
    """Runs blinded A/B comparison, saves mapping separately, and unblinds.

    Args:
        left_label: Human identifier for first candidate (e.g., `baseline`).
        left_dir: Trial directory for first candidate.
        right_label: Human identifier for second candidate (e.g., `candidate`).
        right_dir: Trial directory for second candidate.
        out_dir: Directory where `mapping.json` and `comparison.json` are written.
        seed: Explicit PRNG seed for reproducible A/B assignment.
        judge_fn: Callable `(text_a, text_b) -> dict` conforming to schema.
        position_swap: If True, also runs `(B, A)` and marks flip `inconclusive`.
        schema_root: Optional directory containing `blind-compare.schema.json`.
    """
    if left_label == right_label:
        raise ValueError('left_label and right_label must differ')
    schema = load_schema('blind-compare.schema.json', schema_root=schema_root)
    texts = {
        left_label: _collect_artifact_text(left_dir),
        right_label: _collect_artifact_text(right_dir),
    }
    mapping = assign_blind_labels(left_label, right_label, seed)
    write_json(out_dir / 'mapping.json', {'seed': seed, 'mapping': mapping})

    verdict_1 = judge_fn(texts[mapping['A']], texts[mapping['B']])
    errs_1 = validate_instance(verdict_1, schema)
    if errs_1:
        raise ValueError(f'Invalid blind judge output (pass 1): {errs_1}')
    winner_1 = _unblind_winner(str(verdict_1['winner']), mapping)

    result: dict[str, Any] = {
        'seed': seed,
        'left': left_label,
        'right': right_label,
        'pass_1': {
            'mapping': mapping,
            'raw_winner': verdict_1['winner'],
            'unblinded_winner': winner_1,
            'verdict': verdict_1,
        },
        'final_winner': winner_1,
        'position_consistent': True,
    }

    if position_swap:
        swapped = {'A': mapping['B'], 'B': mapping['A']}
        verdict_2 = judge_fn(texts[swapped['A']], texts[swapped['B']])
        errs_2 = validate_instance(verdict_2, schema)
        if errs_2:
            raise ValueError(f'Invalid blind judge output (pass 2): {errs_2}')
        winner_2 = _unblind_winner(str(verdict_2['winner']), swapped)
        consistent = winner_1 == winner_2
        result['pass_2'] = {
            'mapping': swapped,
            'raw_winner': verdict_2['winner'],
            'unblinded_winner': winner_2,
            'verdict': verdict_2,
        }
        result['position_consistent'] = consistent
        if not consistent:
            result['final_winner'] = 'inconclusive'

    write_json(out_dir / 'comparison.json', result)
    return result


def load_blind_judge_prompt(
    text_a: str,
    text_b: str,
    task_prompt: str,
    schema: dict[str, Any],
) -> tuple[str, str]:
    """Formats anonymized judge messages for live blind comparison."""
    system = (
        'You are an impartial evaluator comparing two anonymized agent outputs '
        '(A and B). Return ONLY valid JSON matching the schema.'
    )
    user = (
        f'## Task\n{task_prompt}\n\n'
        f'## Candidate A\n{text_a[:12000]}\n\n'
        f'## Candidate B\n{text_b[:12000]}\n\n'
        f'## Schema\n```json\n{json.dumps(schema, indent=2)}\n```\n'
    )
    return system, user
