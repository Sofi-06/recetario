import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  MEAL_LABEL,
  RECIPES,
  RECIPES_BY_SLUG,
  candidatesFor,
  formatCOP,
  recipeCost,
  priceWeek,
} from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { AuthProvider, initials, useAuth } from './auth/AuthContext';
import { shareText } from './components';
import { WEEKDAYS, dayNumber, weekdayIndex } from './dates';
import { Despensa } from './screens/Despensa';
import { Inicio } from './screens/Inicio';
import { Lista } from './screens/Lista';
import { Login } from './screens/Login';
import { MenuSemanal } from './screens/MenuSemanal';
import { Perfil } from './screens/Perfil';
import { Receta } from './screens/Receta';
import { Recetas } from './screens/Recetas';
import { StoreProvider, useStore } from './store';
import { Brand, Icon, Modal } from './ui';
import type { IconName } from './ui';

type Tab = 'inicio' | 'menu' | 'recetas' | 'lista' | 'despensa' | 'perfil';
type Route = { name: Tab } | { name: 'receta'; slug: string };

const NAV: Array<{ id: Tab; label: string; icon: IconName }> = [
  { id: 'inicio', label: 'Inicio', icon: 'inicio' },
  { id: 'menu', label: 'Mi menú', icon: 'calendario' },
  { id: 'recetas', label: 'Recetas', icon: 'gorro' },
  { id: 'lista', label: 'Lista del mercado', icon: 'carrito' },
  { id: 'despensa', label: 'Mi despensa', icon: 'caja' },
];

const TAB_LABEL: Record<Tab | 'receta', string> = {
  inicio: 'Dashboard',
  menu: 'Menú Semanal',
  recetas: 'Recetas',
  receta: 'Receta',
  lista: 'Lista del Mercado',
  despensa: 'Mi Despensa',
  perfil: 'Mi cuenta',
};

function parseHash(): Route {
  const raw = window.location.hash.replace('#', '');
  if (raw.startsWith('receta/')) return { name: 'receta', slug: raw.slice('receta/'.length) };
  const tabs: Tab[] = ['inicio', 'menu', 'recetas', 'lista', 'despensa', 'perfil'];
  return { name: tabs.includes(raw as Tab) ? (raw as Tab) : 'inicio' };
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}

function Gate() {
  const { user, ready } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(timer);
  }, [aviso]);

  if (!ready) {
    return (
      <div className="boot">
        <span className="brand-mark">
          <Icon name="hoja" size={18} />
        </span>
        Cargando tu recetario…
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Login onProviderNotice={setAviso} />
        {aviso && <div className="toast">{aviso}</div>}
      </>
    );
  }

  return (
    <StoreProvider key={user.id} userId={user.id}>
      <Shell aviso={aviso} setAviso={setAviso} />
    </StoreProvider>
  );
}

