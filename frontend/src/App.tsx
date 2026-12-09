import { useCallback, useEffect, useMemo, useState } from 'react';

import { formatCOP, priceWeek } from '@recetario/domain';
import type { MealType } from '@recetario/domain';

import { AuthProvider, initials, useAuth } from './auth/AuthContext';
import {
  FridgeDrawer,
  RecipeModal,
  ShoppingMode,
  SwapDialog,
  shareText,
} from './components';
import { longDate, shortDate } from './dates';
import { LoginPage } from './LoginPage';
import { ListaPage, MenuPage, PresupuestoPage, RecetasPage, TodayView } from './pages';
import { StoreProvider, useStore } from './store';
import { Icon } from './ui';

type Tab = 'menu' | 'lista' | 'presupuesto' | 'recetas' | 'perfil';

const NAV: Array<{ id: Tab; label: string; icon: 'calendario' | 'canasta' | 'billetera' | 'guardado' | 'perfil' }> = [
  { id: 'menu', label: 'Menú de la semana', icon: 'calendario' },
  { id: 'lista', label: 'Lista del mercado', icon: 'canasta' },
  { id: 'presupuesto', label: 'Presupuesto', icon: 'billetera' },
  { id: 'recetas', label: 'Recetas guardadas', icon: 'guardado' },
  { id: 'perfil', label: 'Perfil', icon: 'perfil' },
];

