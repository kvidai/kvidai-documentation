export function getTestServerConfig(env) {
  const value = env.KVIDAI_DOCS_TEST_PORT ?? (env.CI ? '3100' : '3101');
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error('KVIDAI_DOCS_TEST_PORT must be a port between 1 and 65535');
  }
  const port = Number(value);
  return { port, baseURL: env.BASE_URL ?? `http://127.0.0.1:${port}` };
}
