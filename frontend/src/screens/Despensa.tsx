import { useMemo, useState } from 'react';

import { PANTRY_SUGGESTIONS, PRODUCTS, PRODUCTS_BY_ID, buildMarketList, formatQuantity } from '@recetario/domain';

import { useStore } from '../store';
import { Icon, Modal, Photo } from '../ui';

const FOTO: Record<string, string> = {
  arroz: '/fotos/ing-arroz.jpg',
  huevos: '/fotos/ing-huevos.jpg',
  cebolla: '/fotos/ing-cebolla.jpg',
  lentejas: '/fotos/ing-lentejas.jpg',
  tomate: '/fotos/ing-tomate.jpg',
  aceite: '/fotos/ing-aceite.jpg',
  leche: '/fotos/ing-leche.jpg',
};

export function Despensa() {
  const { plan, toggleFridge } = useStore();
  const list = useMemo(() => buildMarketList(plan), [plan]);
  const [agregando, setAgregando] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const enNevera = plan.fridge;
  const cantidades = new Map(list.items.map((item) => [item.productId, item]));

  const sugerencias = PRODUCTS.filter(
    (product) =>
      !enNevera.includes(product.id) &&
      (!busqueda.trim() || product.name.toLowerCase().includes(busqueda.trim().toLowerCase())),
  );

  return (
    <div className="page">
      <div className="section-head">
        <div className="market-head">
          <Icon name="caja" size={22} />
          <div>
            <h1 className="page-title">Mi despensa</h1>
            <p className="page-sub">Lo que tienes en casa</p>
          </div>
        </div>
        <button className="button ghost" onClick={() => setAgregando(true)} type="button">
          Agregar ingrediente <Icon name="mas" size={15} />
        </button>
      </div>

      <div className="pantry-layout">
        <div>
          {enNevera.length === 0 ? (
            <p className="page-sub">Todavía no has marcado nada. Agrega lo que ya tengas en la cocina.</p>
          ) : (
            <section className="pantry-grid">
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
                    {FOTO[id] ? (
                      <Photo src={FOTO[id]} alt={producto.name} />
                    ) : (
                      <span className="pantry-initial" aria-hidden="true">
                        {producto.name.slice(0, 1)}
                      </span>
                    )}
                    <span className="pantry-name">{producto.name}</span>
                    <span className="pantry-qty">
                      {enLista ? formatQuantity(enLista.quantity, enLista.unit) : `1 ${producto.unit}`}
                    </span>
                  </article>
                );
              })}
            </section>
          )}
        </div>

        <aside className="panel">
          <h2>¿Qué necesitas?</h2>
          <div className="needs-list">
            {PANTRY_SUGGESTIONS.filter((id) => !enNevera.includes(id)).map((id) => {
              const producto = PRODUCTS_BY_ID.get(id);
              if (!producto) return null;
              return (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={false}
                    onChange={() => toggleFridge(id)}
                    style={{ accentColor: '#6f7f4c' }}
                  />
                  {producto.name}
                </label>
              );
            })}
          </div>
          <p className="page-sub" style={{ marginTop: 14 }}>
            Marca lo que ya tengas y la lista del mercado lo descuenta: {list.fridgeCount} productos en casa.
          </p>
        </aside>
      </div>

      {agregando && (
        <Modal title="Agregar a mi despensa" onClose={() => setAgregando(false)}>
          <input
            className="field"
            style={{ width: '100%', marginBottom: 10 }}
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar producto"
            aria-label="Buscar producto"
          />
          <div className="needs-list" style={{ maxHeight: '46vh', overflowY: 'auto' }}>
            {sugerencias.slice(0, 40).map((product) => (
              <button
                key={product.id}
                className="item-row"
                onClick={() => {
                  toggleFridge(product.id);
                  setAgregando(false);
                  setBusqueda('');
                }}
                type="button"
              >
                <Icon name="mas" size={14} />
                <span className="item-name">{product.name}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
