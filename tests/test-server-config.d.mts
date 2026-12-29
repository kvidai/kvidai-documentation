export const webServerStartupTimeoutMs: number;
export function getTestServerConfig(env: NodeJS.ProcessEnv): { port: number; baseURL: string };
export function getWebServerCommand(env: NodeJS.ProcessEnv, port: number): string;
