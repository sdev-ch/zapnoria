#!/usr/bin/env python3
"""Test the shell gate with a mock ADB, not the Android runtime itself."""
import os
import pathlib
import subprocess
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
ADB = """#!/usr/bin/env python3
import os, sys
args = sys.argv[1:]
if args == ['get-state']:
    print('device')
elif args == ['shell', 'getprop', 'sys.boot_completed']:
    print('1')
elif args[:3] == ['shell', 'am', 'instrument']:
    method = args[args.index('-e', args.index('expectedTv'))+2].split('#')[-1]
    mode = os.environ['MOCK_ADB_MODE']
    if mode == 'binder_start':
        print('onError: commandError=true message=null')
        print('android.os.DeadObjectException')
        print('    at android.app.IActivityManager$Stub$Proxy.startInstrumentation(IActivityManager.java:6181)')
        print('    at com.android.commands.am.Instrument.run(Instrument.java:533)')
        sys.exit(1)
    print('INSTRUMENTATION_STATUS: test=' + method)
    if mode == 'binder_test':
        print('android.os.DeadObjectException')
        print('    at android.app.IActivityManager$Stub$Proxy.startInstrumentation(IActivityManager.java:6181)')
        print('    at com.android.commands.am.Instrument.run(Instrument.java:533)')
        sys.exit(1)
    if mode == 'binder_other':
        print('android.os.DeadObjectException')
        sys.exit(1)
    if mode == 'crash':
        print('INSTRUMENTATION_ABORTED: System has crashed.')
        sys.exit(1)
    if mode in ('provider', 'app_crash'):
        print('INSTRUMENTATION_RESULT: shortMsg=Process crashed.')
        sys.exit(0)
    if mode == 'assert':
        print('INSTRUMENTATION_STATUS_CODE: -2')
        print('AssertionError')
        print('FAILURES!!!')
        sys.exit(1)
    print('INSTRUMENTATION_STATUS_CODE: 0')
    if mode != 'truncated':
        print('OK (1 test)')
        print('INSTRUMENTATION_CODE: -1')
elif args[:1] == ['logcat']:
    if os.environ['MOCK_ADB_MODE'] == 'provider':
        print('ActivityManager: Killing 3939:org.zapnoria.tv/u0a122 (adj 0): depends on provider com.google.android.gms/.fonts.provider.FontsProvider in dying proc com.google.android.gms.persistent')
elif args[:1] == ['install']:
    print('Success')
"""

class RuntimeHarness(unittest.TestCase):
    def run_gate(self, mode, suite='player', group='all'):
        with tempfile.TemporaryDirectory() as folder:
            p = pathlib.Path(folder)
            (p/'bin').mkdir()
            fake = p/'bin'/'adb'
            fake.write_text(ADB)
            fake.chmod(0o755)
            for name in ('runtime-app', 'runtime-test', 'runtime-remote', 'runtime-remote-test'):
                (p/name).mkdir()
                (p/name/'fixture.apk').write_bytes(name.encode())
            env = dict(os.environ, RUNNER_TEMP=str(p), PATH=str(p/'bin')+os.pathsep+os.environ['PATH'], MOCK_ADB_MODE=mode)
            result = subprocess.run(['bash', 'scripts/android-runtime.sh', 'false', 'test', suite, group],
                                    cwd=ROOT, env=env, capture_output=True, text=True, timeout=45)
            state = (p/'runtime-test.state').read_text().strip()
            log = (p/'runtime-test.log').read_text()
            return result, state, log

    def test_all_player_methods_required(self):
        result, state, log = self.run_gate('success')
        self.assertEqual(result.returncode, 0, result.stdout+result.stderr)
        self.assertEqual(state, 'passed')
        count = (ROOT/'android/app/src/androidTest/java/org/zapnoria/tv/PulseRuntimeTest.java').read_text().count('@Test public void')
        self.assertGreaterEqual(count, 6)
        self.assertEqual(log.count('\nPASS '), count)

    def test_partitions_cover_each_player_method_once(self):
        expected = []
        _, _, log = self.run_gate('success')
        expected = [line.split()[1] for line in log.splitlines() if line.startswith('PASS ')]
        actual = []
        for group in ('core', 'playback', 'dual', 'hls'):
            result, state, log = self.run_gate('success', group=group)
            self.assertEqual(result.returncode, 0, result.stdout+result.stderr)
            self.assertEqual(state, 'passed')
            actual.extend(line.split()[1] for line in log.splitlines() if line.startswith('PASS '))
        self.assertCountEqual(expected, actual)

    def test_remote_separate_suite(self):
        result, state, log = self.run_gate('success', 'remote')
        self.assertEqual(result.returncode, 0, result.stdout+result.stderr)
        self.assertEqual(state, 'passed')
        self.assertIn('PASS nativeDeckAndAioGeometry', log)

    def test_system_crash_requires_retry(self):
        result, state, _ = self.run_gate('crash')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'infrastructure')

    def test_system_binder_failure_before_test_requires_retry(self):
        result, state, log = self.run_gate('binder_start')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'infrastructure')
        self.assertNotIn('PASS ', log)

    def test_binder_failure_after_test_started_remains_blocking(self):
        result, state, _ = self.run_gate('binder_test')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'failed')

    def test_unrelated_binder_failure_remains_blocking(self):
        result, state, _ = self.run_gate('binder_other')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'failed')

    def test_external_provider_death_is_distinct(self):
        result, state, _ = self.run_gate('provider')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'external-provider-death')

    def test_application_crash_stays_blocking(self):
        result, state, _ = self.run_gate('app_crash')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'failed')

    def test_assertion_is_not_infrastructure(self):
        result, state, _ = self.run_gate('assert')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'failed')

    def test_retry_policy_is_bounded_by_failure_class(self):
        with tempfile.TemporaryDirectory() as folder:
            p = pathlib.Path(folder)
            env = dict(os.environ, RUNNER_TEMP=str(p))
            for state, log, outcome, want in [
                ('infrastructure', 'INSTRUMENTATION_ABORTED: System has crashed', 'failure', 'true'),
                ('failed', 'device offline', 'failure', 'false'),
                ('started', 'Process crashed.', 'failure', 'false'),
                ('infrastructure', 'AssertionError', 'failure', 'false'),
                ('started', '', 'cancelled', 'true'),
                ('passed', '', 'success', 'false'),
                ('passed', '', 'failure', 'false'),
            ]:
                (p/'runtime-first.state').write_text(state)
                (p/'runtime-first.log').write_text(log)
                r = subprocess.run(['bash','scripts/runtime-retry.sh',outcome,'first'], cwd=ROOT,env=env,capture_output=True,text=True,check=True)
                self.assertEqual(r.stdout.strip(),want,(state,log,outcome))

    def test_incomplete_receipt_is_failure(self):
        result, state, _ = self.run_gate('truncated')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(state, 'failed')

if __name__ == '__main__':
    unittest.main()
