import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getTestServerConfig } from './test-server-config.mjs';

test('uses configurable local port and retains the CI default', () => {
  assert.deepEqual(getTestServerConfig({}), { port: 3101, baseURL: 'http://127.0.0.1:3101' });
  assert.deepEqual(getTestServerConfig({ CI: 'true' }), { port: 3100, baseURL: 'http://127.0.0.1:3100' });
  assert.deepEqual(getTestServerConfig({ KVIDAI_DOCS_TEST_PORT: '4321' }), { port: 4321, baseURL: 'http://127.0.0.1:4321' });
  assert.equal(getTestServerConfig({ BASE_URL: 'https://example.test' }).baseURL, 'https://example.test');
  assert.throws(() => getTestServerConfig({ KVIDAI_DOCS_TEST_PORT: 'bad' }), /KVIDAI_DOCS_TEST_PORT/);
});
