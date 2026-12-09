/**
 * API local de Recetario.
 *
 * Sirve el front compilado (`frontend/dist`) y la API en el mismo origen, sin
 * AWS y sin costo. La forma de los datos imita Amplify Data: cuando se despliegue,
 * esta capa se cambia por Amplify (auth Cognito + Data + la misma lambda), y el
 * front no se toca.
 *
 *   npm --workspace recetario-backend run dev     # http://localhost:8787
 */
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildMarketList } from '@recetario/domain/market';
import { generateWeek, swapMeal } from '@recetario/domain/planner';
import { seedPlan } from '@recetario/domain/seed';
import type { MealType, MenuStyle, WeekPlan } from '@recetario/domain/types';

import { aiStatus, draftRecipe } from './ai';
import { draftWeekPlan } from './ai-plan';
import {
  checkPassword,
  consumeResetToken,
  createResetToken,
  createSession,
  createUser,
  destroySession,
  findUserByEmail,
  setPassword,
  userForToken,
} from './auth';
import { productsById, recipeViews, recipesBySlug } from './catalog';
import { load, save } from './db';
import type { StoredUser, WeekRecord } from './db';
import {
  DEFAULT_BUDGET,
  allRecipes,
  bootstrap,
  commitWeek,
  nextWeekStart,
  pantryOf,
  pantryViews,
  recipeBySlug,
  saveWeek,
  todayWeekStart,
  weekPayload,
  weekRecord,
} from './payload';

const here = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(here, '../../frontend/dist');
const PORT = Number(process.env.PORT ?? 8787);
const COOKIE = 'recetario_session';
const DEV_MODE = process.env.RECETARIO_DEV !== '0';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(payload);
}

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  return header.split(';').reduce<Record<string, string>>((acc, part) => {
    const [name, ...rest] = part.trim().split('=');
    if (name) acc[name] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

function setSessionCookie(res: ServerResponse, token: string): void {
  res.setHeader('set-cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
}

function clearSessionCookie(res: ServerResponse): void {
  res.setHeader('set-cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = chunk as Buffer;
    size += buffer.length;
    if (size > 1_000_000) throw new HttpError(413, 'El cuerpo de la petición es muy grande.');
    chunks.push(buffer);
  }
  if (chunks.length === 0) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    throw new HttpError(400, 'No entendí el cuerpo de la petición.');
  }
}

function currentUser(req: IncomingMessage): StoredUser {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  const user = userForToken(token);
  if (!user) throw new HttpError(401, 'Necesitas iniciar sesión.');
  return user;
}

function ensureWeek(userId: string, weekStart: string): WeekRecord {
  return weekRecord(userId, weekStart);
}

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function strArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is string => typeof item === 'string');
}

