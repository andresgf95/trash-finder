import { readFileSync } from 'node:fs';
import { getPostgresSslOptions } from '@config/postgresSsl';

jest.mock('node:fs', () => ({
  readFileSync: jest.fn(),
}));

describe('PostgreSQL TLS configuration', () => {
  beforeEach(() => {
    jest.mocked(readFileSync).mockReset();
  });

  it('disables PostgreSQL TLS outside production', () => {
    expect(getPostgresSslOptions('development', '/etc/ssl/provider-ca.pem')).toBe(false);
    expect(readFileSync).not.toHaveBeenCalled();
  });

  it('requires certificate validation in production and loads a configured CA file', () => {
    jest.mocked(readFileSync).mockReturnValue('-----BEGIN CERTIFICATE-----\nCA data');

    expect(getPostgresSslOptions('production', '/etc/ssl/provider-ca.pem')).toEqual({
      require: true,
      rejectUnauthorized: true,
      ca: '-----BEGIN CERTIFICATE-----\nCA data',
    });
    expect(readFileSync).toHaveBeenCalledWith('/etc/ssl/provider-ca.pem', 'utf8');
  });

  it('keeps strict certificate validation when no custom CA is configured', () => {
    expect(getPostgresSslOptions('production')).toEqual({
      require: true,
      rejectUnauthorized: true,
    });
  });
});
