import { open } from '@op-engineering/op-sqlite';
import { drizzle } from 'drizzle-orm/op-sqlite';
import { migrate } from 'drizzle-orm/op-sqlite/migrator';

import migrations from '../../../drizzle/migrations';

const DATABASE_NAME = 'kanbanlab';

export const sqlite = open({ name: DATABASE_NAME });

export const db = drizzle(sqlite);

/** Resolves once every generated migration has been applied to the local DB. */
export const migrationsReady = migrate(db, migrations);
