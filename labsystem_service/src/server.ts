import 'dotenv/config';
import { loadAppConfig } from './config/app-config';
import { createContainer } from './container';
import { buildApp } from './infrastructure/http/app';

async function start(): Promise<void> {
  const config = loadAppConfig();
  const container = createContainer(config);
  const app = await buildApp(config, container);
  await app.listen(config.server);
}

void start().catch((error) => {
  process.stderr.write(`Falha ao iniciar o LabSystem: ${String(error)}\n`);
  process.exitCode = 1;
});
