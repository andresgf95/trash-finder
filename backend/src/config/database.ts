import type { Dialect } from 'sequelize';
import { Sequelize } from 'sequelize';
import { getEnv } from './env';

const env = getEnv();

let sequelize: Sequelize;

function createSequelizeInstance(): Sequelize {
  const dialect = env.DB_DIALECT as Dialect;

  if (dialect === 'sqlite') {
    return new Sequelize({
      dialect: 'sqlite',
      storage: env.DB_STORAGE,
      logging:
        env.NODE_ENV === 'development' ? (msg: string) => console.debug('[SQL]', msg) : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      define: {
        underscored: true,
        timestamps: true,
        paranoid: true,
      },
    });
  }

  if (dialect === 'postgres') {
    if (!env.DB_URL && (!env.DB_HOST || !env.DB_NAME || !env.DB_USER)) {
      throw new Error(
        'PostgreSQL configuration incomplete. Provide DB_URL or DB_HOST, DB_NAME, DB_USER'
      );
    }

    const ssl =
      env.NODE_ENV === 'production'
        ? {
            require: true,
            rejectUnauthorized: true,
            ...(env.DB_SSL_CA ? { ca: env.DB_SSL_CA } : {}),
          }
        : false;

    if (env.DB_URL) {
      return new Sequelize(env.DB_URL, {
        dialect: 'postgres',
        dialectOptions: { ssl },
      });
    }

    return new Sequelize({
      host: env.DB_HOST,
      port: env.DB_PORT,
      database: env.DB_NAME,
      username: env.DB_USER,
      password: env.DB_PASSWORD,
      dialect: 'postgres',
      logging:
        env.NODE_ENV === 'development' ? (msg: string) => console.debug('[SQL]', msg) : false,
      pool: {
        max: 10,
        min: 2,
        acquire: 30000,
        idle: 10000,
      },
      define: {
        underscored: true,
        timestamps: true,
        paranoid: true,
      },
      dialectOptions: {
        ssl,
      },
    });
  }

  throw new Error(`Unsupported database dialect: ${dialect}`);
}

export function getSequelize(): Sequelize {
  if (!sequelize) {
    sequelize = createSequelizeInstance();
  }
  return sequelize;
}

export async function connectDatabase(): Promise<void> {
  const db = getSequelize();
  try {
    await db.authenticate();
    console.log('✅ Database connection established');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    throw error;
  }
}

export async function syncDatabase(alter = false): Promise<void> {
  const db = getSequelize();
  try {
    await db.sync({ alter });
    console.log('✅ Database synchronized');
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    throw error;
  }
}

export async function closeDatabase(): Promise<void> {
  if (sequelize) {
    await sequelize.close();
    console.log('✅ Database connection closed');
  }
}

export const db = getSequelize();
export { db as sequelize };
