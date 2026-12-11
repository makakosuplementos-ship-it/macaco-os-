// Proyectos y socios: reglas PURAS (sin React, sin Supabase), con tests.
//
// Todo vive en UNA lista plana `macaco:proyectos` con registros de tres tipos:
//   { tipo: 'proyecto', id, nombre, objetivo, responsable, fechaLimite, capital, estado, creadoEn, creadoPor }
//   { tipo: 'tarea',    id, proyectoId, titulo, responsable, fechaLimite, hecha, hechaEn, hechaPor, creadoEn, creadoPor }
//   { tipo: 'aporte',   id, proyectoId, socio, monto, nota, creadoEn }
//   { tipo: 'hito',     id, proyectoId, titulo, horizonte, fecha, responsable, hecho, hechoEn, hechoPor, nota }
// Lista plana con `id` en cada registro: la fusión de dos celulares
// (store/fusion.js) trabaja registro por registro, así que si Felipe marca una
// tarea y su papá anota un aporte al mismo tiempo, se guardan las dos cosas.
//
// La app usa UNA cuenta compartida: el socio es DECLARADO en cada dispositivo
// ("Soy Felipe" / "Soy Papá"), igual que las firmas de Estrategia.
// Un aporte de plata aquí es un REGISTRO de quién puso cuánto en el proyecto:
// no mueve la caja (la caja solo cambia con ventas, gastos y compras).
import { SOCIOS } from './estrategia/plan.js';

export { SOCIOS };
export const AMBOS = 'Ambos';
export const RESPONSABLES = [...SOCIOS, AMBOS];
export const ESTADOS = { activo: 'En marcha', pausado: 'En pausa', listo: 'Terminado' };

const DIA = 86_400_000;
const genIdDef = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const texto = (t) => String(t ?? '').trim();
const fechaValida = (f) => !f || /^\d{4}-\d{2}-\d{2}$/.test(f);
const montoValido = (m) => m === null || m === undefined || m === '' || (Number.isFinite(Number(m)) && Number(m) >= 0);
const aMonto = (m) => (m === null || m === undefined || m === '' ? null : Math.round(Number(m)));

function ctx(c = {}) {
  return { ahora: c.ahora || new Date().toISOString(), genId: c.genId || genIdDef, socio: c.socio || null };
}

// ── Crear / editar ────────────────────────────────────────────────────────

export function crearProyecto(lista, datos, c) {
  const { ahora, genId, socio } = ctx(c);
  const nombre = texto(datos.nombre);
  if (!nombre) throw new Error('El proyecto necesita un nombre.');
  if (!fechaValida(datos.fechaLimite)) throw new Error('Fecha límite inválida.');
  if (!montoValido(datos.capital)) throw new Error('Capital inválido.');
  const p = {
    tipo: 'proyecto', id: datos.id || genId(), nombre,
    objetivo: texto(datos.objetivo),
    responsable: RESPONSABLES.includes(datos.responsable) ? datos.responsable : AMBOS,
    fechaLimite: datos.fechaLimite || null,
    capital: aMonto(datos.capital),
    estado: 'activo', creadoEn: ahora, creadoPor: socio,
  };
  return [p, ...lista];
}

export function editarRegistro(lista, id, cambios) {
  if (cambios.fechaLimite !== undefined && !fechaValida(cambios.fechaLimite)) throw new Error('Fecha límite inválida.');
  if (cambios.fecha !== undefined && (!cambios.fecha || !fechaValida(cambios.fecha))) throw new Error('Fecha inválida.');
  if (cambios.capital !== undefined && !montoValido(cambios.capital)) throw new Error('Capital inválido.');
  const limpios = { ...cambios };
  if ('capital' in limpios) limpios.capital = aMonto(limpios.capital);
  if ('nombre' in limpios) { limpios.nombre = texto(limpios.nombre); if (!limpios.nombre) throw new Error('El nombre no puede quedar vacío.'); }
  if ('titulo' in limpios) { limpios.titulo = texto(limpios.titulo); if (!limpios.titulo) throw new Error('El título no puede quedar vacío.'); }
  if ('nota' in limpios) limpios.nota = texto(limpios.nota);
  if (!lista.some(r => r.id === id)) throw new Error('No existe ese registro.');
  return lista.map(r => (r.id === id ? { ...r, ...limpios } : r));
}

