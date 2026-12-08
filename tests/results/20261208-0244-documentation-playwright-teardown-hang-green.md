# green: after the fix
```
TAP version 13
# Subtest: uses configurable local port and retains the CI default
ok 1 - uses configurable local port and retains the CI default
  ---
  duration_ms: 0.868834
  type: 'test'
  ...
# Subtest: the test web server never opens a desktop browser
ok 2 - the test web server never opens a desktop browser
  ---
  duration_ms: 0.098584
  type: 'test'
  ...
1..2
# tests 2
# suites 0
# pass 2
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 52.051708
node-test exit=0
 WARN  Issue while reading "/Volumes/nvmessd2/code_workspace/kvidai/.claude/worktrees/EPI-1035-kvidai-fix-the-documentation-playwright-teardown-hang-on-the-macos-development-machine/.npmrc". Failed to replace env in config: ${GITHUB_TOKEN}
tsc exit=0
```
**Overall**: PASSED
