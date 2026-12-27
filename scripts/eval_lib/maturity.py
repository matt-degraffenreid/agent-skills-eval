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
"""L1-L5 skill certification scorer reusing existing repository gates."""

from __future__ import annotations

import datetime as dt
import pathlib
import re
import subprocess
import sys
from typing import Any

from eval_lib import load_json_strict, parse_json_strict, sha256_file
from eval_lib.grader_deterministic import build_extended_secret_rules
from eval_lib.schema_check import load_schema, validate_eval_suite, validate_instance

sys.dont_write_bytecode = True

_NAME_RE = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
_NEG_CUE_RE = re.compile(
    r'\b(?:do not use|don\'t use|not for|avoid using)\b', re.IGNORECASE
)
_TIER_NAMES: dict[str, str] = {
    'L0': 'Unverified',
    'L1': 'Declared',
    'L2': 'Evaluated',
    'L3': 'Hardened',
    'L4': 'Supported',
    'L5': 'SOTA',
}


def _parse_frontmatter(skill_md: pathlib.Path) -> dict[str, str]:
    """Extracts top-level `name` and `description` from SKILL.md frontmatter."""
    text = skill_md.read_text(encoding='utf-8', errors='replace')
    match = re.match(r'^---\n(.*?)\n---\n?', text, re.DOTALL)
    if not match:
        return {}
    data: dict[str, str] = {}
    lines = match.group(1).splitlines()
    idx = 0
    while idx < len(lines):
        line = lines[idx]
        if ':' in line and not line.startswith(' '):
            key, raw = line.split(':', 1)
            val = raw.strip()
            if val in ('>-', '>', '|', '|-'):
                parts: list[str] = []
                idx += 1
                while idx < len(lines) and (
                    lines[idx].startswith('  ') or not lines[idx].strip()
                ):
                    parts.append(lines[idx].strip())
                    idx += 1
                data[key.strip()] = ' '.join(p for p in parts if p)
                continue
            data[key.strip()] = val.strip('"\'')
        idx += 1
    return data


def _check_l1(skill_dir: pathlib.Path) -> tuple[bool, list[str], bool]:
    """Checks L1 (Declared) structural metadata and negative routing cue."""
    reasons: list[str] = []
    skill_md = skill_dir / 'SKILL.md'
    if not skill_md.is_file():
        return False, ['Missing SKILL.md'], False
    fm = _parse_frontmatter(skill_md)
    name = fm.get('name', '')
    desc = fm.get('description', '')
    if not name or name != skill_dir.name:
        reasons.append(f'Frontmatter name {name!r} != {skill_dir.name!r}')
    if name and (not _NAME_RE.match(name) or len(name) > 64):
        reasons.append('Name must be kebab-case <= 64 chars')
    if not desc:
        reasons.append('Missing description')
    elif len(desc) > 1024:
        reasons.append(f'Description length {len(desc)} > 1024')
    has_neg_cue = bool(_NEG_CUE_RE.search(desc))
    return not reasons, reasons, has_neg_cue


def _check_l2(
    root: pathlib.Path,
    domain: str,
    skill_dir: pathlib.Path,
) -> tuple[bool, list[str]]:
    """Checks L2 (Evaluated): schema-valid evals.json + script test parity."""
    reasons: list[str] = []
    evals_file = skill_dir / 'evals' / 'evals.json'
    if not evals_file.is_file():
        return False, ['Missing evals/evals.json']
    errors, warnings = validate_eval_suite(domain, skill_dir)
    reasons.extend(errors)
    reasons.extend(warnings)

    scripts_dir = skill_dir / 'scripts'
    if scripts_dir.is_dir():
        for script in sorted(scripts_dir.glob('*.py')):
            if script.name.startswith('_'):
                continue
            repo_test = root / 'tests' / f'test_{script.name}'
            local_test = skill_dir / 'tests' / f'test_{script.name}'
            if not repo_test.is_file() and not local_test.is_file():
                reasons.append(
                    f'Missing unit test for bundled script: '
                    f'tests/test_{script.name} or '
                    f'{skill_dir.name}/tests/test_{script.name}'
                )
    return not reasons, reasons


