import { useMemo } from 'react';

import { formatCOP, priceWeek } from '@recetario/domain';

import { useAuth } from '../auth/AuthContext';
import { shortDate } from '../dates';
import { useStore } from '../store';
import { Icon } from '../ui';

export function Perfil() {
  const { plan, reset } = useStore();
  const { user, signOut } = useAuth();
  const week = useMemo(() => priceWeek(plan), [plan]);

  return (
    <div className="page">
      <div>
        <h1 className="page-title">{user?.name ?? 'Mi cuenta'}</h1>
        <p className="page-sub">{user?.email ?? '—'}</p>
      </div>

      <div className="detail-cards">
        <section className="panel">
          <h2>Tu semana</h2>
          <ul className="ingredients">
            <li>Semana del {shortDate(plan.weekStart)}</li>
            <li>Presupuesto: {formatCOP(week.budget)}</li>
            <li>Costo del menú: {formatCOP(week.total)}</li>
            <li>{week.mealCount} comidas planeadas</li>
          </ul>
        </section>
        <section className="panel">
          <h2>Cuenta</h2>
          <p className="page-sub" style={{ marginTop: 0 }}>
            En esta versión la cuenta vive en este navegador. Cuando conectemos AWS, entras con el mismo correo
            y tu semana queda en la nube.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="button ghost" onClick={reset} type="button">
              Reiniciar semana
            </button>
            <button className="button primary" onClick={signOut} type="button">
              <Icon name="salir" size={15} />
              Cerrar sesión
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
