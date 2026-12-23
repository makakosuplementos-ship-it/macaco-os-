import { useState, useEffect } from 'react';
import { MACACO, MARCA, clp } from '../theme.js';
import { Card, SectionTitle } from './ui.jsx';
import { agruparVentas, resumenVentasHoy } from '../store/selectors.js';

const TZ = 'America/Santiago';
const VISIBLES = 3;

const hora = (f) => new Date(f).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
const dia  = (f) => new Date(f).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', timeZone: TZ });

// Si la app queda abierta de un día para otro, "hoy" cambia solo.
function useAhora() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const tic = () => setAhora(new Date());
    const t = setInterval(tic, 60_000);
    document.addEventListener('visibilitychange', tic);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tic); };
  }, []);
  return ahora;
}

function ListaVentas({ ventas, cuando, onCancelar }) {
  const [confirmId, setConfirmId] = useState(null);
  const boton = {
    padding: '5px 10px', borderRadius: 7, flexShrink: 0,
    background: 'transparent', border: `1px solid ${MACACO.border}`,
    color: MACACO.textMuted, fontSize: 11, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
  };
  return ventas.map((v, i) => (
    <div key={v.id} style={{
      display: 'flex', alignItems: 'center', padding: '11px 14px', gap: 10,
      borderTop: i === 0 ? 'none' : `1px solid ${MACACO.border}`,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {v.producto}
        </div>
        <div style={{ fontSize: 11, color: MACACO.textDim, marginTop: 1 }}>
          {cuando(v.fecha)} · {v.esPack ? 'Pack' : `×${v.cantidad}`}{v.cliente ? ` · ${v.cliente}` : ''}
        </div>
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 700, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
        {clp(v.total)}
      </div>
      {confirmId === v.id ? (
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button onClick={() => { onCancelar(v.id); setConfirmId(null); }}
            style={{ ...boton, background: MARCA.rojo, borderColor: MARCA.rojo, color: '#fff' }}>Sí</button>
          <button onClick={() => setConfirmId(null)} style={boton}>No</button>
        </div>
      ) : (
        <button onClick={() => setConfirmId(v.id)} style={boton}>Anular</button>
      )}
    </div>
  ));
}

// Lo vendido hoy: total, cuántas ventas y cuáles, para saber si ya se registró una.
export function VentasHoy({ ventas, onCancelar }) {
  const ahora = useAhora();
  const [todas, setTodas] = useState(false);
  const { total, cantidad, lista } = resumenVentasHoy(ventas, ahora);
  const visibles = todas ? lista : lista.slice(0, VISIBLES);

  return (
    <Card padding={0} style={{ margin: '6px 0 18px', background: MARCA.negro, fontFamily: MARCA.fuente }}>
      <div style={{ padding: '14px 14px 12px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: MACACO.textDim }}>Vendido hoy</div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 2 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: MARCA.amarillo, fontVariantNumeric: 'tabular-nums' }}>{clp(total)}</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            {cantidad === 0 ? 'Sin ventas aún' : `${cantidad} ${cantidad === 1 ? 'venta' : 'ventas'}`}
          </div>
        </div>
      </div>
      {cantidad > 0 && (
        <div style={{ borderTop: `1px solid ${MACACO.border}` }}>
          <ListaVentas ventas={visibles} cuando={hora} onCancelar={onCancelar} />
        </div>
      )}
      {cantidad > VISIBLES && (
        <button onClick={() => setTodas(t => !t)} style={{
          width: '100%', padding: '12px', background: 'transparent', border: 'none',
          borderTop: `1px solid ${MACACO.border}`, color: MARCA.amarillo,
          fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
        }}>{todas ? 'Ver menos' : `Ver las ${cantidad} ventas de hoy`}</button>
      )}
    </Card>
  );
}

// Las últimas ventas de días anteriores (las de hoy ya están arriba).
export function VentasAnteriores({ ventas, onCancelar }) {
  const ahora = useAhora();
  const lista = agruparVentas(resumenVentasHoy(ventas, ahora).anteriores).slice(0, 5);
  if (lista.length === 0) return null;
  return (
    <>
      <div style={{ height: 1, background: MACACO.borderSoft, margin: '20px 0 16px' }} />
      <SectionTitle>Días anteriores</SectionTitle>
      <Card padding={0} style={{ marginBottom: 8 }}>
        <ListaVentas ventas={lista} cuando={dia} onCancelar={onCancelar} />
      </Card>
      <div style={{ fontSize: 11, color: MACACO.textMuted, textAlign: 'center', marginBottom: 8 }}>
        Anular devuelve el stock y ajusta la caja
      </div>
    </>
  );
}
