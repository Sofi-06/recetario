import { useMemo, useState } from 'react';

import {
  PANTRY_SUGGESTIONS,
  PRODUCTS,
  PRODUCTS_BY_ID,
  buildMarketList,
  formatQuantity,
} from '@recetario/domain';

import { useStore } from '../store';
import { Icon, Modal } from '../ui';

const FOTO: Record<string, number> = {
  arroz: 0,
  huevos: 1,
  cebolla: 2,
  lentejas: 3,
  tomate: 4,
  aceite: 5,
  leche: 6,
  queso: 7,
};

export function Despensa() {
  const { plan, toggleFridge } = useStore();
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const [agregando, setAgregando] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const enNevera = plan.fridge;
  const cantidades = new Map(list.items.map((item) => [item.productId, item]));
  const necesarios = PANTRY_SUGGESTIONS.filter((id) => !enNevera.includes(id)).slice(0, 3);

  const cerrarAgregar = () => {
    setAgregando(false);
    setBusqueda('');
  };

  const sugerencias = PRODUCTS.filter(
    (product) =>
      !enNevera.includes(product.id) &&
      (!busqueda.trim() || product.name.toLowerCase().includes(busqueda.trim().toLowerCase())),
  );

  return (
    <div className="page page-pantry">
      <header className="section-head pantry-heading">
        <div className="market-head">
          <Icon name="caja" size={44} />
          <div>
            <h1 className="page-title">Mi despensa</h1>
            <p className="page-sub">Lo que tienes en casa</p>
          </div>
        </div>
        <button className="button pantry-add" onClick={() => setAgregando(true)} type="button">
          Agregar ingrediente <Icon name="mas" size={23} />
        </button>
      </header>

      <div className="pantry-layout">
        <div>
          {enNevera.length === 0 ? (
            <p className="pantry-empty">Todavía no has marcado nada. Agrega lo que ya tengas en la cocina.</p>
          ) : (
            <section className="pantry-grid" aria-label="Ingredientes de tu despensa">
              {enNevera.map((id) => {
                const producto = PRODUCTS_BY_ID.get(id);
                if (!producto) return null;
                const enLista = cantidades.get(id);
                return (
                  <article key={id} className="pantry-card">
                    <button
                      className="pantry-remove"
                      onClick={() => toggleFridge(id)}
                      type="button"
                      aria-label={`Quitar ${producto.name}`}
                    >
                      <Icon name="cerrar" size={11} />
                    </button>
                    {FOTO[id] !== undefined ? (
                      <span className="pantry-photo" role="img" aria-label={producto.name}>
                        <span
                          className="pantry-photo-sprite"
                          style={{
                            backgroundPosition: `${((FOTO[id] % 4) * 100) / 3}% ${Math.floor(FOTO[id] / 4) * 100}%`,
                          }}
                        />
                      </span>
                    ) : (
                      <span className="pantry-initial" aria-hidden="true">
                        {producto.name.slice(0, 1)}
                      </span>
                    )}
                    <span className="pantry-name">{producto.name}</span>
                    <span className="pantry-qty">
                      {enLista
                        ? `${formatQuantity(enLista.quantity, enLista.unit)}${enLista.unit === 'u' ? ' und' : ''}`
                        : `1 ${producto.unit === 'u' ? 'und' : producto.unit}`}
                    </span>
                  </article>
                );
              })}
            </section>
          )}
        </div>

        <aside className="pantry-needs">
          <h2>¿Qué necesitas?</h2>
          <div className="needs-list">
            {necesarios.map((id) => {
              const producto = PRODUCTS_BY_ID.get(id);
              if (!producto) return null;
              return (
                <label key={id}>
                  <input type="checkbox" checked={false} onChange={() => toggleFridge(id)} />
                  {producto.name}
                </label>
              );
            })}
          </div>
          {necesarios.length === 0 && <p className="pantry-needs-empty">Ya tienes los básicos en casa.</p>}
          <img className="pantry-leaves" src="/arte/summary-leaves.svg" alt="" />
        </aside>
      </div>

      {agregando && (
        <Modal title="Agregar a mi despensa" onClose={cerrarAgregar}>
          <input
            className="pantry-search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar producto"
            aria-label="Buscar producto"
            autoFocus
          />
          <div className="needs-list" style={{ maxHeight: '46vh', overflowY: 'auto' }}>
            {sugerencias.slice(0, 40).map((product) => (
              <button
                key={product.id}
                className="item-row"
                onClick={() => {
                  toggleFridge(product.id);
                  cerrarAgregar();
                }}
                type="button"
              >
                <Icon name="mas" size={14} />
                <span className="item-name">{product.name}</span>
              </button>
            ))}
            {sugerencias.length === 0 && (
              <p className="page-sub">No encontramos ingredientes con ese nombre.</p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
