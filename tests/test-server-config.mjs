export const webServerStartupTimeoutMs = 300_000;

export function getTestServerConfig(env) {
  const value = env.KVIDAI_DOCS_TEST_PORT ?? (env.CI ? '3100' : '3101');
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error('KVIDAI_DOCS_TEST_PORT must be a port between 1 and 65535');
  }
  const port = Number(value);
  return { port, baseURL: env.BASE_URL ?? `http://127.0.0.1:${port}` };
}

// --no-open: without CI, `docusaurus serve` drives the developer's desktop browser (osascript on macOS).
export function getWebServerCommand(env, port) {
  const serve = `pnpm exec docusaurus serve --no-open --host 127.0.0.1 --port ${port}`;
  return env.KVIDAI_DOCS_PREBUILT === 'true'
    ? `${serve} --dir "\${KVIDAI_DOCS_BUILD_DIR:-build}"`
    : `pnpm exec docusaurus build && ${serve}`;
}