def run_security_checks(
    root: pathlib.Path,
    skill_dir: pathlib.Path,
    run_ast_gate: bool = True,
    security_script: pathlib.Path | None = None,
) -> tuple[bool, list[str]]:
    """Runs check_agent_security.py, extended secret scan, and symlink audit."""
    reasons: list[str] = []
    skill_resolved = skill_dir.resolve()

    # 1. Symlink & path-traversal audit inside skill directory.
    for entry in sorted(skill_dir.rglob('*')):
        if entry.is_symlink():
            if not entry.exists() or not entry.resolve().is_relative_to(
                skill_resolved
            ):
                reasons.append(
                    f'Symlink escapes skill dir: {entry.relative_to(skill_dir)}'
                )

    # 2. Extended secret scan on skill text files.
    secret_rules = build_extended_secret_rules()
    for entry in sorted(skill_dir.rglob('*')):
        if not entry.is_file() or entry.is_symlink():
            continue
        if entry.suffix.lower() in ('.png', '.jpg', '.jpeg', '.pdf', '.pyc'):
            continue
        text = entry.read_text(encoding='utf-8', errors='ignore')
        for rname, rx in secret_rules:
            if rx.search(text):
                reasons.append(
                    f'Extended secret rule {rname} matched in '
                    f'{entry.relative_to(skill_dir)}'
                )

    # 3. Run optional check_agent_security.py for SEC01-SEC06.
    if security_script is not None:
        if not security_script.is_file():
            reasons.append(f'Security script not found: {security_script}')
            return False, reasons
        sec_script: pathlib.Path | None = security_script
    else:
        default_script = (
            root
            / 'agent-architecture'
            / 'skills'
            / 'agentic-security-boundaries'
            / 'scripts'
            / 'check_agent_security.py'
        )
        sec_script = default_script if default_script.is_file() else None
    if run_ast_gate and sec_script is not None:
        proc = subprocess.run(
            [
                sys.executable,
                '-B',
                str(sec_script),
                '--repo',
                str(skill_dir),
                '--strict',
                '--json',
            ],
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        if proc.returncode != 0:
            try:
                payload = parse_json_strict(proc.stdout)
                count = int(payload.get('error_count', 0)) + int(
                    payload.get('warning_count', 0)
                )
                reasons.append(f'check_agent_security failed ({count} finding(s))')
            except ValueError:
                reasons.append(
                    f'check_agent_security exited {proc.returncode}'
                )
    return not reasons, reasons


def _parse_iso_utc(raw: str) -> dt.datetime | None:
    """Parses ISO-8601 UTC string into an aware datetime."""
    try:
        cleaned = raw.replace('Z', '+00:00')
        parsed = dt.datetime.fromisoformat(cleaned)
        if parsed.tzinfo is None:
            return parsed.replace(tzinfo=dt.timezone.utc)
        return parsed.astimezone(dt.timezone.utc)
    except ValueError:
        return None


def _check_l4_l5(
    skill_dir: pathlib.Path,
    now: dt.datetime,
) -> tuple[bool, list[str], bool, list[str]]:
    """Checks L4 (Supported) and L5 (SOTA) from `evals/certification.json`."""
    cert_path = skill_dir / 'evals' / 'certification.json'
    if not cert_path.is_file():
        return (
            False,
            ['Missing evals/certification.json'],
            False,
            ['Requires L4 certification'],
        )
    try:
        cert = load_json_strict(cert_path)
    except (OSError, ValueError) as err:
        msg = f'Invalid certification.json: {err}'
        return False, [msg], False, [msg]

    schema = load_schema('certification.schema.json')
    errs = validate_instance(cert, schema)
    if errs:
        return False, errs, False, errs

    l4_reasons: list[str] = []
    l5_reasons: list[str] = []
    if cert['skill'] != skill_dir.name:
        l4_reasons.append(
            f'certification.json skill {cert["skill"]!r} != {skill_dir.name!r}'
        )
    current_sha = sha256_file(skill_dir / 'SKILL.md')
    if cert['skill_sha256'] != current_sha:
        l4_reasons.append('certification.json skill_sha256 does not match SKILL.md')

    suite_path = skill_dir / 'evals' / 'evals.json'
    budgets: dict[str, Any] = {}
    if suite_path.is_file():
        try:
            budgets = load_json_strict(suite_path).get('budgets', {})
        except ValueError:
            pass
    max_tok_r = float(budgets.get('max_token_ratio', 1.35))
    max_dur_r = float(budgets.get('max_duration_ratio', 1.40))

    passing_families: set[str] = set()
    for res in cert['model_results']:
        ok = (
            int(res['trials']) >= 5
            and float(res['delta_pass_rate']) >= 0.10
            and float(res['p_value']) < 0.05
            and float(res['trigger_f1']) >= 0.85
            and float(res['trigger_fpr']) <= 0.10
            and float(res['token_ratio']) <= max_tok_r
            and float(res['duration_ratio']) <= max_dur_r
        )
        if ok:
            passing_families.add(str(res['model_family']))

    if len(passing_families) < 2:
        l4_reasons.append(
            f'Need >= 2 qualifying model families; found {len(passing_families)}'
        )

    l4_ok = not l4_reasons
    if not l4_ok:
        return False, l4_reasons, False, ['Requires L4']

    cert_dt = _parse_iso_utc(str(cert['certified_at']))
    if cert_dt is None:
        l5_reasons.append('Unparseable certified_at timestamp')
    elif (now - cert_dt).days > 90:
        l5_reasons.append(
            f'Certification age {(now - cert_dt).days}d exceeds 90-day limit'
        )
    if len(passing_families) < 3:
        l5_reasons.append(
            f'L5 requires >= 3 qualifying model families; found {len(passing_families)}'
        )
    sxs = cert.get('blind_sxs')
    if not isinstance(sxs, dict) or float(sxs.get('win_or_tie_rate', 0)) < 0.50:
        l5_reasons.append('Missing blind_sxs with win_or_tie_rate >= 0.50')
    prov = cert.get('tuning_provenance')
    if not isinstance(prov, dict):
        l5_reasons.append('Missing tuning_provenance')

    return l4_ok, l4_reasons, not l5_reasons, l5_reasons


def score_skill(
    root: pathlib.Path,
    domain: str,
    skill_dir: pathlib.Path,
    run_ast_gate: bool = True,
    now: dt.datetime | None = None,
    security_script: pathlib.Path | None = None,
) -> dict[str, Any]:
    """Computes the L0-L5 maturity record for a single skill."""
    clock = now or dt.datetime.now(dt.timezone.utc)
    l1_ok, l1_reasons, has_neg_cue = _check_l1(skill_dir)
    l2_ok, l2_reasons = _check_l2(root, domain, skill_dir) if l1_ok else (False, ['Requires L1'])
    l3_ok, l3_reasons = (
        run_security_checks(
            root,
            skill_dir,
            run_ast_gate=run_ast_gate,
            security_script=security_script,
        )
        if l2_ok
        else (False, ['Requires L2'])
    )
    if l3_ok:
        l4_ok, l4_reasons, l5_ok, l5_reasons = _check_l4_l5(skill_dir, clock)
    else:
        l4_ok, l4_reasons = False, ['Requires L3']
        l5_ok, l5_reasons = False, ['Requires L4']

    tier = 'L0'
    for candidate, ok in (
        ('L1', l1_ok),
        ('L2', l2_ok),
        ('L3', l3_ok),
        ('L4', l4_ok),
        ('L5', l5_ok),
    ):
        if ok:
            tier = candidate
        else:
            break

    return {
        'domain': domain,
        'skill': skill_dir.name,
        'tier': tier,
        'tier_name': _TIER_NAMES[tier],
        'has_negative_routing_cue': has_neg_cue,
        'gates': {
            'L1': {'passed': l1_ok, 'reasons': l1_reasons},
            'L2': {'passed': l2_ok, 'reasons': l2_reasons},
            'L3': {'passed': l3_ok, 'reasons': l3_reasons},
            'L4': {'passed': l4_ok, 'reasons': l4_reasons},
            'L5': {'passed': l5_ok, 'reasons': l5_reasons},
        },
    }
