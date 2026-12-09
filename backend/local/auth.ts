/** Cuentas y sesiones del servidor local (scrypt + cookie httpOnly). */
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

import { load, save } from './db';
import type { StoredUser } from './db';

const KEY_LENGTH = 32;

function hash(password: string, salt: string): string {
  return scryptSync(password, salt, KEY_LENGTH).toString('hex');
}

export function createUser(name: string, email: string, password: string): StoredUser {
  const db = load();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((user) => user.email === normalized)) {
    throw new Error('Ese correo ya tiene cuenta. Inicia sesión.');
  }
  if (password.length < 6) {
    throw new Error('La contraseña necesita al menos 6 caracteres.');
  }
  const salt = randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: `usr-${randomUUID()}`,
    name: name.trim() || normalized.split('@')[0],
    email: normalized,
    salt,
    hash: hash(password, salt),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  save();
  return user;
}

export function checkPassword(email: string, password: string): StoredUser | null {
  const db = load();
  const user = db.users.find((item) => item.email === email.trim().toLowerCase());
  if (!user) return null;
  const attempt = Buffer.from(hash(password, user.salt), 'hex');
  const stored = Buffer.from(user.hash, 'hex');
  if (attempt.length !== stored.length) return null;
  return timingSafeEqual(attempt, stored) ? user : null;
}

export function setPassword(userId: string, password: string): void {
  const db = load();
  const user = db.users.find((item) => item.id === userId);
  if (!user) throw new Error('No encontramos esa cuenta.');
  if (password.length < 6) throw new Error('La contraseña necesita al menos 6 caracteres.');
  user.salt = randomBytes(16).toString('hex');
  user.hash = hash(password, user.salt);
  save();
}

export function createSession(userId: string): string {
  const db = load();
  const token = randomBytes(24).toString('hex');
  db.sessions.push({ token, userId, createdAt: new Date().toISOString() });
  save();
  return token;
}

export function userForToken(token: string | null | undefined): StoredUser | null {
  if (!token) return null;
  const db = load();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  return db.users.find((user) => user.id === session.userId) ?? null;
}

export function destroySession(token: string | null | undefined): void {
  if (!token) return;
  const db = load();
  db.sessions = db.sessions.filter((item) => item.token !== token);
  save();
}

export function createResetToken(userId: string): string {
  const db = load();
  const token = randomBytes(20).toString('hex');
  db.resets[token] = { userId, expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() };
  save();
  return token;
}

export function consumeResetToken(token: string): string | null {
  const db = load();
  const reset = db.resets[token];
  if (!reset) return null;
  delete db.resets[token];
  save();
  if (new Date(reset.expiresAt).getTime() < Date.now()) return null;
  return reset.userId;
}

export function findUserByEmail(email: string): StoredUser | null {
  const db = load();
  return db.users.find((item) => item.email === email.trim().toLowerCase()) ?? null;
}
