/**
 * Cliente de la API de Recetario.
 *
 * El front no guarda datos ni calcula precios: pide y muestra. La sesión va en
 * una cookie httpOnly que pone el servidor.
 */
import type { BootstrapPayload, PantryItemView, PublicUser, WeekPayload } from '@recetario/domain/api';
import type { MealType, MenuStyle } from '@recetario/domain/types';

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      ...init,
    });
  } catch {
    throw new ApiError('No pude hablar con el servidor. Revisa que esté corriendo.', 0);
  }

  const text = await response.text();
  const body = text ? (JSON.parse(text) as unknown) : null;
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'message' in body
        ? String((body as { message: unknown }).message)
        : 'Algo salió mal. Intenta otra vez.';
    throw new ApiError(message, response.status);
  }
  return body as T;
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
}

function patch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
}

export interface WeekPatch {
  weekStart?: string;
  budget?: number;
  style?: MenuStyle;
  checked?: string[];
  swap?: { dayIndex: number; mealType: MealType; slug: string };
  generate?: boolean;
  seed?: number;
  reset?: boolean;
  undo?: boolean;
  markAll?: boolean;
}

export const api = {
  me: () => request<{ user: PublicUser | null }>('/api/auth/me'),
  signIn: (email: string, password: string) =>
    post<{ user: PublicUser }>('/api/auth/signin', { email, password }),
  signUp: (name: string, email: string, password: string) =>
    post<{ user: PublicUser }>('/api/auth/signup', { name, email, password }),
  demo: () => post<{ user: PublicUser }>('/api/auth/demo'),
  signOut: () => post<{ ok: boolean }>('/api/auth/signout'),
  recover: (email: string) =>
    post<{ ok: boolean; message: string; devToken?: string }>('/api/auth/recover', { email }),
  reset: (token: string, password: string) => post<{ ok: boolean }>('/api/auth/reset', { token, password }),

  bootstrap: (weekStart?: string) =>
    request<BootstrapPayload>(`/api/bootstrap${weekStart ? `?week=${weekStart}` : ''}`),
  patchWeek: (body: WeekPatch) => patch<{ week: WeekPayload }>('/api/week', body),
  switchWeek: (weekStart: string) => post<{ week: WeekPayload }>('/api/week/switch', { weekStart }),
  addPantry: (productId: string) =>
    post<{ pantry: PantryItemView[]; week: WeekPayload }>('/api/pantry', { productId }),
  removePantry: (productId: string) =>
    request<{ pantry: PantryItemView[]; week: WeekPayload }>(
      `/api/pantry/${encodeURIComponent(productId)}`,
      { method: 'DELETE' },
    ),
};
