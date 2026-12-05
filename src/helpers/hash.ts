import { createHash } from 'node:crypto';

export function createSHA256(line: string, salt: string): string {
  return createHash('sha256').update(line + salt).digest('hex');
}
