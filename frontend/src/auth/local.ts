/**
 * Cuentas locales, sin servidor: sirven para probar la app completa antes de
 * conectar el backend de Amplify. La contraseña se guarda como hash PBKDF2 en
 * el navegador, nunca en texto plano. Cuando el backend esté desplegado, este
 * módulo se reemplaza por el auth de Amplify y la interfaz no cambia.
 */

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface StoredUser extends LocalUser {
  salt: string;
  hash: string;
  iterations: number;
}

const USERS_KEY = 'recetario.users.v1';
const SESSION_KEY = 'recetario.session.v1';
const ITERATIONS = 120000;

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function randomSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

async function hashPassword(password: string, salt: string, iterations: number): Promise<string> {
  if (!crypto?.subtle) {
    throw new Error('Este navegador necesita https o localhost para guardar la cuenta con seguridad.');
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const saltBytes = Uint8Array.from(atob(salt), (char) => char.charCodeAt(0));
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

function toPublic(user: StoredUser): LocalUser {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export function validateSignUp(name: string, email: string, password: string): string | null {
  if (name.trim().length < 2) return 'Escribe tu nombre.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return 'Ese correo no parece válido.';
  if (password.length < 6) return 'La contraseña necesita al menos 6 caracteres.';
  return null;
}

export async function signUp(name: string, email: string, password: string): Promise<LocalUser> {
  const problem = validateSignUp(name, email, password);
  if (problem) throw new Error(problem);

  const users = readUsers();
  const clean = email.trim().toLowerCase();
  if (users.some((user) => user.email === clean)) {
    throw new Error('Ya hay una cuenta con ese correo. Entra con tu contraseña.');
  }

  const salt = randomSalt();
  const stored: StoredUser = {
    id: `u_${Math.random().toString(36).slice(2, 10)}`,
    name: name.trim(),
    email: clean,
    createdAt: new Date().toISOString(),
    salt,
    hash: await hashPassword(password, salt, ITERATIONS),
    iterations: ITERATIONS,
  };
  writeUsers([...users, stored]);
  localStorage.setItem(SESSION_KEY, stored.id);
  return toPublic(stored);
}

export async function signIn(email: string, password: string): Promise<LocalUser> {
  const clean = email.trim().toLowerCase();
  const user = readUsers().find((candidate) => candidate.email === clean);
  if (!user) throw new Error('No encontramos una cuenta con ese correo.');
  const hash = await hashPassword(password, user.salt, user.iterations ?? ITERATIONS);
  if (hash !== user.hash) throw new Error('La contraseña no coincide.');
  localStorage.setItem(SESSION_KEY, user.id);
  return toPublic(user);
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser(): LocalUser | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const user = readUsers().find((candidate) => candidate.id === id);
  return user ? toPublic(user) : null;
}

/**
 * Cuenta de demostración: entra sin contraseña para probar la app completa.
 * No guarda hash porque nadie inicia sesión con ella por contraseña.
 */
export function signInDemo(): LocalUser {
  const demoEmail = 'demo@recetario.app';
  const users = readUsers();
  const existing = users.find((user) => user.email === demoEmail);
  if (existing) {
    localStorage.setItem(SESSION_KEY, existing.id);
    return toPublic(existing);
  }
  const created: StoredUser = {
    id: 'u_demo',
    name: 'Sofía Torres',
    email: demoEmail,
    createdAt: new Date().toISOString(),
    salt: '',
    hash: '',
    iterations: 0,
  };
  writeUsers([...users.filter((user) => user.id !== created.id), created]);
  localStorage.setItem(SESSION_KEY, created.id);
  return toPublic(created);
}
