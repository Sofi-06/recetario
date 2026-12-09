/**
 * Base local: un solo archivo JSON con usuarios, sesiones, semanas y despensa.
 *
 * La forma imita los modelos de Amplify (UserSettings, WeekPlan, PantryItem)
 * para que el paso a Amplify Data sea cambiar esta capa, no la lógica.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { MenuStyle, Unit, WeekPlan } from '@recetario/domain/types';

const here = dirname(fileURLToPath(import.meta.url));

export const DB_PATH = process.env.RECETARIO_DB ?? resolve(here, '.data/db.json');

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}

export interface WeekRecord {
  weekStart: string;
  plan: WeekPlan;
  style: MenuStyle;
  updatedAt: string;
  history: WeekPlan[];
}

export interface PantryRecord {
  productId: string;
  quantity: number;
  unit: Unit;
  addedAt: string;
}

export interface UserSettings {
  weeklyBudget: number;
  householdSize: number;
  city: string;
  style: MenuStyle;
}

export interface Db {
  version: number;
  users: StoredUser[];
  sessions: Session[];
  weeks: Record<string, Record<string, WeekRecord>>;
  pantry: Record<string, PantryRecord[]>;
  settings: Record<string, UserSettings>;
  resets: Record<string, { userId: string; expiresAt: string }>;
}

const EMPTY: Db = {
  version: 1,
  users: [],
  sessions: [],
  weeks: {},
  pantry: {},
  settings: {},
  resets: {},
};

let db: Db | null = null;

export function load(): Db {
  if (db) return db;
  if (existsSync(DB_PATH)) {
    try {
      db = { ...EMPTY, ...(JSON.parse(readFileSync(DB_PATH, 'utf8')) as Db) };
      return db;
    } catch {
      // archivo corrupto: arrancamos limpio en vez de romper el servidor
    }
  }
  db = structuredClone(EMPTY);
  return db;
}

export function save(): void {
  const data = load();
  mkdirSync(dirname(DB_PATH), { recursive: true });
  const temp = `${DB_PATH}.tmp`;
  writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(temp, DB_PATH);
}
