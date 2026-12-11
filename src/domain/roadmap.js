// Roadmap a un año y plan de marketing: reglas puras, con tests.
//
// Objetivos que dijo Felipe (son suyos, no propuestas):
//   · ventas totales sobre $10.000.000 al mes vendiendo a todo Chile
//   · la tienda online sola aporta entre $4 y $5 millones al mes
//   · el camino: +10% cada mes desde $3.000.000 (diciembre 2026)
// Marketing (creativos, inversión, ROAS) son PROPUESTAS hasta que se editan:
// cuando existe la clave en `macaco:estrategia` (rm:* / mk:*), ya es de ellos.
import { metaDelMes, claveMes, PLAN_BASE } from './tablero.js';

export const OBJETIVOS = { total: 10_000_000, tiendaMin: 4_000_000, tiendaMax: 5_000_000 };
export const MARKETING_BASE = { creativosSemana: 4, inversionPct: 10, roas: 3.5, inicio: '2026-12-15' };
export const MARGEN_DEFECTO = 0.305; // margen bruto real de Makako (junio 2026) si aún no hay ventas

const num = (v, d) => (Number.isFinite(Number(v)) && v !== null && v !== '' && v !== undefined ? Number(v) : d);

export function leerPlan(estrategia = {}) {
  const e = estrategia || {};
  return {
    objetivos: {
      total: num(e['rm:total'], OBJETIVOS.total),
      tiendaMin: num(e['rm:tiendaMin'], OBJETIVOS.tiendaMin),
      tiendaMax: num(e['rm:tiendaMax'], OBJETIVOS.tiendaMax),
    },
    marketing: {
      creativosSemana: num(e['mk:creativos'], MARKETING_BASE.creativosSemana),
      inversionPct: num(e['mk:inversionPct'], MARKETING_BASE.inversionPct),
      roas: num(e['mk:roas'], MARKETING_BASE.roas),
      inicio: MARKETING_BASE.inicio,
    },
    // true = sigue siendo la propuesta inicial (nadie la editó)
    propuesta: {
      creativos: !('mk:creativos' in e), inversion: !('mk:inversionPct' in e), roas: !('mk:roas' in e),
    },
  };
}

// Cuántos meses de +pct% hacen falta para pasar de `base` a `objetivo` (0 si ya está).
export function mesesParaLlegar(base, objetivo, pct) {
  if (!(pct > 0) || base >= objetivo) return 0;
  return Math.ceil(Math.log(objetivo / base) / Math.log(1 + pct / 100) - 1e-9);
}

const nombreMes = (k) => new Date(`${k}-15T12:00:00`).toLocaleDateString('es-CL', { month: 'short', year: '2-digit' }).replace('.', '');

// Hoja de ruta: de la partida al primer mes que alcanza el objetivo total.
export function hojaDeRuta(objetivoTotal, plan = PLAN_BASE) {
  const n = mesesParaLlegar(plan.base, objetivoTotal, plan.pct);
  const [a, m] = plan.desde.split('-').map(Number);
  const meses = [];
  for (let i = 0; i <= n; i++) {
    const k = claveMes(new Date(a, m - 1 + i, 15));
    meses.push({ mes: k, etiqueta: nombreMes(k), meta: metaDelMes(k, plan), i });
  }
  // hitos: la partida, cada 3 meses y el mes que alcanza el objetivo
  const hitos = meses.filter(x => x.i === 0 || x.i === n || x.i % 3 === 0).map(x => ({
    ...x,
    texto: x.i === 0 ? 'Tienda abierta y e-commerce vendiendo a Chile'
      : x.i === n ? `Objetivo: más de ${Math.round(objetivoTotal / 1_000_000)} millones al mes` : '',
  }));
  return { meses, hitos, n, llega: meses[meses.length - 1] };
}

// Plan de marketing para un mes con meta `metaMes` y margen bruto `margen` (0–1).
export function planMarketing(mk, metaMes, margen = MARGEN_DEFECTO) {
  const m = margen > 0 ? margen : MARGEN_DEFECTO;
  return {
    creativosMes: Math.round(mk.creativosSemana * 52 / 12),
    inversionMes: Math.round((metaMes * mk.inversionPct) / 100 / 1000) * 1000,
    roasEquilibrio: Math.round((1 / m) * 10) / 10, // bajo esto la publicidad pierde plata
    margen: m,
  };
}

// Margen bruto real: margen / ventas de la lista; sin ventas, el de referencia.
export function margenReal(ventas = []) {
  const total = ventas.reduce((s, v) => s + (v.total || 0), 0);
  const margen = ventas.reduce((s, v) => s + (v.margen || 0), 0);
  return total > 0 && margen > 0 ? margen / total : MARGEN_DEFECTO;
}
