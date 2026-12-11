// Tablero 80/20 de la portada: las 4 cifras que mueven la meta.
//
// Meta de ventas: $3.000.000 en diciembre 2026 y +10% cada mes desde ahí.
// Se puede cambiar en `config.metaPlan = { base, desde: 'AAAA-MM', pct }`;
// si no existe se usa PLAN_BASE. Ticket objetivo: $30.000.
import { ventasDelMes, sumarTotal, contarTransacciones } from '../store/selectors.js';
import { proyectoUrgente, resumenSocios, listarProyectos, resumenHitos } from './proyectos.js';

export const PLAN_BASE = { base: 3_000_000, desde: '2026-12', pct: 10, ticket: 30_000 };

const mesesEntre = (desde, mes) => {
  const [a1, m1] = desde.split('-').map(Number), [a2, m2] = mes.split('-').map(Number);
  return (a2 - a1) * 12 + (m2 - m1);
};
export const claveMes = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export function planDe(config = {}) { return { ...PLAN_BASE, ...(config.metaPlan || {}) }; }

// Meta de un mes 'AAAA-MM'. Antes del mes de partida: null (no había meta).
export function metaDelMes(mes, plan = PLAN_BASE) {
  const n = mesesEntre(plan.desde, mes);
  if (n < 0) return null;
  return Math.round(plan.base * (1 + plan.pct / 100) ** n);
}

// Meses desde la partida hasta `hasta` (incluido) + los que faltan para completar `largo`.
export function trayectoria(ventas, plan, hoy = new Date(), largo = 6) {
  const out = [];
  const [a, m] = plan.desde.split('-').map(Number);
  for (let i = 0; i < largo; i++) {
    const d = new Date(a, m - 1 + i, 15);
    const k = claveMes(d);
    const pasado = d <= hoy || claveMes(hoy) === k;
    out.push({ mes: k, etiqueta: d.toLocaleDateString('es-CL', { month: 'short' }).replace('.', ''),
      meta: metaDelMes(k, plan), real: pasado ? sumarTotal(ventasDelMes(ventas, d)) : null });
  }
  return out;
}

export function tablero({ ventas = [], caja = 0, config = {}, proyectos = [] }, hoy = new Date()) {
  const plan = planDe(config);
  const mes = claveMes(hoy);
  const meta = metaDelMes(mes, plan) ?? plan.base;
  const vMes = ventasDelMes(ventas, hoy);
  const vendido = sumarTotal(vMes);
  const tx = contarTransacciones(vMes);
  const diasMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const diasQuedan = diasMes - hoy.getDate() + 1;
  const falta = Math.max(0, meta - vendido);
  const ticket = tx ? Math.round(vendido / tx) : null;
  const colchon = Number(config.colchonMinimo) || 0;
  const urgente = proyectoUrgente(proyectos, hoy);
  const socios = resumenSocios(proyectos, hoy);
  // Proyectos en avance: tareas hechas / total de los proyectos en marcha
  const enMarcha = listarProyectos(proyectos, hoy).filter(r => r.proyecto.estado === 'activo');
  const avance = {
    proyectos: enMarcha.length,
    hechas: enMarcha.reduce((n, r) => n + r.hechas, 0),
    total: enMarcha.reduce((n, r) => n + r.total, 0),
    lista: enMarcha.map(r => ({ id: r.proyecto.id, nombre: r.proyecto.nombre, hechas: r.hechas, total: r.total, dias: r.dias, semaforo: r.semaforo })),
    porSocio: socios.map(x => ({ socio: x.socio, pendientes: x.pendientes.length, atrasadas: x.atrasadas })),
    hitos: resumenHitos(proyectos, hoy),
  };
  return {
    ventas: {
      vendido, meta, pct: meta ? Math.round((vendido / meta) * 100) : 0, falta,
      porDia: diasQuedan > 0 ? Math.ceil(falta / diasQuedan) : 0, diasQuedan,
      // ritmo: lo que se vendería al fin de mes siguiendo el promedio diario actual
      proyeccion: Math.round((vendido / Math.max(1, hoy.getDate())) * diasMes),
      siguiente: metaDelMes(claveMes(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 15)), plan),
      pctCrecimiento: plan.pct,
      tray: trayectoria(ventas, plan, hoy),
    },
    ticket: {
      actual: ticket, objetivo: plan.ticket, ventas: tx,
      necesarias: Math.ceil(meta / plan.ticket),
      faltan: Math.max(0, Math.ceil(meta / plan.ticket) - tx),
      porDia: diasQuedan > 0 ? Math.ceil(Math.max(0, Math.ceil(meta / plan.ticket) - tx) / diasQuedan) : 0,
    },
    caja: { saldo: caja, colchon, bajo: colchon > 0 && caja < colchon, libre: Math.max(0, caja - colchon) },
    proyecto: urgente,
    socios,
    avance,
  };
}