function Shell({ aviso, setAviso }: { aviso: string | null; setAviso: (valor: string | null) => void }) {
  const { plan, swap, markAllBought } = useStore();
  const { user } = useAuth();
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [editarDia, setEditarDia] = useState<number | null>(null);
  const [cambiar, setCambiar] = useState<{ dayIndex: number; mealType: MealType } | null>(null);
  const [agregar, setAgregar] = useState<string | null>(null);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((name: Tab) => {
    window.location.hash = name;
    setRoute({ name });
    window.scrollTo({ top: 0 });
  }, []);

  const abrirReceta = useCallback((slug: string) => {
    window.location.hash = `receta/${slug}`;
    setRoute({ name: 'receta', slug });
    window.scrollTo({ top: 0 });
  }, []);

  const compartir = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText(plan));
      setAviso('Lista copiada. Ya la puedes pegar en WhatsApp.');
    } catch {
      setAviso('Este navegador no dejó copiar la lista.');
    }
  }, [plan, setAviso]);

  const receta = route.name === 'receta' ? RECIPES_BY_SLUG.get(route.slug) : undefined;
  const tabActiva: Tab = route.name === 'receta' ? 'recetas' : route.name;
  const nombre = user?.name ?? 'Sofi';

  const etiqueta = TAB_LABEL[route.name === 'receta' ? 'receta' : route.name];

  return (
    <div className="frame">
      <header className="banner">
        <img className="banner-rama" src="/arte/rama.png" alt="" />
        <div className="banner-brand">
          <span className="banner-word">Recetario</span>
          <span className="banner-rule" />
          <span className="banner-tag">Planifica. Cocina. Disfruta.</span>
        </div>
        <div className="banner-hero">
          <h2>Come rico, gasta mejor.</h2>
          <p>Tu menú semanal, lista del mercado y recetas en un solo lugar.</p>
        </div>
        <img className="banner-iglesia" src="/arte/iglesia.png" alt="" />
      </header>

      <div className="app-card">
        <span className="section-tab">{etiqueta}</span>
      <div className="app">
      <aside className="sidebar">
        <Brand small />
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`nav-item${tabActiva === item.id ? ' on' : ''}`}
              onClick={() => go(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={17} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <img className="sidebar-flor" src="/arte/flor.png" alt="" />
          <span className="sidebar-place sidebar-lema">Planifica. Cocina. Disfruta.</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="lugar-pill">
            <Icon name="ubicacion" size={13} />
            Tunja, Boyacá
          </span>
          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={() => setAviso('No tienes avisos nuevos.')}
              type="button"
              aria-label="Avisos"
            >
              <Icon name="campana" size={16} />
            </button>
            <button className="avatar" onClick={() => go('perfil')} type="button" aria-label="Tu cuenta">
              {initials(nombre)}
            </button>
            <Icon name="abajo" size={13} />
          </div>
        </header>

        {route.name === 'inicio' && (
          <Inicio nombre={nombre} onGoMenu={() => go('menu')} onGo={(tab) => go(tab)} />
        )}
        {route.name === 'menu' && (
          <MenuSemanal onOpenRecipe={abrirReceta} onEditDay={(dayIndex) => setEditarDia(dayIndex)} />
        )}
        {route.name === 'recetas' && <Recetas onOpenRecipe={abrirReceta} />}
        {route.name === 'receta' && receta && (
          <Receta receta={receta} onBack={() => go('menu')} onAddToMenu={() => setAgregar(receta.slug)} />
        )}
        {route.name === 'lista' && <Lista onShare={compartir} onMarkAll={markAllBought} />}
        {route.name === 'despensa' && <Despensa />}
        {route.name === 'perfil' && <Perfil />}
      </div>

      {editarDia !== null && (
        <Modal title={`Editar ${WEEKDAYS[weekdayIndex(plan.days[editarDia].date)]}`} onClose={() => setEditarDia(null)}>
          <div className="needs-list">
            {(['desayuno', 'almuerzo', 'cena'] as MealType[]).map((mealType) => (
              <button
                key={mealType}
                className="item-row"
                type="button"
                onClick={() => {
                  setCambiar({ dayIndex: editarDia, mealType });
                  setEditarDia(null);
                }}
              >
                <Icon name="lapiz" size={14} />
                <span className="item-name">Cambiar {MEAL_LABEL[mealType].toLowerCase()}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {cambiar && (
        <SwapDialog
          plan={plan}
          target={cambiar}
          onClose={() => setCambiar(null)}
          onPick={(slug) => {
            swap(cambiar.dayIndex, cambiar.mealType, slug);
            setCambiar(null);
            setAviso('Plato cambiado. La lista se actualizó.');
          }}
        />
      )}

      {agregar && (
        <AddToMenuDialog
          slug={agregar}
          onClose={() => setAgregar(null)}
          onPick={(dayIndex, mealType) => {
            swap(dayIndex, mealType, agregar);
            setAgregar(null);
            setAviso('Plato agregado al menú de la semana.');
          }}
        />
      )}

      {aviso && <div className="toast">{aviso}</div>}
      </div>
      </div>
    </div>
  );
}

function SwapDialog({
  plan,
  target,
  onClose,
  onPick,
}: {
  plan: ReturnType<typeof useStore>['plan'];
  target: { dayIndex: number; mealType: MealType };
  onClose: () => void;
  onPick: (slug: string) => void;
}) {
  const dia = plan.days[target.dayIndex];
  const actual = dia.meals.find((meal) => meal.mealType === target.mealType);
  const recetaActual = actual ? RECIPES_BY_SLUG.get(actual.slug) : undefined;
  const costoActual = recetaActual ? recipeCost(recetaActual) : 0;
  const opciones = useMemo(
    () => candidatesFor(target.mealType, dia).sort((a, b) => recipeCost(a) - recipeCost(b)),
    [target.mealType, dia],
  );

  return (
    <Modal title={`Cambiar ${MEAL_LABEL[target.mealType].toLowerCase()}`} onClose={onClose}>
      <p className="page-sub" style={{ marginTop: 0, marginBottom: 10 }}>
        Día {dayNumber(dia.date)} · ahora: {recetaActual?.name ?? '—'} ({formatCOP(costoActual)})
      </p>
      <div className="needs-list">
        {opciones.map((recipe) => {
          const costo = recipeCost(recipe);
          const delta = costo - costoActual;
          return (
            <button key={recipe.slug} className="item-row" onClick={() => onPick(recipe.slug)} type="button">
              <span className="item-name">{recipe.name}</span>
              <span className="item-price">
                {formatCOP(costo)}{' '}
                <em style={{ fontStyle: 'normal', color: delta > 0 ? '#a0503a' : '#5f7a45', fontSize: 11 }}>
                  {delta === 0 ? 'igual' : `${delta > 0 ? '+' : '−'}${formatCOP(Math.abs(delta))}`}
                </em>
              </span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function AddToMenuDialog({
  slug,
  onClose,
  onPick,
}: {
  slug: string;
  onClose: () => void;
  onPick: (dayIndex: number, mealType: MealType) => void;
}) {
  const { plan } = useStore();
  const receta = RECIPES_BY_SLUG.get(slug);
  const tipos = (receta?.mealTypes ?? ['almuerzo']) as MealType[];

  return (
    <Modal title="Agregar al menú" onClose={onClose} wide>
      <p className="page-sub" style={{ marginTop: 0, marginBottom: 12 }}>
        Elige en qué día va {receta?.name ?? 'este plato'}. Reemplaza la comida que estaba en ese espacio.
      </p>
      <div className="slot-grid">
        <span />
        {(['desayuno', 'almuerzo', 'cena'] as MealType[]).map((mealType) => (
          <span key={mealType} className="slot-day">
            {MEAL_LABEL[mealType]}
          </span>
        ))}
        {plan.days.map((day, dayIndex) => (
          <FragmentRow
            key={day.date}
            label={`${WEEKDAYS[weekdayIndex(day.date)]} ${dayNumber(day.date)}`}
            dayIndex={dayIndex}
            day={day}
            tipos={tipos}
            onPick={onPick}
          />
        ))}
      </div>
    </Modal>
  );
}

function FragmentRow({
  label,
  dayIndex,
  day,
  tipos,
  onPick,
}: {
  label: string;
  dayIndex: number;
  day: { meals: Array<{ mealType: MealType; slug: string }> };
  tipos: MealType[];
  onPick: (dayIndex: number, mealType: MealType) => void;
}) {
  return (
    <>
      <span className="slot-day">{label}</span>
      {(['desayuno', 'almuerzo', 'cena'] as MealType[]).map((mealType) => {
        const actual = day.meals.find((meal) => meal.mealType === mealType);
        const nombreActual = actual ? RECIPES_BY_SLUG.get(actual.slug)?.name : undefined;
        const habilitado = tipos.includes(mealType);
        return (
          <button
            key={mealType}
            className="slot-button"
            type="button"
            disabled={!habilitado}
            style={habilitado ? undefined : { opacity: 0.45, cursor: 'not-allowed' }}
            onClick={() => habilitado && onPick(dayIndex, mealType)}
          >
            {nombreActual ?? '—'}
          </button>
        );
      })}
    </>
  );
}

function Botanica() {
  return (
    <svg className="botanica" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path d="M60 112V52" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M60 78c-10 0-16-5-17-14 9-1 17 4 17 14Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 92c10 0 16-5 17-14-9-1-17 4-17 14Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 64c-9-1-14-6-14-14 8 0 14 5 14 14Z" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="60" cy="34" r="10" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 24v-6M50 34h-6M70 34h6M60 44v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M53 27c4 2 10 2 14 0" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
