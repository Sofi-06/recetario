import { useMemo } from 'react';

import { formatCOP, priceWeek } from '@recetario/domain';

import { initials, useAuth } from '../auth/AuthContext';
import { shortDate } from '../dates';
import { useStore } from '../store';
import { Icon } from '../ui';
import './Perfil.css';

export function Perfil() {
  const { plan, reset } = useStore();
  const { user, signOut } = useAuth();
  const week = useMemo(() => priceWeek(plan), [plan]);
  const name = user?.name ?? 'Mi cuenta';
  const overBudget = week.remaining < 0;

  return (
    <div className="page page-profile">
      <header className="profile-heading">
        <h1 className="page-title">Mi perfil</h1>
        <p className="page-sub">Tu cuenta y tu semana, en un solo lugar.</p>
      </header>

      <section className="profile-identity" aria-label="Datos de tu perfil">
        <span className="profile-avatar" aria-hidden="true">
          {initials(name).slice(0, 1)}
        </span>
        <div className="profile-identity-text">
          <span className="profile-eyebrow">Tu espacio en MenU</span>
          <h2>{name}</h2>
          <p>
            <Icon name="correo" size={16} />
            {user?.email ?? '—'}
          </p>
        </div>
        <img className="profile-leaves" src="/arte/summary-leaves.svg" alt="" />
      </section>

      <div className="profile-grid">
        <section className={`profile-card profile-week${overBudget ? ' over-budget' : ''}`}>
          <header className="profile-card-heading">
            <h2>
              <Icon name="calendario" size={21} />
              Tu semana
            </h2>
            <span className="profile-date">Semana del {shortDate(plan.weekStart)}</span>
          </header>
          <dl className="profile-stats">
            <div>
              <dt>
                <Icon name="billetera" size={20} />
                Presupuesto
              </dt>
              <dd>{formatCOP(week.budget)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="carrito" size={20} />
                Costo del menú
              </dt>
              <dd>{formatCOP(week.total)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="cubiertos" size={20} />
                Comidas
              </dt>
              <dd>
                {week.mealCount}
                <span>planeadas</span>
              </dd>
            </div>
          </dl>
          <div className="profile-budget">
            <div className="profile-budget-label">
              <span>{overBudget ? 'Sobre el presupuesto' : 'Te quedan esta semana'}</span>
              <strong>{formatCOP(Math.abs(week.remaining))}</strong>
            </div>
            <progress
              className="profile-progress"
              value={week.percent}
              max={100}
              aria-label="Presupuesto utilizado"
            />
            <div className="profile-week-foot">
              <span>{week.percent}% del presupuesto utilizado</span>
              <a href="#menu">
                Ver mi menú
                <Icon name="adelante" size={16} />
              </a>
            </div>
          </div>
        </section>

        <section className="profile-card profile-account">
          <header className="profile-card-heading">
            <h2>
              <Icon name="candado" size={21} />
              Tu cuenta
            </h2>
          </header>
          <p className="profile-account-copy">
            Tu semana queda guardada en este navegador para que puedas retomarla cuando vuelvas.
          </p>
          <div className="profile-account-actions">
            <div className="profile-reset">
              <span>¿Quieres empezar de nuevo?</span>
              <p>Restaura el menú y el presupuesto de esta semana.</p>
              <button className="button ghost" onClick={reset} type="button">
                Reiniciar semana
              </button>
            </div>
            <button className="button primary" onClick={signOut} type="button">
              <Icon name="salir" size={18} />
              Cerrar sesión
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
