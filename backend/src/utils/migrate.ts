import { Umzug, SequelizeStorage } from 'umzug';
import { getSequelize, connectDatabase, closeDatabase } from '@config/database';
import { getEnv } from '@config/env';
import path from 'path';

const env = getEnv();
const migrationExtension = __filename.endsWith('.ts') ? 'ts' : 'js';

export const umzug = new Umzug({
  migrations: {
    glob: path.join(__dirname, '../migrations', `*.${migrationExtension}`),
    resolve: ({ name, path: migrationPath, context }) => {
      if (!migrationPath) throw new Error(`Migration path not found for ${name}`);
      const migration = require(migrationPath);
      const queryInterface = context.getQueryInterface();
      return {
        name: name.replace(/\.js$/, '.ts'),
        up: async () => migration.up(queryInterface),
        down: async () => migration.down(queryInterface),
      };
    },
  },
  context: getSequelize(),
  storage: new SequelizeStorage({ sequelize: getSequelize(), tableName: 'sequelize_meta' }),
  logger: console,
  create: {
    folder: 'src/migrations',
    template: (filepath: string) => [
      [
        filepath,
        `import { QueryInterface, DataTypes } from 'sequelize';

module.exports = {
  async up(queryInterface: QueryInterface): Promise<void> {
    // Add migration logic here
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    // Add rollback logic here
  }
};
`,
      ],
    ],
  },
});

export async function runMigrations(): Promise<void> {
  await connectDatabase();
  await umzug.up();
  console.log('🎉 All migrations completed');
  await closeDatabase();
}

export async function rollbackMigration(name: string | undefined): Promise<void> {
  await connectDatabase();
  if (name) {
    await umzug.down({ to: name });
  } else {
    await umzug.down();
  }
  console.log('🔄 Migration rolled back');
  await closeDatabase();
}

export async function migrationStatus(): Promise<void> {
  await connectDatabase();
  try {
    const executed = await umzug.executed();
    const pending = await umzug.pending();

    console.log('\n📋 Migration Status:');
    console.log('─'.repeat(60));

    if (executed.length === 0 && pending.length === 0) {
      console.log('No migrations found');
      return;
    }

    for (const migration of executed) {
      console.log(`✅ ${migration.name}`);
    }

    for (const migration of pending) {
      console.log(`⏳ ${migration.name} (pending)`);
    }

    console.log('─'.repeat(60));
    console.log(`Executed: ${executed.length} | Pending: ${pending.length}\n`);
  } finally {
    await closeDatabase();
  }
}

const command = process.argv[2];
const arg = process.argv[3];

if (command === 'status') {
  migrationStatus().catch(err => {
    console.error(err);
    process.exit(1);
  });
} else if (command === 'down' || command === 'rollback') {
  rollbackMigration(arg || undefined).catch(err => {
    console.error(err);
    process.exit(1);
  });
} else {
  runMigrations().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
