import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Pool } from 'pg';
import { loadAppConfig } from '../../config/app-config';

async function migrate(): Promise<void> {
  const config = loadAppConfig();
  if (!config.database.url) throw new Error('DATABASE_URL é obrigatória para executar migrations');
  const pool = new Pool({ connectionString: config.database.url, max: 1 });
  const client = await pool.connect();
  try {
    const directory = resolve(process.cwd(), 'migrations');
    const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();
    await client.query('BEGIN');
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
    );
    for (const file of files) {
      const result = await client.query<{ name: string }>(
        'SELECT name FROM schema_migrations WHERE name = $1',
        [file],
      );
      if (result.rowCount) continue;
      await client.query(await readFile(resolve(directory, file), 'utf8'));
      await client.query('INSERT INTO schema_migrations(name) VALUES ($1)', [file]);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

void migrate();
