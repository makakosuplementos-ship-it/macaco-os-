// Portada: el cerebro. Un mapa de puntos de luz, un punto por área; debajo, la
// caja y cómo va el día. Arriba, UN solo paso para hoy.
import { useMemo } from 'react';
import { MACACO, clp } from '../theme.js';
import { useApp } from '../store.jsx';
import { escanearCorteza } from '../corteza.js';
import { areasPortada, ahoraPaso } from '../domain/portada.js';
import { CerebroMapa } from '../components/CerebroMapa.jsx';
import { Icon } from '../components/ui.jsx';
import { ResumenInicio } from '../components/ResumenInicio.jsx';
import { resumenInicio } from '../domain/inicio.js';
import { proyectoUrgente } from '../domain/proyectos.js';
import { Identidad } from '../components/Identidad.jsx';

const fino = { fontWeight: 300 };
const etiqueta = { fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' };

export default function PortadaScreen({ go }) {
  const { productos, ventas, gastos, deudas, caja, config, corteza, sync, pedidos, movimientos, estrategia, proyectos, guardarEstrategia } = useApp();
  const urgente = useMemo(() => proyectoUrgente(proyectos || []), [proyectos]);
  const resumen = useMemo(() => resumenInicio({ ventas, config, pedidos }), [ventas, config, pedidos]);

  const areas = useMemo(() => areasPortada({ productos, ventas, gastos, deudas, caja, config }),
    [productos, ventas, gastos, deudas, caja, config]);
  const ahora = useMemo(() => ahoraPaso(
    escanearCorteza({ productos, ventas, gastos, deudas, caja, config, movimientos, estrategia }).decisiones, corteza),
  [productos, ventas, gastos, deudas, caja, config, movimientos, estrategia, corteza]);

  const abrir = (n) => go(n.destino, n.id);
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div style={{ minHeight: '100%', background: '#000', color: MACACO.text, padding: '10px 20px 220px', boxSizing: 'border-box' }}>
      {/* Barra superior: sin bordes, sobre el negro */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon.monkey size={22} />
          <span style={{ ...etiqueta, letterSpacing: '0.2em', fontSize: 12.5 }}>Makako</span>
        </div>
        <span style={{ fontSize: 12, ...fino, color: MACACO.textDim, textAlign: 'right' }}>
          <span style={{ textTransform: 'capitalize', display: 'block' }}>{fecha}</span>
          {sync.pendientes > 0 && <span style={{ color: MACACO.ambar, fontWeight: 400 }}>{sync.pendientes} por enviar</span>}
        </span>
      </div>

      {/* Lo que guía todo: misión, visión y principios */}
      <Identidad estrategia={estrategia || {}} guardar={guardarEstrategia} />

      {/* Módulos: tres entradas grandes, una por cosa que hacen los socios */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 30 }}>
        {[['Proyectos', 'Metas, fechas y capital', null, MACACO.primary], ['Socios', 'Quién aporta qué', 'socios', MACACO.cyan], ['Procesos', 'El ciclo del negocio', 'procesos', MACACO.verde]].map(([t, d, sub, c]) => (
          <button key={t} onClick={() => go('proyectos', sub)} style={{
            textAlign: 'left', background: MACACO.card, border: `1px solid ${c}40`, borderRadius: 14, padding: '12px 11px',
            cursor: 'pointer', fontFamily: 'inherit', color: MACACO.text,
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: c }}>{t}</div>
            <div style={{ fontSize: 11, color: MACACO.textDim, marginTop: 4, lineHeight: 1.3 }}>{d}</div>
          </button>
        ))}
      </div>

      {/* Ahora */}
      <div style={{ marginBottom: 6 }}>
        <div style={{ ...etiqueta, color: MACACO.ambar }}>Ahora</div>
        <div style={{ fontSize: 27, fontWeight: 400, letterSpacing: '-0.04em', lineHeight: 1.1, marginTop: 10, textWrap: 'balance' }}>{ahora.titulo}</div>
        <div style={{ fontSize: 14.5, ...fino, color: '#bdbdbd', lineHeight: 1.5, marginTop: 10, maxWidth: 420 }}>{ahora.porque}</div>
        {ahora.destino && (
          <button onClick={() => go(ahora.destino, ahora.area)} style={{
            marginTop: 16, background: MACACO.lavanda, color: '#0A0A0F', border: 'none', borderRadius: 24, cursor: 'pointer',
            padding: '13px 22px', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, letterSpacing: '0.025em', textTransform: 'uppercase',
          }}>Hacerlo</button>
        )}
      </div>

      {/* Proyecto de los socios con la fecha límite más cercana */}
      <button onClick={() => go('proyectos')} style={{
        width: '100%', textAlign: 'left', marginTop: 22, background: MACACO.card, border: `1px solid ${MACACO.border}`, borderRadius: 16,
        padding: '13px 15px', cursor: 'pointer', fontFamily: 'inherit', color: MACACO.text, display: 'block',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ ...etiqueta, color: MACACO.primary, fontSize: 10.5 }}>Proyectos y socios</span>
          <span style={{ fontSize: 12, color: MACACO.textDim }}>Ver todo →</span>
        </div>
        {urgente ? (<>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{urgente.proyecto.nombre}</div>
          <div style={{ fontSize: 12.5, color: urgente.dias !== null && urgente.dias <= 3 ? MACACO.ambar : MACACO.textDim, marginTop: 3 }}>
            {urgente.dias === null ? 'Sin fecha límite' : urgente.dias < 0 ? `Atrasado ${-urgente.dias} días` : urgente.dias === 0 ? 'Vence hoy' : `Faltan ${urgente.dias} días`}
            {` · ${urgente.avance}% avance`}
            {urgente.capital ? ` · ${clp(urgente.aportado)} de ${clp(urgente.capital)}` : ''}
          </div>
          <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 999, marginTop: 9, overflow: 'hidden' }}>
            <div style={{ width: `${urgente.avance}%`, height: '100%', background: MACACO.primary }} />
          </div>
        </>) : <div style={{ fontSize: 13.5, color: MACACO.textDim, marginTop: 6 }}>Crea el primer proyecto: responsable, metas, fecha y capital.</div>}
      </button>

      {/* Mapa */}
      <div style={{ margin: '14px -20px 0' }}>
        <CerebroMapa nodos={areas} onElegir={abrir} alto={410} />
      </div>
      <div style={{ fontSize: 11, ...fino, color: MACACO.textMuted, textAlign: 'center', marginTop: 2 }}>
        Más brillo = mejor va esa área · punto tenue = aún sin medir
      </div>

      {/* Lo demás, debajo del cerebro: caja, hoy contra ayer y la meta del mes */}
      <div style={{ marginTop: 34 }}>
        <ResumenInicio r={resumen} caja={caja} colchon={config.colchonMinimo} go={go} cerebro={false} />
      </div>

      {/* Enlaces discretos */}
      <div style={{ display: 'flex', gap: 22, marginTop: 22, flexWrap: 'wrap' }}>
        {[['Tu equipo · 12 asesores', 'equipo'], ['Más datos del día', 'home'], ['Decisiones del cerebro', 'corteza'], ['Estrategia 2027–2031', 'estrategia']].map(([t, d, sub]) => (
          <button key={d + (sub || '')} onClick={() => go(d, sub)} style={{
            background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0,
            fontSize: 13, fontWeight: 400, color: MACACO.textDim, textDecoration: 'underline', textUnderlineOffset: 4,
          }}>{t}</button>
        ))}
      </div>
    </div>
  );
}
