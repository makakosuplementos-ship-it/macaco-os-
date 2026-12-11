// Portada 80/20: la misión en una línea y 4 cajas grandes con lo que mueve la
// meta (ventas, ticket, caja, tienda Shopify). Tocar una caja abre su detalle.
// Cálculos en domain/tablero.js. Lo demás de la app queda a un toque abajo.
import { useMemo, useState } from 'react';
import { MACACO, clp, clpCompact } from '../theme.js';
import { useApp } from '../store.jsx';
import { Icon } from '../components/ui.jsx';
import { tablero } from '../domain/tablero.js';
import { Identidad, leerIdentidad } from '../components/Identidad.jsx';
import { leerPlan, hojaDeRuta, planMarketing, margenReal } from '../domain/roadmap.js';
import { planDe } from '../domain/tablero.js';
import { ventasDelMes, ventasPorCanal, sumarTotal } from '../store/selectors.js';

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
    { id: 'avance', titulo: 'Proyectos en avance', color: MACACO.cyan,
      pct: t.avance.total ? Math.round((t.avance.hechas / t.avance.total) * 100) : 0,
      cifra: t.avance.total ? `${t.avance.hechas} de ${t.avance.total}` : `${t.avance.proyectos}`,
      sub: `${t.avance.proyectos} proyecto${t.avance.proyectos === 1 ? '' : 's'} en marcha` },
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

      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        {[['roadmap', 'Roadmap a 1 año'], ['marketing', 'Plan de marketing']].map(([id, txt]) => (
          <button key={id} onClick={() => setAbierta(abierta === id ? null : id)} style={{
            flex: 1, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, padding: '11px 8px', borderRadius: 14,
            background: abierta === id ? `${MACACO.primary}14` : 'transparent', color: abierta === id ? MACACO.primary : MACACO.textDim,
            border: `1px solid ${abierta === id ? MACACO.primary : MACACO.border}`,
          }}>{txt} ›</button>
        ))}
      </div>

      {abierta && (
        <div key={abierta} style={{ marginTop: 10, background: MACACO.card, border: `1px solid ${(cajas.find(c => c.id === abierta)?.color || MACACO.primary)}55`, borderRadius: 20, padding: 18, animation: 'screenIn 260ms cubic-bezier(.2,.7,.2,1)' }}>
          {abierta === 'ventas' && <DetalleVentas v={t.ventas} />}
          {abierta === 'avance' && <DetalleAvance a={t.avance} go={go} />}
          {abierta === 'caja' && <DetalleCaja c={t.caja} go={go} />}
          {abierta === 'tienda' && <DetalleTienda p={p} socios={t.socios} go={go} />}
          {abierta === 'roadmap' && <Roadmap estrategia={estrategia || {}} config={config} ventas={ventas} guardar={guardarEstrategia} />}
          {abierta === 'marketing' && <Marketing estrategia={estrategia || {}} config={config} ventas={ventas} t={t} guardar={guardarEstrategia} />}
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
      <span style={{ color: MACACO.textDim }}>{t}</span><span style={{ ...num, fontWeight: 600, color: c, textAlign: 'right', maxWidth: '62%' }}>{v}</span>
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

function DetalleAvance({ a, go }) {
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.cyan, marginBottom: 8 }}>Tareas hechas por proyecto</div>
      {a.lista.length === 0 && <div style={{ fontSize: 13.5, color: MACACO.textDim }}>No hay proyectos en marcha.</div>}
      {a.lista.map(x => (
        <div key={x.id} style={{ padding: '8px 0', borderTop: `1px solid ${MACACO.borderSoft}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13.5 }}>
            <span>{x.nombre}</span>
            <span style={{ ...num, fontWeight: 700, color: MACACO.cyan, whiteSpace: 'nowrap' }}>{x.hechas} de {x.total}</span>
          </div>
          <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
            <div style={{ width: `${x.total ? (x.hechas / x.total) * 100 : 0}%`, height: '100%', background: MACACO.cyan }} />
          </div>
        </div>
      ))}
      <div style={{ ...etiqueta, color: MACACO.cyan, margin: '14px 0 2px' }}>Lo que falta por hacer</div>
      {a.porSocio.map(x => <Fila key={x.socio} t={x.socio} v={`${x.pendientes} pendiente${x.pendientes === 1 ? '' : 's'}${x.atrasadas ? ` · ${x.atrasadas} atrasada${x.atrasadas === 1 ? '' : 's'}` : ''}`} c={x.atrasadas ? MACACO.danger : MACACO.text} />)}
      <div style={{ ...etiqueta, color: MACACO.cyan, margin: '14px 0 2px' }}>Hitos cumplidos</div>
      {a.hitos.filter(h => h.total).map(h => <Fila key={h.horizonte} t={h.nombre} v={`${h.hechos} de ${h.total}${h.atrasados ? ` · ${h.atrasados} atrasado${h.atrasados === 1 ? '' : 's'}` : ''}`} c={h.atrasados ? MACACO.danger : MACACO.text} />)}
      <button onClick={() => go('proyectos', 'hitos')} style={{ ...linkSuave, marginTop: 10 }}>Ver hitos</button>
      {' '}<button onClick={() => go('proyectos')} style={{ ...linkSuave, marginTop: 10, marginLeft: 14 }}>Abrir proyectos</button>
    </>
  );
}

const fmtM = (n) => `$${(n / 1_000_000).toFixed(2).replace('.', ',').replace(/,?0+$/, '')}M`;
const entradaNum = { background: MACACO.bg, border: `1px solid ${MACACO.border}`, color: MACACO.text, borderRadius: 8, padding: '9px 10px', fontSize: 16, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
const Propuesta = () => <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: MACACO.orange, border: `1px solid ${MACACO.orange}66`, borderRadius: 999, padding: '1px 7px', marginLeft: 8 }}>Propuesta</span>;

function Roadmap({ estrategia, config, ventas, guardar }) {
  const plan = planDe(config);
  const { objetivos } = leerPlan(estrategia);
  const r = hojaDeRuta(objetivos.total, plan);
  const hoy = new Date();
  const real = (mes) => { const [a, m] = mes.split('-').map(Number); return sumarTotal(ventasDelMes(ventas, new Date(a, m - 1, 15))); };
  const tienda = ventasPorCanal(ventasDelMes(ventas)).find(c => c.canal === 'Shopify')?.total || 0;
  const max = Math.max(...r.meses.map(m => m.meta), 1);
  const claveHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.primary, marginBottom: 8 }}>Los dos objetivos</div>
      <Fila t="Vender a todo Chile, por mes" v={`más de ${fmtM(objetivos.total)}`} c={MACACO.primary} />
      <Fila t="La tienda online sola, por mes" v={`${fmtM(objetivos.tiendaMin)} a ${fmtM(objetivos.tiendaMax)}`} c={MACACO.primary} />
      <Fila t="La tienda este mes" v={tienda ? clp(tienda) : 'Aún sin ventas Shopify'} c={tienda >= objetivos.tiendaMin ? MACACO.success : MACACO.textDim} />
      <div style={{ ...etiqueta, color: MACACO.primary, margin: '16px 0 10px' }}>Camino: +{plan.pct}% cada mes</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 110 }}>
        {r.meses.map(m => {
          const re = m.mes <= claveHoy ? real(m.mes) : null;
          const ultimo = m.i === r.n;
          return (
            <div key={m.mes} title={`${m.etiqueta}: ${clp(m.meta)}`} style={{ flex: 1, height: `${(m.meta / max) * 100}%`, position: 'relative', border: `1px solid ${ultimo ? MACACO.success : MACACO.primary}88`, borderBottom: 'none', borderRadius: '4px 4px 0 0', background: ultimo ? `${MACACO.success}22` : 'transparent' }}>
              {re !== null && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.min(100, (re / m.meta) * 100)}%`, background: MACACO.primary }} />}
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: MACACO.textMuted, margin: '6px 0 4px' }}>Cada barra es la meta de un mes · relleno = vendido</div>
      {r.hitos.map(h => (
        <Fila key={h.mes} t={`${h.etiqueta}${h.texto ? ' · ' + h.texto : ''}`} v={clp(h.meta)} c={h.i === r.n ? MACACO.success : MACACO.text} />
      ))}
      <div style={{ fontSize: 12.5, color: MACACO.textDim, lineHeight: 1.5, marginTop: 10 }}>
        A +{plan.pct}% por mes, los {fmtM(objetivos.total)} llegan en <b style={{ color: MACACO.text }}>{r.llega.etiqueta}</b> (mes {r.n + 1} desde la apertura). Para llegar antes hay que crecer más que {plan.pct}%.
      </div>
      <Editar estrategia={estrategia} guardar={guardar} titulo="Cambiar objetivos" campos={[
        ['rm:total', 'Ventas totales por mes $', objetivos.total],
        ['rm:tiendaMin', 'Tienda online, mínimo $', objetivos.tiendaMin],
        ['rm:tiendaMax', 'Tienda online, máximo $', objetivos.tiendaMax],
      ]} />
    </>
  );
}