function panelParam(): string | null {
  return new URLSearchParams(window.location.search).get('panel');
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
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
  if (!ready) {
    return (
      <div className="boot">
        <span className="brand-mark">
          <Icon name="hoja" size={17} />
        </span>
        <span>Cargando tu recetario…</span>
      </div>
    );
  }
  if (!user) return <LoginPage />;
  return (
    <StoreProvider key={user.id} userId={user.id}>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const { plan, swap, toggleChecked, toggleFridge } = useStore();
  const { user, signOut } = useAuth();
  const isMobile = useMediaQuery('(max-width: 900px)');
  const [tab, setTab] = useState<Tab>(() => {
    const fromHash = window.location.hash.replace('#', '');
    return (['menu', 'lista', 'presupuesto', 'recetas', 'perfil'] as Tab[]).includes(fromHash as Tab)
      ? (fromHash as Tab)
      : 'menu';
  });
  const [target, setTarget] = useState<{ dayIndex: number; mealType: MealType } | null>(null);
  const [recipe, setRecipe] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#receta\/([\w-]+)$/);
    return match ? match[1] : null;
  });
  const [shopping, setShopping] = useState(() => panelParam() === 'mercado');
  const [fridge, setFridge] = useState(() => panelParam() === 'nevera');
  const [toast, setToast] = useState<string | null>(null);
  const week = useMemo(() => priceWeek(plan), [plan]);

  const share = useCallback(async () => {
    const text = shareText(plan);
    try {
      await navigator.clipboard.writeText(text);
      setToast('Lista copiada. Ya la puedes pegar en WhatsApp.');
    } catch {
      setToast('Este navegador no dejó copiar la lista.');
    }
  }, [plan]);

  useEffect(() => {
    if (recipe) return;
    if (window.location.hash !== `#${tab}`) window.location.hash = tab;
  }, [tab, recipe]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const openSwap = (dayIndex: number, mealType: MealType) => setTarget({ dayIndex, mealType });
  const openRecipe = (slug: string) => {
    setRecipe(slug);
    window.location.hash = `receta/${slug}`;
  };
  const closeRecipe = () => {
    setRecipe(null);
    window.location.hash = tab;
  };

  const dialogs = (
    <>
      {target && (
        <SwapDialog
          plan={plan}
          target={target}
          onClose={() => setTarget(null)}
          onPick={(slug) => {
            swap(target.dayIndex, target.mealType, slug);
            setTarget(null);
            setToast('Plato cambiado. La lista se actualizó.');
          }}
        />
      )}
      {recipe && (
        <RecipeModal
          slug={recipe}
          onClose={closeRecipe}
          onChange={() => {
            const dayIndex = plan.days.findIndex((day) => day.meals.some((meal) => meal.slug === recipe));
            if (dayIndex >= 0) {
              const mealType = plan.days[dayIndex].meals.find((meal) => meal.slug === recipe)?.mealType;
              closeRecipe();
              if (mealType) openSwap(dayIndex, mealType);
            }
          }}
        />
      )}
      {shopping && (
        <ShoppingMode plan={plan} onToggleChecked={toggleChecked} onClose={() => setShopping(false)} />
      )}
      {fridge && <FridgeDrawer plan={plan} onToggleFridge={toggleFridge} onClose={() => setFridge(false)} />}
    </>
  );

  if (isMobile) {
    return (
      <div className="mobile-shell">
        {tab === 'menu' && (
          <TodayView onShare={share} onGoToTab={(next) => setTab(next)} onOpenRecipe={openRecipe} />
        )}
        {tab === 'lista' && (
          <div className="mobile-page">
            <ListaPage onShare={share} onOpenShopping={() => setShopping(true)} onOpenFridge={() => setFridge(true)} />
          </div>
        )}
        {tab === 'presupuesto' && (
          <div className="mobile-page">
            <PresupuestoPage />
          </div>
        )}
        {tab === 'perfil' && (
          <div className="mobile-page">
            <PerfilPage week={week} />
          </div>
        )}
        <nav className="tabbar">
          {[
            { id: 'menu' as Tab, label: 'Menú', icon: 'calendario' as const },
            { id: 'lista' as Tab, label: 'Lista', icon: 'canasta' as const },
            { id: 'presupuesto' as Tab, label: 'Presupuesto', icon: 'billetera' as const },
            { id: 'perfil' as Tab, label: 'Perfil', icon: 'perfil' as const },
          ].map((item) => (
            <button
              key={item.id}
              className={`tab${tab === item.id ? ' on' : ''}`}
              onClick={() => setTab(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={20} />
              {item.label}
            </button>
          ))}
        </nav>
        {dialogs}
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="hoja" size={17} />
          </span>
          <span className="brand-name">Recetario</span>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`nav-item${tab === item.id ? ' on' : ''}`}
              onClick={() => setTab(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={17} />
              {item.label}
            </button>
          ))}
        </nav>
        <button className="sidebar-foot" onClick={() => setTab('perfil')} type="button">
          <span className="avatar">{initials(user?.name ?? 'Sofi')}</span>
          <span className="who">
            <strong>{user?.name ?? 'Sofi Torres'}</strong>
            <span>{user?.email ?? 'plan gratis'}</span>
          </span>
        </button>
        <button className="sidebar-out" onClick={signOut} type="button">
          Cerrar sesión
        </button>
      </aside>

      <main>
        {tab === 'menu' && (
          <MenuPage
            onSwap={openSwap}
            onShare={share}
            onOpenRecipe={openRecipe}
            onOpenShopping={() => setShopping(true)}
            onOpenFridge={() => setFridge(true)}
          />
        )}
        {tab === 'lista' && (
          <ListaPage onShare={share} onOpenShopping={() => setShopping(true)} onOpenFridge={() => setFridge(true)} />
        )}
        {tab === 'presupuesto' && <PresupuestoPage />}
        {tab === 'recetas' && <RecetasPage onOpenRecipe={openRecipe} />}
        {tab === 'perfil' && <PerfilPage week={week} />}
      </main>

      {dialogs}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function PerfilPage({ week }: { week: ReturnType<typeof priceWeek> }) {
  const { plan, reset } = useStore();
  const { user, signOut } = useAuth();
  const created = user?.createdAt ? new Date(user.createdAt) : null;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Perfil</span>
          <h1 className="page-title">{user?.name ?? 'Sofi Torres'}</h1>
          <p className="page-sub">{user?.email ?? 'plan gratis'} · 1 persona en la casa</p>
        </div>
      </header>
      <div className="content-grid">
        <div className="col-main">
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Tu semana</h2>
            </div>
            <ul className="profile-list">
              <li>
                <span>Semana en curso</span>
                <strong>
                  {shortDate(plan.weekStart)} · {longDate(plan.weekStart)}
                </strong>
              </li>
              <li>
                <span>Presupuesto</span>
                <strong>{formatCOP(week.budget)}</strong>
              </li>
              <li>
                <span>Costo del menú</span>
                <strong>{formatCOP(week.total)}</strong>
              </li>
              <li>
                <span>Comidas planeadas</span>
                <strong>{week.mealCount}</strong>
              </li>
            </ul>
          </section>
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Tu cuenta</h2>
            </div>
            <ul className="profile-list">
              <li>
                <span>Nombre</span>
                <strong>{user?.name ?? '—'}</strong>
              </li>
              <li>
                <span>Correo</span>
                <strong>{user?.email ?? '—'}</strong>
              </li>
              <li>
                <span>Cuenta creada</span>
                <strong>{created ? shortDate(created.toISOString().slice(0, 10)) : '—'}</strong>
              </li>
            </ul>
            <button className="button ghost block" onClick={signOut} type="button">
              Cerrar sesión
            </button>
          </section>
        </div>
        <aside className="col-side">
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">Empezar de nuevo</h2>
            </div>
            <p className="muted-text">
              Vuelve a la semana de ejemplo y al presupuesto de $140.000. Se borra lo que hayas cambiado en
              esta semana; las demás semanas quedan guardadas.
            </p>
            <button className="button ghost block" onClick={reset} type="button">
              Reiniciar semana
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
