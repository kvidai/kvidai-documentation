import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const selector = fileURLToPath(new URL('../ci-push-test-selector.mjs', import.meta.url));
const rootSource = fileURLToPath(new URL('../../', import.meta.url));
const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
function fixture(fn) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'docs-ci-selector-'));
  try {
    const repo = path.join(root, 'repo');
    git(root, 'init', '-b', 'feature', repo);
    git(repo, 'config', 'user.email', 'test@example.invalid');
    git(repo, 'config', 'user.name', 'Test');
    for (const file of ['.github/workflows/ci-push.yml', 'scripts/ci-push-test-selector.mjs', 'scripts/__tests__/ci-push-test-selector.test.mjs']) {
      mkdirSync(path.dirname(path.join(repo, file)), {recursive: true});
      writeFileSync(path.join(repo, file), readFileSync(path.join(rootSource, file)));
    }
    writeFileSync(path.join(repo, 'scripts/copy-screenshots.js'), 'base\n');
    writeFileSync(path.join(repo, 'other.txt'), 'base\n');
    git(repo, 'add', '.'); git(repo, 'commit', '-m', 'baseline');
    const base = git(repo, 'rev-parse', 'HEAD');
    const commit = (file, content) => {
      writeFileSync(path.join(repo, file), content);
      git(repo, 'add', '-A'); git(repo, 'commit', '-m', file);
    };
    const run = {head_sha: base, head_branch: 'feature', head_repository: {full_name: 'owner/repo'}, event: 'push', status: 'completed', conclusion: 'success', id: 12, run_attempt: 1};
    const jobs = {jobs: [{name: 'test', status: 'completed', conclusion: 'success', steps: [{name: 'Run headless predeploy checks', status: 'completed', conclusion: 'success'}]}]};
    const fake = path.join(root, 'gh');
    writeFileSync(fake, '#!/bin/sh\ncase "$*" in */jobs*) printf "%s" "$FAKE_JOBS";; *) printf "%s" "$FAKE_RUNS";; esac\n', {mode: 0o755});
    const select = (runs = [run], overrides = {}) => {
      const result = spawnSync(process.execPath, [selector], {cwd: repo, encoding: 'utf8', env: {...process.env, PATH: `${root}:${process.env.PATH}`, GITHUB_REF: 'refs/heads/feature', GITHUB_SHA: git(repo, 'rev-parse', 'HEAD'), GITHUB_REPOSITORY: 'owner/repo', GH_TOKEN: 'fixture', FAKE_RUNS: JSON.stringify({workflow_runs: runs}), FAKE_JOBS: JSON.stringify(jobs), ...overrides}});
      assert.equal(result.status, 0, result.stderr);
      return result.stdout.trim();
    };
    fn({repo, base, commit, run, jobs, select});
  } finally { rmSync(root, {recursive: true, force: true}); }
}

test('a successful full baseline permits only a changed screenshot script', () => fixture(({commit, select}) => {
  commit('scripts/copy-screenshots.js', 'change\n');
  assert.equal(select(), 'assets');
  commit('other.txt', 'change\n');
  assert.equal(select(), 'full');
}));

test('missing, failed, cancelled, wrong branch or non-ancestor baselines run full', () => fixture(({commit, run, select}) => {
  commit('scripts/copy-screenshots.js', 'change\n');
  assert.equal(select([]), 'full');
  for (const change of [{conclusion: 'failure'}, {conclusion: 'cancelled'}, {head_branch: 'other'}, {head_sha: 'a'.repeat(40)}]) assert.equal(select([{...run, ...change}]), 'full');
  assert.equal(select([run], {GITHUB_REF: 'refs/heads/main'}), 'full');
}));

test('a failed job or changed policy runs full', () => fixture(({commit, jobs, select}) => {
  commit('scripts/copy-screenshots.js', 'change\n');
  jobs.jobs[0].conclusion = 'failure';
  assert.equal(select(), 'full');
  jobs.jobs[0].conclusion = 'success';
  commit('scripts/ci-push-test-selector.mjs', 'changed policy\n');
  assert.equal(select(), 'full');
}));

test('workflow rejects selector errors and invalid output', () => {
  const workflow = readFileSync(path.join(rootSource, '.github/workflows/ci-push.yml'), 'utf8');
  const match = workflow.match(/id: select\n(?:        env:\n          .*\n)?        run: \|\n((?:          .*\n)+)/);
  assert.ok(match);
  const script = match[1].replace(/^          /gm, '');
  const root = mkdtempSync(path.join(os.tmpdir(), 'docs-ci-workflow-'));
  try {
    writeFileSync(path.join(root, 'node'), '#!/bin/sh\nprintf "%s\\n" "$SELECTOR_RESULT"\nexit "$SELECTOR_STATUS"\n', {mode: 0o755});
    for (const [value, status, expected] of [['assets', '0', 0], ['full', '0', 0], ['', '0', 1], ['unexpected', '0', 1], ['', '42', 42]]) {
      const output = path.join(root, 'output');
      writeFileSync(output, '');
      const result = spawnSync('/bin/bash', ['-e', '-c', script], {encoding: 'utf8', env: {...process.env, PATH: `${root}:${process.env.PATH}`, GITHUB_OUTPUT: output, SELECTOR_RESULT: value, SELECTOR_STATUS: status}});
      assert.equal(result.status, expected, result.stderr);
      assert.equal(readFileSync(output, 'utf8'), expected === 0 ? `suite=${value}\n` : '');
    }
  } finally { rmSync(root, {recursive: true, force: true}); }
});
