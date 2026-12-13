// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import m0000 from './20261130144420_init/migration.sql';
import m0001 from './20261212141443_minor_doorman/migration.sql';

export default {
  migrations: {
    "20261130144420_init": m0000,
    "20261212141443_minor_doorman": m0001,
  }
}
