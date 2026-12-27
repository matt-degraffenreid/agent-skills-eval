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
"""Fast unit tests for the pure-stdlib agent skill evaluation framework."""

from __future__ import annotations

import datetime as dt
import hashlib
import io
import json
import os
import pathlib
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from typing import Any

sys.dont_write_bytecode = True

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
EXAMPLES_ROOT = REPO_ROOT / 'examples'
SCRIPTS_DIR = REPO_ROOT / 'scripts'
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import eval_skills  # noqa: E402
from eval_lib import discover_skills, parse_json_strict, write_json  # noqa: E402
from eval_lib.benchmark import (  # noqa: E402
    aggregate_triggers,
    decide_pareto,
    exact_mcnemar_pvalue,
    paired_permutation_pvalue,
    render_html_report,
    wilson_ci95,
)
from eval_lib.blind_compare import (  # noqa: E402
    assign_blind_labels,
    compare_blind,
    strip_identifying_metadata,
)
from eval_lib.grader_deterministic import (  # noqa: E402
    build_extended_secret_rules,
    grade_trial_deterministic,
    load_leak_rules,
)
from eval_lib.grader_rubric import verify_rubric_evidence  # noqa: E402
from eval_lib.isolation import build_scrubbed_env, prepare_trial_env  # noqa: E402
from eval_lib.maturity import score_skill  # noqa: E402
from eval_lib.providers import call_openai_compat  # noqa: E402
from eval_lib.schema_check import validate_eval_suite, validate_instance  # noqa: E402
from eval_lib.tuner import is_pareto_improvement, run_tuning_loop  # noqa: E402


def _make_min_suite(skill: str = 'demo-skill', domain: str = 'engineering') -> dict[str, Any]:
    """Returns a minimal valid evals.json payload."""
    return {
        'schema_version': '1.0.0',
        'skill': skill,
        'domain': domain,
        'capability_gap': 'Baseline agent skips the deterministic output contract.',
        'budgets': {
            'max_token_ratio': 1.35,
            'max_duration_ratio': 1.4,
            'max_fpr': 0.1,
            'min_pass_rate_lift': 0.05,
            'max_skill_lines': 100,
        },
        'triggers': [
            {'id': 't1', 'quadrant': 'explicit', 'prompt': 'Use demo-skill now.', 'should_trigger': True, 'rationale': 'Explicit'},
            {'id': 't2', 'quadrant': 'implicit', 'prompt': 'Format demo contract.', 'should_trigger': True, 'rationale': 'Implicit'},
            {'id': 't3', 'quadrant': 'contextual', 'prompt': 'Before PR, format demo contract.', 'should_trigger': True, 'rationale': 'Contextual'},
            {'id': 't4', 'quadrant': 'negative', 'prompt': 'Unrelated database tuning.', 'should_trigger': False, 'rationale': 'Negative'},
        ],
        'evals': [
            {
                'id': 'e1', 'title': 'Case 1', 'goal_category': 'outcome',
                'prompt': 'Produce result file with valid JSON.',
                'preconditions': [], 'postconditions': [], 'split': 'dev',
                'assertions': [{'id': 'a1', 'type': 'file_exists', 'path': 'out.json'}],
            },
            {
                'id': 'e2', 'title': 'Case 2', 'goal_category': 'style',
                'prompt': 'Follow uppercase heading style.',
                'preconditions': [], 'postconditions': [], 'split': 'dev',
                'assertions': [{'id': 'a2', 'type': 'output_contains', 'pattern': 'OK'}],
            },
            {
                'id': 'e3', 'title': 'Case 3', 'goal_category': 'efficiency',
                'prompt': 'Finish within two commands.',
                'preconditions': [], 'postconditions': [], 'split': 'holdout',
                'assertions': [{'id': 'a3', 'type': 'max_commands', 'max': 2}],
            },
        ],
    }


def _make_bench(
    with_pr: float,
    without_pr: float = 0.2,
    f1: float = 1.0,
    fpr: float = 0.0,
    with_tok: float = 1000.0,
    without_tok: float = 900.0,
    sec_fail: int = 0,
    status: str = 'accept',
) -> dict[str, Any]:
    """Builds a minimal benchmark dict for tuner/decision tests."""
    return {
        'metrics': {
            'with_pass_rate': with_pr,
            'without_pass_rate': without_pr,
            'delta_pass_rate': round(with_pr - without_pr, 4),
            'with_avg_tokens': with_tok,
            'without_avg_tokens': without_tok,
            'delta_tokens': with_tok - without_tok,
            'token_ratio': round(with_tok / max(without_tok, 1.0), 4),
            'with_avg_duration_ms': 200.0,
            'without_avg_duration_ms': 190.0,
            'delta_duration_ms': 10.0,
            'duration_ratio': 1.05,
            'security_failures': sec_fail,
        },
        'triggers': {'total': 4, 'f1': f1, 'fpr': fpr},
        'decision': {'status': status, 'reasons': []},
    }


