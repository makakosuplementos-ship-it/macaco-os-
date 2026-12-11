// Portada 80/20: la misión en una línea y 4 cajas grandes con lo que mueve la
// meta (ventas, ticket, caja, tienda Shopify). Tocar una caja abre su detalle.
// Cálculos en domain/tablero.js. Lo demás de la app queda a un toque abajo.
import { useMemo, useState } from 'react';
import { MACACO, clp, clpCompact } from '../theme.js';
import { useApp } from '../store.jsx';
import { Icon } from '../components/ui.jsx';
import { tablero } from '../domain/tablero.js';
import { Identidad, leerIdentidad } from '../components/Identidad.jsx';

const etiqueta = { fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' };
const num = { fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em' };

export default function PortadaScreen({ go }) {
  const { ventas, caja, config, sync, estrategia, proyectos, guardarEstrategia } = useApp();
  const t = useMemo(() => tablero({ ventas, caja, config, proyectos: proyectos || [] }), [ventas, caja, config, proyectos]);
  const [abierta, setAbierta] = useState(null);
  const [identidad, setIdentidad] = useState(false);
  const mision = leerIdentidad(estrategia || {}).mision;
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const mesNombre = new Date().toLocaleDateString('es-CL', { month: 'long' });

  const p = t.proyecto;
  const cajas = [
    { id: 'ventas', titulo: `Ventas de ${mesNombre}`, color: MACACO.primary, pct: t.ventas.pct,
      cifra: clpCompact(t.ventas.vendido), sub: `de ${clpCompact(t.ventas.meta)}` },
    { id: 'ticket', titulo: 'Ticket promedio', color: MACACO.cyan,
      pct: t.ticket.actual ? Math.round((t.ticket.actual / t.ticket.objetivo) * 100) : 0,
      cifra: t.ticket.actual ? clpCompact(t.ticket.actual) : '—', sub: `objetivo ${clpCompact(t.ticket.objetivo)}` },
    { id: 'caja', titulo: 'Caja', color: t.caja.bajo ? MACACO.danger : MACACO.verde,
      pct: t.caja.colchon ? Math.round((t.caja.saldo / t.caja.colchon) * 100) : 100,
      cifra: clpCompact(t.caja.saldo), sub: t.caja.bajo ? 'bajo el colchón' : `colchón ${clpCompact(t.caja.colchon)}` },
    { id: 'tienda', titulo: p ? p.proyecto.nombre.replace(/^Lanzamiento (\w)/, (_, l) => l.toUpperCase()) : 'Proyectos', color: MACACO.lavanda,
      pct: p ? p.avance : 0,
      cifra: p ? (p.dias === null ? '—' : p.dias < 0 ? `${-p.dias}d tarde` : `${p.dias} días`) : '0',
      sub: p ? `${p.avance}% listo` : 'sin proyectos' },
  ];

  return (
    <div style={{ minHeight: '100%', background: '#000', color: MACACO.text, padding: '10px 20px 220px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon.monkey size={22} />
          <span style={{ ...etiqueta, letterSpacing: '0.2em', fontSize: 12.5 }}>Makako</span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 300, color: MACACO.textDim, textAlign: 'right' }}>
          <span style={{ textTransform: 'capitalize', display: 'block' }}>{fecha}</span>
          {sync.pendientes > 0 && <span style={{ color: MACACO.ambar }}>{sync.pendientes} por enviar</span>}
        </span>
      </div>

      {/* Misión en una línea; tocar abre visión, principios y edición */}
      {identidad
        ? <div><Identidad estrategia={estrategia || {}} guardar={guardarEstrategia} />
            <button onClick={() => setIdentidad(false)} style={linkSuave}>Cerrar</button></div>
        : <button onClick={() => setIdentidad(true)} style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: MACACO.textDim, fontSize: 13.5, fontWeight: 300, lineHeight: 1.45 }}>
            {mision} <span style={{ color: MACACO.textMuted }}>›</span>
          </button>}

      {/* La meta en grande */}
      <div style={{ marginTop: 26 }}>
        <div style={{ ...etiqueta, color: MACACO.primary }}>Meta del mes</div>
        <div style={{ ...num, fontSize: 44, fontWeight: 300, lineHeight: 1.05, marginTop: 8 }}>{clp(t.ventas.meta)}</div>
        <div style={{ fontSize: 13, color: MACACO.textDim, marginTop: 6 }}>
          Después +{t.ventas.pctCrecimiento}% cada mes · próximo mes {clpCompact(t.ventas.siguiente)}
        </div>
      </div>

      {/* Las 4 cajas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 10, marginTop: 22 }}>
        {cajas.map(c => (
          <Caja key={c.id} c={c} activa={abierta === c.id} onClick={() => setAbierta(abierta === c.id ? null : c.id)} />
        ))}
      </div>

      {abierta && (
        <div key={abierta} style={{ marginTop: 10, background: MACACO.card, border: `1px solid ${cajas.find(c => c.id === abierta).color}55`, borderRadius: 20, padding: 18, animation: 'screenIn 260ms cubic-bezier(.2,.7,.2,1)' }}>
          {abierta === 'ventas' && <DetalleVentas v={t.ventas} />}
          {abierta === 'ticket' && <DetalleTicket k={t.ticket} />}
          {abierta === 'caja' && <DetalleCaja c={t.caja} go={go} />}
          {abierta === 'tienda' && <DetalleTienda p={p} socios={t.socios} go={go} />}
        </div>
      )}

      <div style={{ display: 'flex', gap: 18, marginTop: 28, flexWrap: 'wrap' }}>
        {[['Proyectos', 'proyectos'], ['Socios', 'proyectos', 'socios'], ['Procesos', 'proyectos', 'procesos'], ['Más datos', 'home'], ['Cerebro', 'corteza']].map(([txt, d, sub]) => (
          <button key={txt} onClick={() => go(d, sub)} style={linkSuave}>{txt}</button>
        ))}
      </div>
    </div>
  );
}

const linkSuave = { background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0, fontSize: 13, color: MACACO.textDim, textDecoration: 'underline', textUnderlineOffset: 4 };

function Anillo({ pct, color, size = 44 }) {
  const r = size / 2 - 4, L = 2 * Math.PI * r, v = Math.max(0, Math.min(100, pct || 0));
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${(v / 100) * L} ${L}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray 700ms ease' }} />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fill={MACACO.textDim} fontSize="10.5" fontWeight="600" fontFamily="inherit">{Math.round(pct || 0)}%</text>
    </svg>
  );
}

function Caja({ c, activa, onClick }) {
  return (
    <button onClick={onClick} style={{
      textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: MACACO.text, minHeight: 132,
      background: activa ? `${c.color}14` : MACACO.card, border: `1px solid ${activa ? c.color : MACACO.border}`,
      borderRadius: 20, padding: '14px 14px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      transition: 'background 200ms, border-color 200ms',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
        <span style={{ fontSize: 12, color: MACACO.textDim, fontWeight: 600, lineHeight: 1.25 }}>{c.titulo}</span>
        <Anillo pct={c.pct} color={c.color} />
      </div>
      <div>
        <div style={{ ...num, fontSize: 26, fontWeight: 600, color: c.color, whiteSpace: 'nowrap' }}>{c.cifra}</div>
        <div style={{ fontSize: 11.5, color: MACACO.textMuted, marginTop: 2 }}>{c.sub}</div>
      </div>
    </button>
  );
}

function Fila({ t, v, c = MACACO.text }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: `1px solid ${MACACO.borderSoft}`, fontSize: 13.5 }}>
      <span style={{ color: MACACO.textDim }}>{t}</span><span style={{ ...num, fontWeight: 600, color: c, whiteSpace: 'nowrap' }}>{v}</span>
    </div>
  );
}

function DetalleVentas({ v }) {
  const max = Math.max(...v.tray.map(m => Math.max(m.meta || 0, m.real || 0)), 1);
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.primary, marginBottom: 12 }}>Meta y lo vendido, mes a mes</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
        {v.tray.map(m => (
          <div key={m.mes} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', width: '100%', height: `${((m.meta || 0) / max) * 100}%`, border: `1px dashed ${MACACO.primary}66`, borderRadius: 6 }}>
              {m.real !== null && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.min(100, (m.real / (m.meta || 1)) * 100)}%`, background: MACACO.primary, borderRadius: 5 }} />}
            </div>
            <span style={{ fontSize: 10.5, color: MACACO.textMuted, textTransform: 'capitalize' }}>{m.etiqueta}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, color: MACACO.textMuted, margin: '8px 0 6px' }}>Borde = meta (+{v.pctCrecimiento}% por mes) · relleno = vendido</div>
      <Fila t="Faltan este mes" v={clp(v.falta)} c={v.falta ? MACACO.text : MACACO.success} />
      <Fila t={`Hay que vender por día (${v.diasQuedan} días)`} v={clp(v.porDia)} c={MACACO.primary} />
      <Fila t="A este ritmo cierras el mes en" v={clp(v.proyeccion)} c={v.proyeccion >= v.meta ? MACACO.success : MACACO.orange} />
    </>
  );
}

function DetalleTicket({ k }) {
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.cyan, marginBottom: 6 }}>Cuántas ventas hacen la meta</div>
      <div style={{ fontSize: 13.5, color: MACACO.textDim, lineHeight: 1.5, marginBottom: 8 }}>
        Con un ticket de {clp(k.objetivo)}, la meta del mes son <b style={{ color: MACACO.text }}>{k.necesarias} ventas</b>.
      </div>
      <Fila t="Ventas hechas este mes" v={k.ventas} />
      <Fila t="Faltan" v={k.faltan} c={k.faltan ? MACACO.text : MACACO.success} />
      <Fila t="Ventas por día para llegar" v={k.porDia} c={MACACO.cyan} />
      <Fila t="Ticket promedio real" v={k.actual ? clp(k.actual) : 'Sin ventas aún'} c={k.actual && k.actual >= k.objetivo ? MACACO.success : MACACO.orange} />
    </>
  );
}

function DetalleCaja({ c, go }) {
  return (
    <>
      <div style={{ ...etiqueta, color: c.bajo ? MACACO.danger : MACACO.verde, marginBottom: 6 }}>{c.bajo ? 'Caja bajo el mínimo' : 'Caja sana'}</div>
      <Fila t="Saldo" v={clp(c.saldo)} />
      <Fila t="Colchón mínimo" v={clp(c.colchon)} />
      <Fila t="Libre para invertir o pagar" v={clp(c.libre)} c={c.libre ? MACACO.verde : MACACO.textMuted} />
      <button onClick={() => go('finanzas')} style={{ ...linkSuave, marginTop: 10 }}>Ver finanzas</button>
    </>
  );
}

function DetalleTienda({ p, socios, go }) {
  if (!p) return <button onClick={() => go('proyectos')} style={linkSuave}>Crear el primer proyecto</button>;
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.lavanda, marginBottom: 6 }}>{p.proyecto.nombre}</div>
      <Fila t="Fecha límite" v={p.proyecto.fechaLimite ? new Date(`${p.proyecto.fechaLimite}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }) : 'Sin fecha'} />
      <Fila t="Tareas listas" v={`${p.hechas} de ${p.total}`} />
      <Fila t="Capital" v={p.capital === null ? 'Por definir' : `${clp(p.aportado)} de ${clp(p.capital)}`} />
      {socios.map(s => <Fila key={s.socio} t={`Le toca a ${s.socio}`} v={`${s.pendientes.length} pendiente${s.pendientes.length === 1 ? '' : 's'}`} c={s.atrasadas ? MACACO.danger : MACACO.text} />)}
      <button onClick={() => go('proyectos')} style={{ ...linkSuave, marginTop: 10 }}>Abrir el proyecto</button>
    </>
  );
}