export function crearTarea(lista, proyectoId, datos, c) {
  const { ahora, genId, socio } = ctx(c);
  if (!lista.some(r => r.tipo === 'proyecto' && r.id === proyectoId)) throw new Error('Proyecto no encontrado.');
  const titulo = texto(datos.titulo);
  if (!titulo) throw new Error('La tarea necesita un título.');
  if (!fechaValida(datos.fechaLimite)) throw new Error('Fecha límite inválida.');
  const t = {
    tipo: 'tarea', id: datos.id || genId(), proyectoId, titulo,
    responsable: RESPONSABLES.includes(datos.responsable) ? datos.responsable : AMBOS,
    fechaLimite: datos.fechaLimite || null,
    hecha: false, hechaEn: null, hechaPor: null, creadoEn: ahora, creadoPor: socio,
  };
  return [t, ...lista];
}

export function marcarTarea(lista, id, hecha, c) {
  const { ahora, socio } = ctx(c);
  return lista.map(r => (r.id === id && r.tipo === 'tarea'
    ? { ...r, hecha: !!hecha, hechaEn: hecha ? ahora : null, hechaPor: hecha ? socio : null }
    : r));
}

// Aporte: plata (monto > 0) y/o un avance escrito (nota). Al menos uno.
export function registrarAporte(lista, proyectoId, { socio, monto, nota }, c) {
  const { ahora, genId } = ctx(c);
  if (!lista.some(r => r.tipo === 'proyecto' && r.id === proyectoId)) throw new Error('Proyecto no encontrado.');
  if (!SOCIOS.includes(socio)) throw new Error('Elige qué socio hace el aporte.');
  if (!montoValido(monto)) throw new Error('Monto inválido.');
  const m = aMonto(monto) || 0;
  const n = texto(nota);
  if (m <= 0 && !n) throw new Error('Escribe el avance o el monto aportado.');
  return [{ tipo: 'aporte', id: genId(), proyectoId, socio, monto: m, nota: n, creadoEn: ahora }, ...lista];
}

// Borra el proyecto junto con sus tareas y aportes.
export function eliminarProyecto(lista, id) {
  return lista.filter(r => r.id !== id && r.proyectoId !== id);
}

export const eliminarRegistro = (lista, id) => lista.filter(r => r.id !== id);

// ── Hitos (el "controller") ───────────────────────────────────────────────
// Cada hito vive en un horizonte (mes, trimestre, semestre, año) y tiene fecha.
export const HORIZONTES = { mensual: 'Mes', trimestral: 'Trimestre', semestral: 'Semestre', anual: 'Año' };

export function crearHito(lista, proyectoId, datos, c) {
  const { ahora, genId, socio } = ctx(c);
  if (!lista.some(r => r.tipo === 'proyecto' && r.id === proyectoId)) throw new Error('Proyecto no encontrado.');
  const titulo = texto(datos.titulo);
  if (!titulo) throw new Error('El hito necesita un título.');
  if (!HORIZONTES[datos.horizonte]) throw new Error('Elige si es del mes, trimestre, semestre o año.');
  if (!datos.fecha || !fechaValida(datos.fecha)) throw new Error('El hito necesita una fecha.');
  const h = {
    tipo: 'hito', id: datos.id || genId(), proyectoId, titulo, horizonte: datos.horizonte, fecha: datos.fecha,
    responsable: RESPONSABLES.includes(datos.responsable) ? datos.responsable : AMBOS,
    hecho: false, hechoEn: null, hechoPor: null, nota: '', creadoEn: ahora, creadoPor: socio,
  };
  return [h, ...lista];
}

export function marcarHito(lista, id, hecho, c) {
  const { ahora, socio } = ctx(c);
  return lista.map(r => (r.id === id && r.tipo === 'hito'
    ? { ...r, hecho: !!hecho, hechoEn: hecho ? ahora : null, hechoPor: hecho ? socio : null }
    : r));
}

// hecho · atrasado (venció y no se hizo) · proximo (vence en 45 días o menos) · futuro
export function estadoHito(h, hoy = new Date()) {
  if (h.hecho) return 'hecho';
  const d = diasRestantes(h.fecha, hoy);
  if (d === null) return 'futuro';
  return d < 0 ? 'atrasado' : d <= 45 ? 'proximo' : 'futuro';
}

