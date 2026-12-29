✖ uses configurable local port and retains the CI default (1.293417ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 49.463

✖ failing tests:

test at apps/documentation/tests/test-server-config.test.mjs:5:1
✖ uses configurable local port and retains the CI default (1.293417ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  
    {
  +   baseURL: 'http://127.0.0.1:3100',
  +   port: 3100
  -   baseURL: 'http://127.0.0.1:3101',
  -   port: 3101
    }
  
      at TestContext.<anonymous> (file:///Volumes/nvmessd2/code_workspace/kvidai/.claude/worktrees/EPI-1023-kvidai-make-the-full-root-test-suite-runnable-locally-documentation-port-3100-video-editor-packagemanager-neste/apps/documentation/tests/test-server-config.test.mjs:6:10)
      at Test.runInAsyncScope (node:async_hooks:227:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: { port: 3100, baseURL: 'http://127.0.0.1:3100' },
    expected: { port: 3101, baseURL: 'http://127.0.0.1:3101' },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