async function handleAuth(req: IncomingMessage, res: ServerResponse, path: string): Promise<boolean> {
  if (path === '/api/auth/me') {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    const user = userForToken(token);
    sendJson(res, 200, { user: user ? { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } : null });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/signup') {
    const body = await readBody(req);
    const name = str(body.name) ?? '';
    const email = str(body.email);
    const password = str(body.password);
    if (!email || !password) throw new HttpError(400, 'Necesito correo y contraseña.');
    const user = createUser(name, email, password);
    setSessionCookie(res, createSession(user.id));
    sendJson(res, 201, { user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/signin') {
    const body = await readBody(req);
    const email = str(body.email);
    const password = str(body.password);
    if (!email || !password) throw new HttpError(400, 'Necesito correo y contraseña.');
    const user = checkPassword(email, password);
    if (!user) throw new HttpError(401, 'Correo o contraseña incorrectos.');
    setSessionCookie(res, createSession(user.id));
    sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/demo') {
    let user = findUserByEmail('demo@recetario.app');
    if (!user) user = createUser('Sofía Torres', 'demo@recetario.app', `demo-${Math.random().toString(36).slice(2)}`);
    setSessionCookie(res, createSession(user.id));
    sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/signout') {
    destroySession(parseCookies(req.headers.cookie)[COOKIE]);
    clearSessionCookie(res);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/recover') {
    const body = await readBody(req);
    const email = str(body.email);
    const user = email ? findUserByEmail(email) : null;
    // En local no hay envío de correo: se devuelve el token solo en modo dev.
    const devToken = user && DEV_MODE ? createResetToken(user.id) : null;
    sendJson(res, 200, {
      ok: true,
      message: 'Si el correo tiene cuenta, te llega un enlace para cambiar la contraseña.',
      ...(devToken ? { devToken } : {}),
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/auth/reset') {
    const body = await readBody(req);
    const token = str(body.token);
    const password = str(body.password);
    if (!token || !password) throw new HttpError(400, 'Necesito el token y la contraseña nueva.');
    const userId = consumeResetToken(token);
    if (!userId) throw new HttpError(400, 'El enlace venció. Pide uno nuevo.');
    setPassword(userId, password);
    sendJson(res, 200, { ok: true });
    return true;
  }

  return false;
}

async function handleApi(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
  const path = url.pathname;

  if (path === '/api/health') {
    sendJson(res, 200, { ok: true, priceDate: (await import('./catalog')).catalog.priceDate });
    return true;
  }

  if (await handleAuth(req, res, path)) return true;

  if (path === '/api/catalog' && req.method === 'GET') {
    sendJson(res, 200, { priceDate: (await import('./catalog')).catalog.priceDate, recipes: allRecipes() });
    return true;
  }

  if (path.startsWith('/api/recipes/') && req.method === 'GET') {
    const slug = decodeURIComponent(path.slice('/api/recipes/'.length));
    const recipe = recipeBySlug(slug);
    if (!recipe) throw new HttpError(404, 'Esa receta no existe.');
    sendJson(res, 200, { recipe });
    return true;
  }

  // De aquí en adelante todo necesita sesión.
  const user = currentUser(req);

  if (path === '/api/bootstrap' && req.method === 'GET') {
    const week = url.searchParams.get('week');
    sendJson(res, 200, bootstrap(user, week && /^\d{4}-\d{2}-\d{2}$/.test(week) ? week : undefined));
    return true;
  }

  if (path === '/api/week/switch' && req.method === 'POST') {
    const body = await readBody(req);
    const weekStart = str(body.weekStart);
    if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) throw new HttpError(400, 'Semana inválida.');
    ensureWeek(user.id, weekStart);
    sendJson(res, 200, { week: weekPayload(user.id, weekStart) });
    return true;
  }

  if (path === '/api/week' && (req.method === 'PATCH' || req.method === 'POST')) {
    const body = await readBody(req);
    const weekStart = str(body.weekStart) ?? todayWeekStart();
    const record = ensureWeek(user.id, weekStart);
    let plan: WeekPlan = { ...record.plan };
    let style: MenuStyle = record.style;

    if (body.undo === true) {
      const previous = record.history[record.history.length - 1];
      if (!previous) throw new HttpError(400, 'No hay nada que deshacer.');
      const next: WeekRecord = { ...record, plan: previous, history: record.history.slice(0, -1), updatedAt: new Date().toISOString() };
      saveWeek(user.id, next);
      sendJson(res, 200, { week: weekPayload(user.id, weekStart) });
      return true;
    }

    if (body.reset === true) {
      plan = seedPlan(weekStart, DEFAULT_BUDGET, pantryOf(user.id).map((item) => item.productId));
      const next = commitWeek(user.id, record, plan);
      sendJson(res, 200, { week: weekPayload(user.id, next.weekStart) });
      return true;
    }

    if (typeof body.budget === 'number') {
      plan = { ...plan, budget: Math.max(0, Math.round(body.budget)) };
    }

    if (typeof body.style === 'string') {
      style = body.style as MenuStyle;
    }

    if (Array.isArray(body.checked)) {
      plan = { ...plan, checked: strArray(body.checked) ?? [] };
    }

    const swap = body.swap as { dayIndex?: number; mealType?: string; slug?: string } | undefined;
    if (swap && typeof swap.dayIndex === 'number' && swap.mealType && swap.slug) {
      plan = swapMeal(plan, swap.dayIndex, swap.mealType as MealType, swap.slug);
    }

    if (body.markAll === true) {
      const list = buildMarketList(plan, recipesBySlug, productsById);
      const pendientes = list.items.filter((item) => !item.inFridge).map((item) => item.productId);
      const todos = pendientes.every((productId) => plan.checked.includes(productId));
      plan = { ...plan, checked: todos ? [] : pendientes };
    }

    if (body.generate === true) {
      plan = generateWeek({
        weekStart,
        budget: plan.budget,
        style,
        fridge: plan.fridge,
        seed: num(body.seed, Math.floor(Math.random() * 100000) + 1),
        recipes: [...recipesBySlug.values()],
        products: productsById,
      });
      plan = { ...plan, checked: [] };
    }

    const next: WeekRecord = { ...commitWeek(user.id, record, plan), style };
    saveWeek(user.id, next);
    sendJson(res, 200, { week: weekPayload(user.id, weekStart) });
    return true;
  }

  if (path === '/api/pantry' && req.method === 'POST') {
    const body = await readBody(req);
    const productId = str(body.productId);
    if (!productId || !productsById.has(productId)) throw new HttpError(400, 'Ese ingrediente no está en el catálogo.');
    const db = load();
    const items = (db.pantry[user.id] ??= []);
    if (!items.some((item) => item.productId === productId)) {
      items.push({
        productId,
        quantity: num(body.quantity, 1),
        unit: productsById.get(productId)!.unit,
        addedAt: new Date().toISOString(),
      });
      save();
    }
    sendJson(res, 200, { pantry: pantryViews(user.id), week: weekPayload(user.id, str(body.weekStart) ?? todayWeekStart()) });
    return true;
  }

  if (path.startsWith('/api/pantry/') && req.method === 'DELETE') {
    const productId = decodeURIComponent(path.slice('/api/pantry/'.length));
    const db = load();
    db.pantry[user.id] = (db.pantry[user.id] ?? []).filter((item) => item.productId !== productId);
    save();
    const weekStart = url.searchParams.get('week') ?? todayWeekStart();
    sendJson(res, 200, { pantry: pantryViews(user.id), week: weekPayload(user.id, weekStart) });
    return true;
  }

  if (path === '/api/week/ai-plan' && req.method === 'POST') {
    const status = aiStatus();
    if (!status.enabled) throw new HttpError(403, status.reason ?? 'La generación con IA está apagada.');
    const body = await readBody(req);
    const weekStart = str(body.weekStart) ?? todayWeekStart();
    const record = ensureWeek(user.id, weekStart);
    const budget = num(body.budget, record.plan.budget);
    const preferences = str(body.preferences) ?? undefined;
    const result = await draftWeekPlan(
      { weekStart, budget, preferences },
      [...recipesBySlug.values()],
      productsById,
    );
    const plan = { ...result.plan, fridge: pantryOf(user.id).map((item) => item.productId), checked: [] };
    const next = commitWeek(user.id, record, plan);
    sendJson(res, 200, { week: weekPayload(user.id, next.weekStart), notes: result.notes, usedModel: result.usedModel });
    return true;
  }

  if (path === '/api/recipes/draft' && req.method === 'POST') {
    const status = aiStatus();
    if (!status.enabled) throw new HttpError(403, status.reason ?? 'La generación con IA está apagada.');
    const body = await readBody(req);
    const hint = str(body.hint);
    if (!hint) throw new HttpError(400, 'Dime qué plato quieres que escriba.');
    const result = await draftRecipe(hint, productsById, new Set(recipesBySlug.keys()));
    sendJson(res, 200, result);
    return true;
  }

  if (path === '/api/weeks' && req.method === 'GET') {
    const db = load();
    const weeks = Object.keys(db.weeks[user.id] ?? {}).sort();
    sendJson(res, 200, { weeks, today: todayWeekStart(), next: nextWeekStart(todayWeekStart(), 1) });
    return true;
  }

  throw new HttpError(404, 'No encontré esa ruta.');
}

async function serveStatic(req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const requested = decodeURIComponent(url.pathname);
  const safePath = requested === '/' ? '/index.html' : requested;
  const target = join(DIST, safePath);
  if (!target.startsWith(DIST)) {
    res.writeHead(403).end('Prohibido');
    return;
  }
  try {
    const info = await stat(target);
    if (info.isFile()) {
      const file = await readFile(target);
      res.writeHead(200, {
        'content-type': MIME[extname(target).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': safePath === '/index.html' ? 'no-store' : 'public, max-age=3600',
      });
      res.end(file);
      return;
    }
  } catch {
    // sigue al index.html (rutas del SPA)
  }
  try {
    const index = await readFile(join(DIST, 'index.html'));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(index);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Falta el build del front. Corre: npm run build');
  }
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader('access-control-allow-origin', origin);
    res.setHeader('access-control-allow-credentials', 'true');
    res.setHeader('access-control-allow-headers', 'content-type');
    res.setHeader('access-control-allow-methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204).end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const handled = await handleApi(req, res, url);
      if (!handled) throw new HttpError(404, 'No encontré esa ruta.');
      return;
    }
    await serveStatic(req, res, url);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: 'request_failed', message: error.message });
      return;
    }
    const message = error instanceof Error ? error.message : 'Error inesperado';
    process.stderr.write(`[recetario] ${message}\n`);
    sendJson(res, 500, { error: 'server_error', message });
  }
});

server.listen(PORT, () => {
  process.stdout.write(`Recetario local en http://localhost:${PORT}\n`);
});