// Hitos de un horizonte, listos para mostrar: atrasados, luego lo que viene, luego lo hecho.
export function hitosDeHorizonte(lista = [], horizonte, hoy = new Date()) {
  const nombre = Object.fromEntries(lista.filter(r => r.tipo === 'proyecto').map(p => [p.id, p.nombre]));
  const activos = new Set(lista.filter(r => r.tipo === 'proyecto' && r.estado !== 'listo').map(p => p.id));
  const orden = { atrasado: 0, proximo: 1, futuro: 1, hecho: 2 };
  return lista.filter(r => r.tipo === 'hito' && r.horizonte === horizonte && activos.has(r.proyectoId))
    .map(h => ({ ...h, proyecto: nombre[h.proyectoId], estado: estadoHito(h, hoy), dias: diasRestantes(h.fecha, hoy) }))
    .sort((a, b) => orden[a.estado] - orden[b.estado] || (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
}

// Resumen para controlar: de lo que ya venció, ¿cuánto se cumplió? Sin hitos vencidos no hay % (fuente o silencio).
export function resumenHitos(lista = [], hoy = new Date()) {
  return Object.keys(HORIZONTES).map(horizonte => {
    const hs = hitosDeHorizonte(lista, horizonte, hoy);
    const vencidos = hs.filter(h => h.estado === 'atrasado' || (h.estado === 'hecho' && h.dias !== null && h.dias < 0));
    const hechosVencidos = vencidos.filter(h => h.estado === 'hecho').length;
    return {
      horizonte, nombre: HORIZONTES[horizonte], total: hs.length, hechos: hs.filter(h => h.estado === 'hecho').length,
      atrasados: hs.filter(h => h.estado === 'atrasado').length,
      cumplimiento: vencidos.length ? Math.round((hechosVencidos / vencidos.length) * 100) : null,
    };
  });
}

// ── Lectura ───────────────────────────────────────────────────────────────

const inicioDia = (iso) => { const d = new Date(`${iso}T00:00:00`); return d.getTime(); };
const hoyLocal = (hoy) => { const d = new Date(hoy); d.setHours(0, 0, 0, 0); return d.getTime(); };

// Días que faltan para una fecha (0 = hoy, negativo = atrasado). null sin fecha.
export function diasRestantes(fechaLimite, hoy = new Date()) {
  if (!fechaLimite) return null;
  return Math.round((inicioDia(fechaLimite) - hoyLocal(hoy)) / DIA);
}

export function semaforo(dias, avance, estado) {
  if (estado === 'listo') return 'listo';
  if (dias === null) return 'sin_fecha';
  if (dias < 0) return 'atrasado';
  if (dias <= 3 && avance < 100) return 'urgente';
  return 'a_tiempo';
}

export function resumenProyecto(lista, proyecto, hoy = new Date()) {
  const tareas = lista.filter(r => r.tipo === 'tarea' && r.proyectoId === proyecto.id);
  const aportes = lista.filter(r => r.tipo === 'aporte' && r.proyectoId === proyecto.id);
  const hechas = tareas.filter(t => t.hecha).length;
  const avance = proyecto.estado === 'listo' ? 100 : tareas.length ? Math.round((hechas / tareas.length) * 100) : 0;
  const aportado = aportes.reduce((s, a) => s + (a.monto || 0), 0);
  const capital = proyecto.capital ?? null;
  const dias = diasRestantes(proyecto.fechaLimite, hoy);
  const porSocio = Object.fromEntries(SOCIOS.map(s => [s, aportes.filter(a => a.socio === s).reduce((n, a) => n + (a.monto || 0), 0)]));
  return {
    proyecto, tareas, aportes, hechas, total: tareas.length, avance,
    aportado, capital,
    faltaCapital: capital === null ? null : Math.max(0, capital - aportado),
    pctCapital: capital ? Math.min(100, Math.round((aportado / capital) * 100)) : null,
    porSocio, dias, semaforo: semaforo(dias, avance, proyecto.estado),
  };
}

// Proyectos ordenados: primero los en marcha con fecha más cercana.
export function listarProyectos(lista = [], hoy = new Date()) {
  const peso = { activo: 0, pausado: 1, listo: 2 };
  return lista.filter(r => r.tipo === 'proyecto')
    .map(p => resumenProyecto(lista, p, hoy))
    .sort((a, b) => (peso[a.proyecto.estado] ?? 0) - (peso[b.proyecto.estado] ?? 0)
      || (a.dias ?? 1e9) - (b.dias ?? 1e9));
}

// El proyecto en marcha con fecha límite más cercana (para la portada).
export function proyectoUrgente(lista = [], hoy = new Date()) {
  return listarProyectos(lista, hoy).find(r => r.proyecto.estado === 'activo') || null;
}

const tocaA = (resp, socio) => resp === socio || resp === AMBOS;

// Qué aporta cada socio: tareas cumplidas, pendientes, plata y últimos avances.
export function resumenSocios(lista = [], hoy = new Date()) {
  const activos = new Set(lista.filter(r => r.tipo === 'proyecto' && r.estado !== 'listo').map(r => r.id));
  const nombre = Object.fromEntries(lista.filter(r => r.tipo === 'proyecto').map(p => [p.id, p.nombre]));
  return SOCIOS.map(socio => {
    const tareas = lista.filter(r => r.tipo === 'tarea');
    const cumplidas = tareas.filter(t => t.hecha && (t.hechaPor ? t.hechaPor === socio : tocaA(t.responsable, socio)));
    const pendientes = tareas
      .filter(t => !t.hecha && activos.has(t.proyectoId) && tocaA(t.responsable, socio))
      .map(t => ({ ...t, proyecto: nombre[t.proyectoId], dias: diasRestantes(t.fechaLimite, hoy) }))
      .sort((a, b) => (a.dias ?? 1e9) - (b.dias ?? 1e9));
    const aportes = lista.filter(r => r.tipo === 'aporte' && r.socio === socio)
      .map(a => ({ ...a, proyecto: nombre[a.proyectoId] }))
      .sort((a, b) => (b.creadoEn > a.creadoEn ? 1 : -1));
    return {
      socio,
      cumplidas: cumplidas.length,
      pendientes,
      atrasadas: pendientes.filter(t => t.dias !== null && t.dias < 0).length,
      plata: aportes.reduce((s, a) => s + (a.monto || 0), 0),
      avances: aportes.filter(a => a.nota).length,
      ultimos: aportes.slice(0, 5),
    };
  });
}

// Proyecto inicial (id fijo: si dos celulares lo crean, la fusión lo deja una vez).
export const PROYECTO_SHOPIFY = {
  tipo: 'proyecto', id: 'proy-shopify-2026', nombre: 'Lanzamiento tienda Shopify',
  objetivo: 'Tienda online Makako funcionando y vendiendo a todo Chile.',
  responsable: AMBOS, fechaLimite: '2026-12-15', capital: null,
  estado: 'activo', creadoEn: '2026-12-11T13:30:00.000Z', creadoPor: 'Felipe',
};

// ── Roles de los socios ──────────────────────────────────────────────────
export const ROLES = {
  Felipe: 'Marketing y ventas',
  'Papá': 'Contabilidad, finanzas y control de gestión',
};

// ── Plan sugerido: capacitación y traspaso de las finanzas al papá ───────
// Todo viene marcado `propuesta: true` (fechas y tareas son sugerencias):
// `confirmarPlan` quita la marca cuando los dos lo aprueban. Ids fijos para que
// si dos celulares lo agregan a la vez, la fusión lo deje una sola vez.
const T = (n, titulo, responsable, fechaLimite) => ({
  tipo: 'tarea', id: `tras-${n}`, proyectoId: 'proy-traspaso-finanzas', titulo, responsable, fechaLimite,
  hecha: false, hechaEn: null, hechaPor: null, creadoEn: '2026-12-11T14:00:00.000Z', creadoPor: 'Felipe', propuesta: true,
});
export const PROYECTO_TRASPASO = {
  tipo: 'proyecto', id: 'proy-traspaso-finanzas', nombre: 'Capacitación y traspaso de finanzas',
  objetivo: 'Papá lleva solo la contabilidad, las finanzas y el control de gestión, con ayuda de IA y agentes, desde su celular y su cuenta. Felipe se enfoca en marketing y ventas.',
  responsable: 'Ambos', fechaLimite: '2027-02-28', capital: null, estado: 'activo',
  creadoEn: '2026-12-11T14:00:00.000Z', creadoPor: 'Felipe', propuesta: true,
};
export const TAREAS_TRASPASO = [
  T(1, 'Papá crea su cuenta de Claude en su celular', 'Papá', '2026-12-18'),
  T(2, 'Instalar Macaco OS en el celular de Papá y elegir "Soy Papá"', 'Felipe', '2026-12-18'),
  T(3, 'Sesión 1 (1 hora): qué es un agente y cómo pedirle cosas a Claude', 'Felipe', '2026-12-22'),
  T(4, 'Papá recibe el proceso 1: registrar cada gasto y compra en la app', 'Papá', '2027-01-08'),
  T(5, 'Papá recibe el proceso 2: cuadrar la caja cada semana con ayuda de Claude', 'Papá', '2027-01-15'),
  T(6, 'Papá recibe el proceso 3: deudas y pagos a proveedores', 'Papá', '2027-01-31'),
  T(7, 'Primer cierre de mes (enero) hecho por Papá, Felipe solo revisa', 'Papá', '2027-02-07'),
  T(8, 'Automatizar: aviso semanal de caja y resumen del mes con agentes', 'Felipe', '2027-02-28'),
];

// Agrega el plan sugerido si no está (nunca pisa ni duplica).
export function agregarPlanTraspaso(lista) {
  if (lista.some(r => r.id === PROYECTO_TRASPASO.id)) return lista;
  return [PROYECTO_TRASPASO, ...TAREAS_TRASPASO, ...lista];
}

// Los dos aprueban el plan: quita la marca "propuesta" del proyecto y sus tareas.
export function confirmarPlan(lista, proyectoId) {
  return lista.map(r => ((r.id === proyectoId || r.proyectoId === proyectoId) && r.propuesta ? { ...r, propuesta: false } : r));
}
