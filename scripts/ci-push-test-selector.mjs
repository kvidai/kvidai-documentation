import {spawnSync} from 'node:child_process';

// Only this proven single-file change can use the narrow suite. Fail closed.
const git = (...args) => spawnSync('git', args, {encoding: 'utf8'});
const gh = (...args) => spawnSync('gh', ['api', '--method', 'GET', ...args], {encoding: 'utf8'});
const ref = process.env.GITHUB_REF || '';
const sha = process.env.GITHUB_SHA || '';
const repo = process.env.GITHUB_REPOSITORY || '';

function select() {
  if (!ref.startsWith('refs/heads/') || ['refs/heads/main', 'refs/heads/develop'].includes(ref) ||
      !/^[0-9a-f]{40}$/.test(sha) || !/^[^/]+\/[^/]+$/.test(repo) || !process.env.GH_TOKEN ||
      git('rev-parse', 'HEAD').stdout.trim() !== sha) return 'full';
  const branch = ref.slice('refs/heads/'.length);
  const response = gh(`repos/${repo}/actions/workflows/ci-push.yml/runs`, '-f', `branch=${branch}`, '-f', 'event=push', '-F', 'per_page=100');
  if (response.status !== 0) return 'full';
  let runs;
  try { runs = JSON.parse(response.stdout).workflow_runs; } catch { return 'full'; }
  if (!Array.isArray(runs)) return 'full';
  for (const run of runs) {
    if (String(run.id) === process.env.GITHUB_RUN_ID && run.head_sha === sha) continue;
    if (run.event !== 'push' || run.head_branch !== branch || run.head_repository?.full_name !== repo ||
        run.status !== 'completed' || run.conclusion !== 'success' || !/^[0-9a-f]{40}$/.test(run.head_sha) ||
        !Number.isSafeInteger(run.id) || !Number.isSafeInteger(run.run_attempt)) return 'full';
    if (git('merge-base', '--is-ancestor', run.head_sha, sha).status !== 0) return 'full';
    for (const file of ['.github/workflows/ci-push.yml', 'scripts/ci-push-test-selector.mjs', 'scripts/__tests__/ci-push-test-selector.test.mjs']) {
      const old = git('rev-parse', `${run.head_sha}:${file}`);
      const current = git('rev-parse', `${sha}:${file}`);
      if (old.status !== 0 || current.status !== 0 || old.stdout !== current.stdout) return 'full';
    }
    const result = gh(`repos/${repo}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs`, '-F', 'per_page=100');
    if (result.status !== 0) return 'full';
    let jobs;
    try { jobs = JSON.parse(result.stdout).jobs; } catch { return 'full'; }
    if (!Array.isArray(jobs)) return 'full';
    const matching = jobs.filter(job => job.name === 'test' && job.status === 'completed' && job.conclusion === 'success');
    if (matching.length !== 1 || !Array.isArray(matching[0].steps)) return 'full';
    if (matching[0].steps.some(step => step.name === 'Run headless predeploy checks' && step.status === 'completed' && step.conclusion === 'success')) {
      const diff = git('diff', '--no-renames', '--name-status', '-z', run.head_sha, sha, '--');
      return diff.status === 0 && diff.stdout === 'M\0scripts/copy-screenshots.js\0' ? 'assets' : 'full';
    }
    if (!matching[0].steps.some(step => step.name === 'Test asset copying' && step.status === 'completed' && step.conclusion === 'success')) return 'full';
  }
  return 'full';
}
console.log(select());
