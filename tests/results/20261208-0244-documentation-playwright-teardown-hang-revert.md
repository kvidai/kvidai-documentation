# revert check: --no-open removed from the helper
```
TAP version 13
# Subtest: uses configurable local port and retains the CI default
ok 1 - uses configurable local port and retains the CI default
  ---
  duration_ms: 0.748125
  type: 'test'
  ...
# Subtest: the test web server never opens a desktop browser
not ok 2 - the test web server never opens a desktop browser
  ---
  duration_ms: 0.532458
  type: 'test'
  location: '/Volumes/nvmessd2/code_workspace/kvidai/.claude/worktrees/EPI-1035-kvidai-fix-the-documentation-playwright-teardown-hang-on-the-macos-development-machine/apps/documentation/tests/test-server-config.test.mjs:16:1'
  failureType: 'testCodeFailure'
  error: |-
    The input did not match the regular expression /docusaurus serve --no-open --host 127\.0\.0\.1 --port 3101/. Input:
    
    'pnpm exec docusaurus build && pnpm exec docusaurus serve --host 127.0.0.1 --port 3101'
    
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected:
  actual: 'pnpm exec docusaurus build && pnpm exec docusaurus serve --host 127.0.0.1 --port 3101'
  operator: 'match'
  stack: |-
    TestContext.<anonymous> (file:///Volumes/nvmessd2/code_workspace/kvidai/.claude/worktrees/EPI-1035-kvidai-fix-the-documentation-playwright-teardown-hang-on-the-macos-development-machine/apps/documentation/tests/test-server-config.test.mjs:19:12)
    Test.runInAsyncScope (node:async_hooks:214:14)
    Test.run (node:internal/test_runner/test:1047:25)
    Test.processPendingSubtests (node:internal/test_runner/test:744:18)
    Test.postRun (node:internal/test_runner/test:1173:19)
    Test.run (node:internal/test_runner/test:1101:12)
    async startSubtestAfterBootstrap (node:internal/test_runner/harness:296:3)
  ...
1..2
# tests 2
# suites 0
# pass 1
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 42.124209
exit=1
```
**Overall**: FAILED
