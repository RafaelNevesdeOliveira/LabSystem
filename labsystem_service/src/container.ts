import type { Kysely } from 'kysely';
import type { AppConfig } from './config/app-config';
import { createDatabase } from './infrastructure/database/database';
import type { DatabaseSchema } from './infrastructure/database/schema';
import { CreateSampleUseCase } from './modules/samples/application/CreateSampleUseCase';
import { PerformTriageUseCase } from './modules/samples/application/PerformTriageUseCase';
import { SampleQueries } from './modules/samples/application/SampleQueries';
import { InMemorySampleRepository } from './modules/samples/infrastructure/InMemorySampleRepository';
import { PostgresSampleRepository } from './modules/samples/infrastructure/PostgresSampleRepository';

export interface AppContainer {
  readonly createSample: CreateSampleUseCase;
  readonly performTriage: PerformTriageUseCase;
  readonly sampleQueries: SampleQueries;
  readonly database: Kysely<DatabaseSchema> | null;
}

export function createContainer(config: AppConfig): AppContainer {
  const database = config.database.mode === 'postgres' ? createDatabase(config.database.url) : null;
  const repository = database
    ? new PostgresSampleRepository(database)
    : new InMemorySampleRepository();
  return {
    createSample: new CreateSampleUseCase(repository),
    performTriage: new PerformTriageUseCase(repository),
    sampleQueries: new SampleQueries(repository),
    database,
  };
}
