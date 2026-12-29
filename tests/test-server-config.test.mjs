import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as testServerConfig from './test-server-config.mjs';

const { getTestServerConfig } = testServerConfig;

test('allows the full production build time to start under root-suite load', () => {
  assert.equal(testServerConfig.webServerStartupTimeoutMs, 300_000);
});

test('uses configurable local port and retains the CI default', () => {
  assert.deepEqual(getTestServerConfig({}), { port: 3101, baseURL: 'http://127.0.0.1:3101' });
  assert.deepEqual(getTestServerConfig({ CI: 'true' }), { port: 3100, baseURL: 'http://127.0.0.1:3100' });
  assert.deepEqual(getTestServerConfig({ KVIDAI_DOCS_TEST_PORT: '4321' }), { port: 4321, baseURL: 'http://127.0.0.1:4321' });
  assert.equal(getTestServerConfig({ BASE_URL: 'https://example.test' }).baseURL, 'https://example.test');
  assert.throws(() => getTestServerConfig({ KVIDAI_DOCS_TEST_PORT: 'bad' }), /KVIDAI_DOCS_TEST_PORT/);
});

// `docusaurus serve` opens the developer's desktop browser unless CI is set (on macOS through osascript).
test('the test web server never opens a desktop browser', () => {
  for (const env of [{}, { KVIDAI_DOCS_PREBUILT: 'true' }]) {
    const command = testServerConfig.getWebServerCommand(env, 3101);
    assert.match(command, /docusaurus serve --no-open --host 127\.0\.0\.1 --port 3101/);
  }
});