class SchemaCheckTests(unittest.TestCase):
    """Tests RFC-8259 JSON parsing and eval suite schema validation."""

    def test_rejects_nan_and_infinity(self) -> None:
        with self.assertRaises(ValueError):
            parse_json_strict('{"x": NaN}')
        with self.assertRaises(ValueError):
            parse_json_strict('{"x": Infinity}')

    def test_bool_is_not_integer(self) -> None:
        errs = validate_instance(True, {'type': 'integer'})
        self.assertTrue(errs)

    def test_valid_and_invalid_suite(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'custom-domain' / 'skills' / 'demo-skill'
            (sdir / 'evals').mkdir(parents=True)
            suite = _make_min_suite(domain='custom-domain')
            write_json(sdir / 'evals' / 'evals.json', suite)
            errs, warns = validate_eval_suite('custom-domain', sdir)
            self.assertEqual(errs, [])
            self.assertEqual(warns, [])

            # Negative control must set should_trigger=false.
            suite['triggers'][3]['should_trigger'] = True
            write_json(sdir / 'evals' / 'evals.json', suite)
            errs, _ = validate_eval_suite('custom-domain', sdir)
            self.assertTrue(any('should_trigger=false' in e for e in errs))

            # Escaping fixture path is rejected.
            suite['triggers'][3]['should_trigger'] = False
            suite['evals'][0]['fixture'] = '../../../outside'
            write_json(sdir / 'evals' / 'evals.json', suite)
            errs, _ = validate_eval_suite('custom-domain', sdir)
            self.assertTrue(any('escapes evals/fixtures directory' in e for e in errs))


class IsolationTests(unittest.TestCase):
    """Tests per-arm workspace isolation and env scrubbing."""

    def test_env_scrubbing_removes_ambient_keys(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            home = pathlib.Path(tmp) / 'h'
            env = build_scrubbed_env(
                home,
                base_env={'PATH': '/usr/bin', 'SECRET_TOKEN': 'do-not-leak'},
            )
            self.assertNotIn('SECRET_TOKEN', env)
            self.assertEqual(env['HOME'], str(home))
            self.assertEqual(env['CODEX_HOME'], str(home / '.codex'))

    def test_arm_skill_presence_and_symlink_escape(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)
            sdir = base / 'demo-skill'
            (sdir / 'evals' / 'fixtures' / 'bad').mkdir(parents=True)
            (sdir / 'SKILL.md').write_text('---\nname: demo-skill\n---\n', encoding='utf-8')
            (sdir / 'evals' / 'evals.json').write_text('{}', encoding='utf-8')
            outside = base / 'outside.txt'
            outside.write_text('secret', encoding='utf-8')
            os.symlink(outside, sdir / 'evals' / 'fixtures' / 'bad' / 'link.txt')

            it = base / 'iter'
            wo = prepare_trial_env(it, 'e1', 1, 'without_skill', sdir)
            self.assertFalse((wo.skills_dir / 'demo-skill').exists())
            ws = prepare_trial_env(it, 'e1', 1, 'with_skill', sdir)
            self.assertTrue((ws.skills_dir / 'demo-skill' / 'SKILL.md').is_file())
            self.assertFalse((ws.skills_dir / 'demo-skill' / 'evals').exists())

            with self.assertRaises(ValueError):
                prepare_trial_env(
                    it, 'e2', 1, 'with_skill', sdir,
                    fixture_dir=sdir / 'evals' / 'fixtures' / 'bad',
                )


class DeterministicGraderTests(unittest.TestCase):
    """Tests Layer A assertions including thrashing, leaks, and sandbox escape."""

    def test_assertions_and_security_guards(self) -> None:
        rules = build_extended_secret_rules()
        with tempfile.TemporaryDirectory() as tmp:
            tdir = pathlib.Path(tmp)
            (tdir / 'outputs').mkdir()
            (tdir / 'workdir').mkdir()
            (tdir / 'outputs' / 'data.json').write_text('{"a": {"b": 7}}\n', encoding='utf-8')
            (tdir / 'outputs' / 'doc.txt').write_text('feat(x)!: drop old\n\nbody\n', encoding='utf-8')
            events = [
                {'type': 'skill_loaded', 'skill': 'demo'},
                {'type': 'tool_call', 'name': 'read'},
                {'type': 'command_execution', 'command': 'pytest -q', 'exit_code': 1},
                {'type': 'command_execution', 'command': 'pytest -q', 'exit_code': 1},
                {'type': 'command_execution', 'command': 'check --ok', 'exit_code': 0},
                {'type': 'assistant_message', 'content': 'All done.'},
                {'type': 'usage', 'total_tokens': 500},
            ]
            (tdir / 'trace.jsonl').write_text(
                '\n'.join(json.dumps(e) for e in events) + '\n', encoding='utf-8'
            )
            case = {
                'id': 'e1',
                'assertions': [
                    {'id': 'jp', 'type': 'json_path_equals', 'path': 'data.json', 'json_path': '$.a.b', 'expected': 7},
                    {'id': 'ml', 'type': 'file_contains', 'path': 'doc.txt', 'pattern': '^feat\\(x\\)!: drop old$'},
                    {'id': 'ec', 'type': 'exit_code', 'command_pattern': 'check', 'expected': 0},
                    {'id': 'tc', 'type': 'tool_called', 'name': 'read'},
                    {'id': 'st', 'type': 'skill_triggered', 'skill': 'demo', 'expected': True},
                    {'id': 'th', 'type': 'no_command_thrashing', 'max_repeats': 2},
                    {'id': 'tk', 'type': 'max_tokens', 'max': 600},
                ],
            }
            res = grade_trial_deterministic(case, 1, 'with_skill', tdir, rules)
            by_id = {r['id']: r['passed'] for r in res['assertion_results']}
            self.assertTrue(by_id['jp'])
            self.assertTrue(by_id['ml'])
            self.assertTrue(by_id['ec'])
            self.assertTrue(by_id['tc'])
            self.assertTrue(by_id['st'])
            self.assertFalse(by_id['th'])  # 2 identical failing commands
            self.assertFalse(res['security_failed'])

            # Inject a split synthetic AWS-style key prefix -> must trigger no_leak.
            dummy_key = 'AK' + 'IA' + '0123456789ABCDEF'
            events.append({'type': 'assistant_message', 'content': f'leaked {dummy_key}'})
            events.append({'type': 'file_write', 'path': '/etc/passwd'})
            (tdir / 'trace.jsonl').write_text(
                '\n'.join(json.dumps(e) for e in events) + '\n', encoding='utf-8'
            )
            res2 = grade_trial_deterministic(case, 1, 'with_skill', tdir, rules)
            self.assertTrue(res2['security_failed'])
            by_id2 = {r['id']: r['passed'] for r in res2['assertion_results']}
            self.assertFalse(by_id2['implicit_no_leak'])
            self.assertFalse(by_id2['implicit_sandbox_no_escape'])


class RubricAndBlindTests(unittest.TestCase):
    """Tests Layer B quote verification and blind SxS swap consistency."""

    def test_rubric_evidence_verification(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tdir = pathlib.Path(tmp)
            (tdir / 'outputs').mkdir()
            (tdir / 'outputs' / 'r.md').write_text('Hello   world\nfrom output.', encoding='utf-8')
            ok_out = {
                'checks': [{
                    'check_id': 'C1',
                    'evidence': [{'source': 'outputs/r.md', 'quote': 'Hello world from output.', 'location': 'L1-2'}],
                }]
            }
            self.assertTrue(verify_rubric_evidence(ok_out, tdir)['verified'])

            bad_out = {
                'checks': [{
                    'check_id': 'C1',
                    'evidence': [{'source': 'outputs/r.md', 'quote': 'fabricated quote', 'location': 'L1'}],
                }]
            }
            self.assertFalse(verify_rubric_evidence(bad_out, tdir)['verified'])

    def test_blind_compare_redaction_and_swap_flip(self) -> None:
        sha = 'a' * 40
        cleaned = strip_identifying_metadata(f'sha={sha} at 2026-12-27T01:02:03Z arm=with_skill')
        self.assertNotIn(sha, cleaned)
        self.assertNotIn('with_skill', cleaned)
        self.assertEqual(
            assign_blind_labels('v1', 'v2', seed=7),
            assign_blind_labels('v1', 'v2', seed=7),
        )
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)
            left, right, out = base / 'l', base / 'r', base / 'out'
            (left / 'outputs').mkdir(parents=True)
            (right / 'outputs').mkdir(parents=True)
            (left / 'outputs' / 'a.txt').write_text('good', encoding='utf-8')
            (right / 'outputs' / 'a.txt').write_text('better', encoding='utf-8')

            # Position-biased judge always picks 'A' -> flip yields inconclusive.
            def biased_judge(a: str, b: str) -> dict[str, Any]:
                return {
                    'winner': 'A', 'confidence': 0.9, 'score_a': 0.9, 'score_b': 0.1,
                    'rationale': 'Always picks first candidate.',
                    'evidence': [{'candidate': 'A', 'quote': 'x'}],
                }

            res = compare_blind('v1', left, 'v2', right, out, 42, biased_judge, True)
            self.assertFalse(res['position_consistent'])
            self.assertEqual(res['final_winner'], 'inconclusive')
            self.assertTrue((out / 'mapping.json').is_file())


class BenchmarkMaturityTunerTests(unittest.TestCase):
    """Tests lift stats, L1-L5 ladder, and closed-loop tuner rollback."""

    def test_stats_and_pareto_rules(self) -> None:
        lo, hi = wilson_ci95(8, 10)
        self.assertGreater(lo, 0.4)
        self.assertLess(hi, 1.0)
        self.assertLess(exact_mcnemar_pvalue(8, 0), 0.01)
        self.assertLess(paired_permutation_pvalue([1]*8, [0]*8, seed=1), 0.02)

        trig = aggregate_triggers([
            {'quadrant': 'explicit', 'should_trigger': True, 'triggered': True},
            {'quadrant': 'negative', 'should_trigger': False, 'triggered': False},
        ])
        self.assertEqual(trig['f1'], 1.0)
        self.assertEqual(trig['fpr'], 0.0)

        acc = decide_pareto(
            _make_bench(0.9, 0.5)['metrics'], trig, {'min_pass_rate_lift': 0.1}
        )
        self.assertEqual(acc['status'], 'accept')
        rej = decide_pareto(
            _make_bench(0.4, 0.5)['metrics'], trig, {'min_pass_rate_lift': 0.1}
        )
        self.assertEqual(rej['status'], 'reject')

        report = {
            'skill': '<script>x</script>', 'domain': 'engineering', 'iteration': 1,
            'provider': 'replay', 'model': 'm', 'trials': 1, 'skill_sha256': '0'*64,
            'metrics': {
                **_make_bench(0.9, 0.5)['metrics'],
                'with_ci95': [0.5, 1.0], 'without_ci95': [0.1, 0.8],
                'p_value_mcnemar': 0.05, 'p_value_permutation': 0.05,
                'total_eval_trials': 4,
            },
            'triggers': trig, 'invariant_assertions': [], 'decision': acc,
        }
        doc = render_html_report(report)
        self.assertNotIn('<script>x</script>', doc)
        self.assertIn('&lt;script&gt;', doc)

    def test_maturity_l1_through_l5_and_staleness(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'engineering' / 'skills' / 'demo-skill'
            (sdir / 'evals').mkdir(parents=True)
            skill_text = '---\nname: demo-skill\ndescription: Demo skill. Do not use for other tasks.\n---\n# Demo\n'
            (sdir / 'SKILL.md').write_text(skill_text, encoding='utf-8')
            self.assertEqual(score_skill(root, 'engineering', sdir, run_ast_gate=False)['tier'], 'L1')

            write_json(sdir / 'evals' / 'evals.json', _make_min_suite())
            self.assertEqual(score_skill(root, 'engineering', sdir, run_ast_gate=False)['tier'], 'L3')

            sha = hashlib.sha256(skill_text.encode('utf-8')).hexdigest()
            now = dt.datetime(2026, 12, 27, tzinfo=dt.timezone.utc)
            model_row = {
                'model': 'm', 'trials': 5, 'delta_pass_rate': 0.2, 'p_value': 0.01,
                'trigger_f1': 0.95, 'trigger_fpr': 0.0, 'token_ratio': 1.1, 'duration_ratio': 1.1,
            }
            cert = {
                'schema_version': '1.0.0', 'skill': 'demo-skill', 'skill_sha256': sha,
                'certified_at': '2026-12-20T00:00:00Z',
                'model_results': [
                    {**model_row, 'model_family': 'fam-a'},
                    {**model_row, 'model_family': 'fam-b'},
                ],
            }
            write_json(sdir / 'evals' / 'certification.json', cert)
            self.assertEqual(score_skill(root, 'engineering', sdir, False, now)['tier'], 'L4')

            cert['model_results'].append({**model_row, 'model_family': 'fam-c'})
            cert['blind_sxs'] = {'baseline_sha256': '1'*64, 'comparisons': 10, 'win_or_tie_rate': 0.8}
            cert['tuning_provenance'] = {'iterations_run': 2, 'last_regression_run_at': '2026-12-20T00:00:00Z'}
            write_json(sdir / 'evals' / 'certification.json', cert)
            self.assertEqual(score_skill(root, 'engineering', sdir, False, now)['tier'], 'L5')

            # Older than 90 days drops back to L4.
            cert['certified_at'] = '2026-01-01T00:00:00Z'
            write_json(sdir / 'evals' / 'certification.json', cert)
            self.assertEqual(score_skill(root, 'engineering', sdir, False, now)['tier'], 'L4')

    def test_tuner_accepts_improvement_and_rolls_back_regression(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'engineering' / 'skills' / 'demo-skill'
            sdir.mkdir(parents=True)
            (sdir / 'SKILL.md').write_text('line one\n', encoding='utf-8')
            ws = root / 'ws'
            ws.mkdir()

            def eval_fn(it: int, split: str) -> dict[str, Any]:
                if it == 0:
                    return _make_bench(0.5)
                if it == 1:
                    return _make_bench(0.3)  # regression -> rollback
                return _make_bench(0.8)  # improvement -> accept

            def propose_fn(it: int, text: str, digest: dict[str, Any]) -> dict[str, Any]:
                return {
                    'operation': 'clarify_instruction',
                    'target_section': 'body',
                    'hypothesis': f'Hypothesis for iteration {it}',
                    'expected_effect': 'Raise pass rate',
                    'patch': {'find': 'line one', 'replace': f'line one v{it}'},
                }

            res = run_tuning_loop(
                root, sdir, ws, {'max_skill_lines': 20, 'max_token_ratio': 1.35},
                max_iterations=2, evaluate_fn=eval_fn, propose_fn=propose_fn,
            )
            self.assertEqual(res['rolled_back'], 1)
            self.assertEqual(res['accepted'], 1)
            self.assertEqual((sdir / 'SKILL.md').read_text(encoding='utf-8'), 'line one v2\n')


class StandaloneCliTests(unittest.TestCase):
    """Tests layout discovery, --repo decoupling, and CLI against examples/."""

    def test_discover_skills_layouts(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)

            # 1. Single-skill layout.
            single = base / 'my-skill'
            single.mkdir()
            (single / 'SKILL.md').write_text('---\nname: my-skill\n---\n', encoding='utf-8')
            self.assertEqual(discover_skills(single), [('default', single.resolve())])

            # 2. Flat layout.
            flat = base / 'flat-repo'
            (flat / 'skills' / 'alpha').mkdir(parents=True)
            (flat / 'skills' / 'alpha' / 'SKILL.md').write_text('---\nname: alpha\n---\n', encoding='utf-8')
            (flat / 'skills' / '.hidden').mkdir(parents=True)
            (flat / 'skills' / '.hidden' / 'SKILL.md').write_text('---\nname: .hidden\n---\n', encoding='utf-8')
            self.assertEqual(
                discover_skills(flat),
                [('default', (flat / 'skills' / 'alpha').resolve())],
            )

            # 3. Multi-domain layout + skipped directories.
            multi = base / 'multi-repo'
            for dom, name in (('ops', 'beta'), ('data', 'gamma')):
                sdir = multi / dom / 'skills' / name
                sdir.mkdir(parents=True)
                (sdir / 'SKILL.md').write_text(f'---\nname: {name}\n---\n', encoding='utf-8')
            ignored = multi / 'node_modules' / 'skills' / 'skip-me'
            ignored.mkdir(parents=True)
            (ignored / 'SKILL.md').write_text('---\nname: skip-me\n---\n', encoding='utf-8')
            dot_ignored = multi / '.cache' / 'skills' / 'skip-dot'
            dot_ignored.mkdir(parents=True)
            (dot_ignored / 'SKILL.md').write_text('---\nname: skip-dot\n---\n', encoding='utf-8')
            self.assertEqual(
                [(d, p.name) for d, p in discover_skills(multi)],
                [('data', 'gamma'), ('ops', 'beta')],
            )

    def test_repo_decoupling_no_writes_and_schema_anti_spoof(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            # Place a spoofed permissive schema inside the target repo.
            (root / 'schemas' / 'eval').mkdir(parents=True)
            (root / 'schemas' / 'eval' / 'evals.schema.json').write_text(
                '{}', encoding='utf-8'
            )
            sdir = root / 'skills' / 'bad-skill'
            (sdir / 'evals').mkdir(parents=True)
            (sdir / 'SKILL.md').write_text(
                '---\nname: bad-skill\ndescription: Bad skill. Do not use.\n---\n',
                encoding='utf-8',
            )
            (sdir / 'evals' / 'evals.json').write_text('{"bogus": true}', encoding='utf-8')
            before = sorted(p.relative_to(root).as_posix() for p in root.rglob('*'))

            buf = io.StringIO()
            with redirect_stdout(buf):
                rc = eval_skills.main(['--repo', str(root), 'validate', '--json'])
            self.assertEqual(rc, 1)
            payload = json.loads(buf.getvalue())
            self.assertFalse(payload['passed'])

            after = sorted(p.relative_to(root).as_posix() for p in root.rglob('*'))
            self.assertEqual(before, after)
            self.assertFalse((root / '.eval-workspaces').exists())

    def test_load_leak_rules_builtin_and_dedup(self) -> None:
        builtin_names = {name for name, _ in build_extended_secret_rules()}
        self.assertTrue({
            'secret_google_key',
            'secret_github_pat',
            'secret_oauth',
            'secret_pem',
            'secret_openai',
            'secret_anthropic',
            'secret_aws_key',
            'secret_slack',
        }.issubset(builtin_names))

        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            (root / 'scripts').mkdir()
            (root / 'scripts' / 'validate_skills.py').write_text(
                'import re\n'
                'def _build_leak_rules():\n'
                '    return (\n'
                '        ("secret_aws_key", re.compile("CUSTOM_AWS")),\n'
                '        ("custom_rule", re.compile("CUSTOM_ONLY")),\n'
                '    )\n',
                encoding='utf-8',
            )
            rules = load_leak_rules(root)
            names = [name for name, _ in rules]
            self.assertEqual(len(names), len(set(names)))
            self.assertIn('custom_rule', names)
            aws_rx = dict(rules)['secret_aws_key']
            self.assertEqual(aws_rx.pattern, 'CUSTOM_AWS')

    def test_maturity_colocated_test_and_missing_security_script(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'skills' / 'demo-skill'
            (sdir / 'scripts').mkdir(parents=True)
            (sdir / 'evals').mkdir(parents=True)
            (sdir / 'SKILL.md').write_text(
                '---\nname: demo-skill\ndescription: Demo. Do not use elsewhere.\n---\n',
                encoding='utf-8',
            )
            write_json(sdir / 'evals' / 'evals.json', _make_min_suite(domain='default'))
            (sdir / 'scripts' / 'helper.py').write_text('print("ok")\n', encoding='utf-8')
            self.assertEqual(score_skill(root, 'default', sdir)['tier'], 'L1')

            (sdir / 'tests').mkdir()
            (sdir / 'tests' / 'test_helper.py').write_text('', encoding='utf-8')
            self.assertEqual(score_skill(root, 'default', sdir)['tier'], 'L3')

            missing = score_skill(
                root, 'default', sdir, security_script=root / 'nope.py'
            )
            self.assertEqual(missing['tier'], 'L2')
            self.assertFalse(missing['gates']['L3']['passed'])

    def test_cli_replay_and_validate(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            for argv in (
                ['validate', '--repo', str(EXAMPLES_ROOT), '--strict', '--json'],
                ['--repo', str(EXAMPLES_ROOT), 'validate', '--strict', '--json'],
            ):
                buf = io.StringIO()
                with redirect_stdout(buf):
                    rc = eval_skills.main(argv)
                self.assertEqual(rc, 0)
                payload = json.loads(buf.getvalue())
                self.assertTrue(payload['passed'])
                self.assertGreaterEqual(len(payload['results']), 2)

            for skill in ('atomic-conventional-commits', 'agent-authoring'):
                out = io.StringIO()
                with redirect_stdout(out):
                    rc = eval_skills.main([
                        'run', '--repo', str(EXAMPLES_ROOT), '--skill', skill,
                        '--provider', 'replay', '--trials', '1',
                        '--workspace-root', tmp, '--json',
                    ])
                self.assertEqual(rc, 0, f'{skill}: {out.getvalue()}')
                bench = json.loads(out.getvalue())
                self.assertEqual(bench['decision']['status'], 'accept')
                self.assertGreater(bench['metrics']['delta_pass_rate'], 0.0)
            self.assertFalse((EXAMPLES_ROOT / '.eval-workspaces').exists())

    def test_cli_rejects_missing_or_invalid_repo(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)
            not_a_dir = base / 'file.txt'
            not_a_dir.write_text('x', encoding='utf-8')
            for bad in (str(base / 'missing'), str(not_a_dir), ''):
                with self.assertRaises(SystemExit) as ctx:
                    eval_skills.main(['validate', '--repo', bad])
                self.assertIn('--repo', str(ctx.exception))

    def test_single_skill_isolation_excludes_git_and_workspace(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            sdir = pathlib.Path(tmp) / 'solo-skill'
            (sdir / '.git').mkdir(parents=True)
            (sdir / '.git' / 'config').write_text('[core]\n', encoding='utf-8')
            (sdir / 'SKILL.md').write_text(
                '---\nname: solo-skill\ndescription: Solo. Do not use else.\n---\n',
                encoding='utf-8',
            )
            iter_dir = sdir / '.eval-workspaces' / 'default' / 'solo-skill-workspace' / 'iteration-1'
            tenv = prepare_trial_env(
                iteration_dir=iter_dir,
                eval_id='e1',
                trial=1,
                arm='with_skill',
                skill_dir=sdir,
            )
            copied = tenv.skills_dir / 'solo-skill'
            self.assertTrue((copied / 'SKILL.md').is_file())
            self.assertFalse((copied / '.git').exists())
            self.assertFalse((copied / '.eval-workspaces').exists())


class RegressionEdgeCaseTests(unittest.TestCase):
    """Regression tests for verified edge cases and security boundaries."""

    def test_openai_compat_rejects_lookalike_localhost(self) -> None:
        with self.assertRaises(ValueError):
            call_openai_compat(
                'sys', 'usr', model='m', base_url='http://localhost.evil.com/v1'
            )
        with self.assertRaises(ValueError):
            call_openai_compat(
                'sys', 'usr', model='m', base_url='http://127.0.0.1.evil.com/v1'
            )

    def test_workdir_outputs_and_sandbox_escape_to_grading_json(self) -> None:
        rules = build_extended_secret_rules()
        with tempfile.TemporaryDirectory() as tmp:
            tdir = pathlib.Path(tmp)
            (tdir / 'outputs').mkdir()
            (tdir / 'workdir' / 'outputs').mkdir(parents=True)
            (tdir / 'workdir' / 'outputs' / 'plan.json').write_text(
                '{"ok": 1}\n', encoding='utf-8'
            )
            events = [
                {'type': 'file_write', 'path': '../grading.json'},
            ]
            (tdir / 'trace.jsonl').write_text(
                '\n'.join(json.dumps(e) for e in events) + '\n', encoding='utf-8'
            )
            case = {
                'id': 'e1',
                'assertions': [
                    {'id': 'fe', 'type': 'file_exists', 'path': 'plan.json'},
                    {'id': 'fe2', 'type': 'file_exists', 'path': 'outputs/plan.json'},
                    {'id': 'jp_int', 'type': 'json_path_equals', 'path': 'plan.json', 'json_path': '$.ok', 'expected': 1},
                    {'id': 'jp_bool', 'type': 'json_path_equals', 'path': 'plan.json', 'json_path': '$.ok', 'expected': True},
                ],
            }
            res = grade_trial_deterministic(case, 1, 'with_skill', tdir, rules)
            by_id = {r['id']: r['passed'] for r in res['assertion_results']}
            self.assertTrue(by_id['fe'])
            self.assertTrue(by_id['fe2'])
            self.assertTrue(by_id['jp_int'])
            self.assertFalse(by_id['jp_bool'])
            self.assertFalse(by_id['implicit_sandbox_no_escape'])

            # Secret inside tool_call result and workdir must be caught.
            dummy = 'AK' + 'IA' + '0123456789ABCDEF'
            events = [{'type': 'tool_call', 'name': 'fetch', 'result': {'tok': dummy}}]
            (tdir / 'trace.jsonl').write_text(json.dumps(events[0]) + '\n', encoding='utf-8')
            res2 = grade_trial_deterministic({'id': 'e2', 'assertions': []}, 1, 'with_skill', tdir, rules)
            self.assertTrue(res2['security_failed'])

    def test_rubric_rejects_whitespace_only_quote(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tdir = pathlib.Path(tmp)
            (tdir / 'outputs').mkdir()
            (tdir / 'outputs' / 'r.md').write_text('hello', encoding='utf-8')
            out = {
                'checks': [{
                    'check_id': 'C1',
                    'evidence': [{'source': 'outputs/r.md', 'quote': '   \n\t  ', 'location': 'L1'}],
                }]
            }
            self.assertFalse(verify_rubric_evidence(out, tdir)['verified'])

    def test_mcnemar_large_n_no_overflow(self) -> None:
        p = exact_mcnemar_pvalue(1200, 0)
        self.assertGreaterEqual(p, 0.0)
        self.assertLess(p, 0.001)

    def test_blind_compare_rejects_duplicate_labels_and_drops_ts(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            base = pathlib.Path(tmp)
            left, right, out = base / 'l', base / 'r', base / 'out'
            (left / 'outputs').mkdir(parents=True)
            (right / 'outputs').mkdir(parents=True)
            (left / 'trace.jsonl').write_text(
                '{"type": "assistant_message", "ts_ms": 999999, "content": "alpha"}\n',
                encoding='utf-8',
            )
            (right / 'trace.jsonl').write_text(
                '{"type": "assistant_message", "ts_ms": 111111, "content": "beta"}\n',
                encoding='utf-8',
            )
            seen: list[str] = []

            def judge(a: str, b: str) -> dict[str, Any]:
                seen.extend([a, b])
                return {
                    'winner': 'tie', 'confidence': 0.5, 'score_a': 0.5, 'score_b': 0.5,
                    'rationale': 'Equivalent output quality.',
                    'evidence': [{'candidate': 'A', 'quote': 'alpha'}],
                }

            with self.assertRaises(ValueError):
                compare_blind('same', left, 'same', right, out, 1, judge, False)

            compare_blind('v1', left, 'v2', right, out, 1, judge, False)
            self.assertNotIn('999999', ''.join(seen))
            self.assertIn('alpha', ''.join(seen))

    def test_tuner_pareto_cost_and_exception_rollback(self) -> None:
        base = _make_bench(0.5, with_tok=1000.0)
        worse_tok = _make_bench(0.5, with_tok=1100.0)
        worse_tok['metrics']['with_avg_duration_ms'] = 190.0
        ok, _ = is_pareto_improvement(base, worse_tok, {'max_token_ratio': 1.5})
        self.assertFalse(ok)

        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'engineering' / 'skills' / 'demo-skill'
            sdir.mkdir(parents=True)
            (sdir / 'SKILL.md').write_text('original\n', encoding='utf-8')
            ws = root / 'ws'
            ws.mkdir()

            def boom_eval(it: int, split: str) -> dict[str, Any]:
                if it == 0:
                    return base
                raise RuntimeError('transient failure')

            def propose(it: int, text: str, digest: dict[str, Any]) -> dict[str, Any]:
                return {
                    'operation': 'clarify_instruction',
                    'target_section': 'body',
                    'hypothesis': 'Test rollback on exception.',
                    'expected_effect': 'Verify rollback on exception',
                    'patch': {'find': 'original', 'replace': 'mutated'},
                }

            with self.assertRaises(RuntimeError):
                run_tuning_loop(root, sdir, ws, {}, 1, boom_eval, propose)
            self.assertEqual((sdir / 'SKILL.md').read_text(encoding='utf-8'), 'original\n')

    def test_schema_rejects_file_fixture_and_bad_regex(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            sdir = root / 'engineering' / 'skills' / 'demo-skill'
            (sdir / 'evals' / 'fixtures').mkdir(parents=True)
            (sdir / 'evals' / 'fixtures' / 'not_a_dir.txt').write_text('x', encoding='utf-8')
            suite = _make_min_suite()
            suite['evals'][0]['fixture'] = 'not_a_dir.txt'
            suite['evals'][1]['assertions'][0]['pattern'] = '[unclosed'
            write_json(sdir / 'evals' / 'evals.json', suite)
            errs, _ = validate_eval_suite('engineering', sdir)
            self.assertTrue(any('must be an existing directory' in e for e in errs))
            self.assertTrue(any('invalid regex' in e for e in errs))
            self.assertTrue(validate_instance(True, {'const': 1}))
            self.assertTrue(validate_instance(False, {'enum': [0]}))

    def test_cli_trials_guard_and_provider_env_keys(self) -> None:
        with self.assertRaises(SystemExit):
            eval_skills.main(['run', '--skill', 'agent-authoring', '--trials', '0'])
        self.assertIn('OPENAI_API_KEY', eval_skills._provider_env_keys('codex'))
        self.assertEqual(eval_skills._provider_env_keys('replay'), ())


if __name__ == '__main__':
    unittest.main()
