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
"""Clean per-arm/trial workspace and environment isolation."""

from __future__ import annotations

import dataclasses
import os
import pathlib
import shutil
import sys
from collections.abc import Sequence

sys.dont_write_bytecode = True

DEFAULT_ENV_ALLOWLIST: frozenset[str] = frozenset({
    'PATH',
    'LANG',
    'LC_ALL',
    'TZ',
    'TERM',
    'USER',
    'LOGNAME',
    'SYSTEMROOT',
})

_SKILL_COPY_IGNORE = shutil.ignore_patterns(
    '__pycache__',
    '*.pyc',
    '.pytest_cache',
    '.git',
    '.eval-workspaces',
    'evals',
    '*-workspace',
)


@dataclasses.dataclass(frozen=True)
class TrialEnvironment:
    """Isolated filesystem layout and scrubbed env for one arm trial."""

    arm: str
    trial_dir: pathlib.Path
    workdir: pathlib.Path
    outputs_dir: pathlib.Path
    home_dir: pathlib.Path
    skills_dir: pathlib.Path
    trace_path: pathlib.Path
    timing_path: pathlib.Path
    grading_path: pathlib.Path
    env: dict[str, str]


def _copy_fixture_safely(
    fixture_dir: pathlib.Path,
    workdir: pathlib.Path,
    skill_root: pathlib.Path,
) -> None:
    """Copies fixture contents while blocking symlink escape outside skill."""
    skill_resolved = skill_root.resolve()
    fixture_resolved = fixture_dir.resolve()
    if not fixture_resolved.is_relative_to(skill_resolved):
        raise ValueError(f'Fixture escapes skill directory: {fixture_dir}')
    for entry in sorted(fixture_dir.rglob('*')):
        rel = entry.relative_to(fixture_dir)
        dest = workdir / rel
        if entry.is_symlink():
            target = entry.resolve()
            if not target.is_relative_to(skill_resolved):
                raise ValueError(
                    f'Fixture symlink escapes skill directory: {entry}'
                )
            continue
        if entry.is_dir():
            dest.mkdir(parents=True, exist_ok=True)
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(entry, dest)


def build_scrubbed_env(
    home_dir: pathlib.Path,
    extra_allowlist: Sequence[str] = (),
    base_env: dict[str, str] | None = None,
) -> dict[str, str]:
    """Constructs a minimal scrubbed environment pointing agent homes locally."""
    source = os.environ if base_env is None else base_env
    allowed = DEFAULT_ENV_ALLOWLIST | frozenset(extra_allowlist)
    cleaned = {k: v for k, v in source.items() if k in allowed}
    cleaned['HOME'] = str(home_dir)
    cleaned['XDG_CONFIG_HOME'] = str(home_dir / '.config')
    cleaned['XDG_CACHE_HOME'] = str(home_dir / '.cache')
    cleaned['CODEX_HOME'] = str(home_dir / '.codex')
    cleaned['CLAUDE_CONFIG_DIR'] = str(home_dir / '.claude')
    cleaned['TMPDIR'] = str(home_dir / 'tmp')
    cleaned['PYTHONDONTWRITEBYTECODE'] = '1'
    return cleaned


def prepare_trial_env(
    iteration_dir: pathlib.Path,
    eval_id: str,
    trial: int,
    arm: str,
    skill_dir: pathlib.Path,
    fixture_dir: pathlib.Path | None = None,
    extra_skills: Sequence[pathlib.Path] = (),
    extra_env_keys: Sequence[str] = (),
) -> TrialEnvironment:
    """Creates a clean isolated workspace for `(eval_id, trial, arm)`."""
    if arm not in ('with_skill', 'without_skill'):
        raise ValueError(f'Unsupported arm: {arm!r}')

    trial_dir = iteration_dir / f'eval-{eval_id}' / f'trial-{trial}' / arm
    if trial_dir.exists():
        shutil.rmtree(trial_dir)

    workdir = trial_dir / 'workdir'
    outputs_dir = trial_dir / 'outputs'
    home_dir = trial_dir / 'sandbox_home'
    skills_dir = home_dir / '.agents' / 'skills'
    for directory in (
        workdir,
        outputs_dir,
        home_dir / '.config',
        home_dir / '.cache',
        home_dir / '.codex' / 'skills',
        home_dir / '.claude' / 'skills',
        home_dir / 'tmp',
        skills_dir,
    ):
        directory.mkdir(parents=True, exist_ok=True)

    if fixture_dir is not None:
        if fixture_dir.is_symlink() and not fixture_dir.is_dir():
            raise ValueError(f'Broken fixture symlink: {fixture_dir}')
        if fixture_dir.is_dir():
            _copy_fixture_safely(fixture_dir, workdir, skill_dir)

    skill_targets = (
        skills_dir,
        home_dir / '.codex' / 'skills',
        home_dir / '.claude' / 'skills',
    )
    for extra in extra_skills:
        if extra.resolve() == skill_dir.resolve() and arm == 'without_skill':
            continue
        for target_dir in skill_targets:
            shutil.copytree(
                extra, target_dir / extra.name, ignore=_SKILL_COPY_IGNORE
            )

    if arm == 'with_skill':
        for target_dir in skill_targets:
            dst = target_dir / skill_dir.name
            if dst.exists():
                shutil.rmtree(dst)
            shutil.copytree(skill_dir, dst, ignore=_SKILL_COPY_IGNORE)

    env = build_scrubbed_env(home_dir, extra_allowlist=extra_env_keys)
    return TrialEnvironment(
        arm=arm,
        trial_dir=trial_dir,
        workdir=workdir,
        outputs_dir=outputs_dir,
        home_dir=home_dir,
        skills_dir=skills_dir,
        trace_path=trial_dir / 'trace.jsonl',
        timing_path=trial_dir / 'timing.json',
        grading_path=trial_dir / 'grading.json',
        env=env,
    )
