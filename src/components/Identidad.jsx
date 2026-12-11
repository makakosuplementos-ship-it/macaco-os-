// Lo que guía todo, arriba de la portada y en grande: misión, visión y
// principios. Editable por los dos socios; se guarda en `macaco:estrategia`
// como entradas planas `id:mision`, `id:vision`, `id:principios` (la fusión de
// dos celulares trabaja clave por clave, así no se pisan).
import { useState } from 'react';
import { MACACO } from '../theme.js';

export const IDENTIDAD_BASE = {
  mision: 'Acercar suplementos de calidad a quienes quieren construir su mejor versión, con atención cercana y confiable.',
  vision: 'Ser una de las marcas líderes de suplementos en Chile al 2031: tiendas, online y mayorista.',
  principios: ['Caja primero', 'Datos, no intuición', 'IA primero, antes de contratar', '50/50 en todo', 'Simple antes que complejo'],
};

export function leerIdentidad(estrategia = {}) {
  const p = estrategia['id:principios'];
  return {
    mision: estrategia['id:mision'] || IDENTIDAD_BASE.mision,
    vision: estrategia['id:vision'] || IDENTIDAD_BASE.vision,
    principios: Array.isArray(p) && p.length ? p : IDENTIDAD_BASE.principios,
  };
}

const etiqueta = { fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase' };
const entrada = { background: MACACO.bg, border: `1px solid ${MACACO.border}`, color: MACACO.text, borderRadius: 8, padding: '9px 10px', fontSize: 14, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' };

export function Identidad({ estrategia, guardar }) {
  const id = leerIdentidad(estrategia);
  const [editando, setEditando] = useState(false);
  const [d, setD] = useState(null);

  if (editando) {
    return (
      <div style={{ marginBottom: 28 }}>
        <div style={{ ...etiqueta, color: MACACO.primary, marginBottom: 8 }}>Misión</div>
        <textarea style={{ ...entrada, minHeight: 70 }} value={d.mision} onChange={(e) => setD({ ...d, mision: e.target.value })} />
        <div style={{ ...etiqueta, color: MACACO.primary, margin: '14px 0 8px' }}>Visión</div>
        <textarea style={{ ...entrada, minHeight: 60 }} value={d.vision} onChange={(e) => setD({ ...d, vision: e.target.value })} />
        <div style={{ ...etiqueta, color: MACACO.primary, margin: '14px 0 8px' }}>Principios (uno por línea)</div>
        <textarea style={{ ...entrada, minHeight: 110 }} value={d.principios} onChange={(e) => setD({ ...d, principios: e.target.value })} />
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => {
            guardar({
              'id:mision': d.mision.trim() || null,
              'id:vision': d.vision.trim() || null,
              'id:principios': d.principios.split('\n').map(s => s.trim()).filter(Boolean),
            });
            setEditando(false);
          }} style={{ background: MACACO.primary, color: '#0A0A0F', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>GUARDAR</button>
          <button onClick={() => setEditando(false)} style={{ background: 'transparent', border: `1px solid ${MACACO.border}`, color: MACACO.textDim, borderRadius: 10, padding: '10px 14px', fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 30 }}>
      <div style={{ ...etiqueta, color: MACACO.primary }}>Misión</div>
      <div style={{ fontSize: 24, fontWeight: 300, letterSpacing: '-0.03em', lineHeight: 1.2, marginTop: 8, textWrap: 'balance' }}>{id.mision}</div>
      <div style={{ ...etiqueta, color: MACACO.lavanda, marginTop: 22 }}>Visión</div>
      <div style={{ fontSize: 18, fontWeight: 300, letterSpacing: '-0.02em', lineHeight: 1.3, marginTop: 8, color: '#d6d6d6', textWrap: 'balance' }}>{id.vision}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 18 }}>
        {id.principios.map(p => (
          <span key={p} style={{ fontSize: 12, color: MACACO.textDim, border: `1px solid ${MACACO.border}`, borderRadius: 999, padding: '5px 11px' }}>{p}</span>
        ))}
      </div>
      <button onClick={() => { setD({ mision: id.mision, vision: id.vision, principios: id.principios.join('\n') }); setEditando(true); }} style={{
        background: 'transparent', border: 'none', padding: 0, marginTop: 12, cursor: 'pointer', fontFamily: 'inherit',
        fontSize: 12, color: MACACO.textMuted, textDecoration: 'underline', textUnderlineOffset: 4,
      }}>Editar misión, visión y principios</button>
    </div>
  );
}
