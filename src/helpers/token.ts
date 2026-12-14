import { jwtVerify, SignJWT } from 'jose';

const ALGORITHM = 'HS256';
const EXPIRES_IN = '2d';

const toKey = (secret: string) => new TextEncoder().encode(secret);

export function createToken(userId: string, secret: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(EXPIRES_IN)
    .sign(toKey(secret));
}

export async function verifyToken(token: string, secret: string): Promise<string> {
  const { payload } = await jwtVerify(token, toKey(secret), { algorithms: [ALGORITHM] });
  if (typeof payload.userId !== 'string') {
    throw new Error('Invalid token payload');
  }
  return payload.userId;
}
