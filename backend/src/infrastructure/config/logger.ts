import pino, { type Logger } from 'pino';
import type { EnvConfig } from './env';

export function createLogger(env: Pick<EnvConfig, 'NODE_ENV'>): Logger {
  const level =
    env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug';

  return pino({
    level,
    base: { service: 'livacord-backend' },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}