function Marketing({ estrategia, config, ventas, t, guardar }) {
  const { marketing: mk, propuesta } = leerPlan(estrategia);
  const m = planMarketing(mk, t.ventas.meta, margenReal(ventas));
  const pct = (x) => `${Math.round(x * 100)}%`;
  return (
    <>
      <div style={{ ...etiqueta, color: MACACO.primary, marginBottom: 4 }}>Cómo vamos a vender</div>
      <div style={{ fontSize: 12, color: MACACO.textMuted, marginBottom: 6 }}>Los números marcados <span style={{ color: MACACO.orange }}>Propuesta</span> los puse yo para empezar: edítalos.</div>
      <Fila t={<>Creativos nuevos por semana{propuesta.creativos && <Propuesta />}</>} v={`${mk.creativosSemana} (≈ ${m.creativosMes} al mes)`} />
      <Fila t={<>Inversión en publicidad{propuesta.inversion && <Propuesta />}</>} v={`${mk.inversionPct}% de la meta = ${clp(m.inversionMes)}`} />
      <Fila t="Empieza" v="15 dic, con la tienda abierta" />
      <div style={{ ...etiqueta, color: MACACO.primary, margin: '16px 0 2px' }}>Indicadores (KPI)</div>
      <Fila t="Ventas del mes vs meta" v={`${t.ventas.pct}%`} c={MACACO.primary} />
      <Fila t="Ticket promedio vs objetivo" v={`${t.ticket.actual ? clp(t.ticket.actual) : '—'} / ${clp(t.ticket.objetivo)}`} c={t.ticket.actual && t.ticket.actual >= t.ticket.objetivo ? MACACO.success : MACACO.orange} />
      <Fila t={<>ROAS objetivo{propuesta.roas && <Propuesta />}</>} v={`${String(mk.roas).replace('.', ',')}×${m.roasEquilibrio ? ` (equilibrio ${String(m.roasEquilibrio).replace('.', ',')}×)` : ''}`} />
      <Fila t="Clientes nuevos, conversión, recurrentes" v="Se llenan con Shopify" c={MACACO.textMuted} />
      <div style={{ fontSize: 12.5, color: MACACO.textDim, lineHeight: 1.5, marginTop: 10 }}>
        {m.roasEquilibrio
          ? <>Con tu margen real de {pct(m.margen)}, cada $1 en publicidad debe devolver al menos ${String(m.roasEquilibrio).replace('.', ',')} en ventas solo para no perder plata; por eso el objetivo es {String(mk.roas).replace('.', ',')}×.</>
          : <>El punto de equilibrio de la publicidad se calcula solo cuando haya ventas con margen registrado.</>}
      </div>
      <Editar estrategia={estrategia} guardar={guardar} titulo="Editar plan de marketing" campos={[
        ['mk:creativos', 'Creativos nuevos por semana', mk.creativosSemana],
        ['mk:inversionPct', 'Inversión en publicidad (% de la meta)', mk.inversionPct],
        ['mk:roas', 'ROAS objetivo (ventas por cada $1 de publicidad)', mk.roas],
      ]} />
    </>
  );
}

