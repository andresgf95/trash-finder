import { readFileSync } from 'node:fs';

export type PostgresSslOptions =
  | false
  | {
      require: true;
      rejectUnauthorized: true;
      ca?: string;
    };

export function getPostgresSslOptions(environment: string, caPath?: string): PostgresSslOptions {
  if (environment !== 'production') return false;

  return {
    require: true,
    rejectUnauthorized: true,
    ...(caPath ? { ca: readFileSync(caPath, 'utf8') } : {}),
  };
}