// Formulario chico: cada campo se guarda como una entrada plana en `macaco:estrategia`.
function Editar({ guardar, titulo, campos }) {
  const [abierto, setAbierto] = useState(false);
  const [v, setV] = useState({});
  if (!abierto) return <button onClick={() => { setV(Object.fromEntries(campos.map(([k, , d]) => [k, String(d)]))); setAbierto(true); }} style={{ ...linkSuave, marginTop: 12 }}>{titulo}</button>;
  return (
    <div style={{ marginTop: 14, borderTop: `1px solid ${MACACO.border}`, paddingTop: 12 }}>
      {campos.map(([k, txt]) => (
        <div key={k} style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11.5, color: MACACO.textMuted, marginBottom: 4 }}>{txt}</div>
          <input inputMode="decimal" style={entradaNum} value={v[k] ?? ''} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') })} />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => {
          const out = {}; campos.forEach(([k]) => { const n = Number(v[k]); if (v[k] !== '' && Number.isFinite(n) && n >= 0) out[k] = n; });
          guardar(out); setAbierto(false);
        }} style={{ background: MACACO.primary, color: '#0A0A0F', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>GUARDAR</button>
        <button onClick={() => setAbierto(false)} style={{ background: 'transparent', border: `1px solid ${MACACO.border}`, color: MACACO.textDim, borderRadius: 10, padding: '10px 14px', fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
      </div>
    </div>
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
