import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAN_COMPLETO, agregarPlanSugerido, faltaPlan } from './planInicial.js';
import { HORIZONTES, crearHito, marcarHito, estadoHito, hitosDeHorizonte, resumenHitos, confirmarPlan, eliminarProyecto } from './proyectos.js';

const HOY = new Date(2027, 0, 20, 12);
const fecha = /^\d{4}-\d{2}-\d{2}$/;

test('el plan sugerido es coherente: ids únicos, proyectos existentes y fechas válidas', () => {
  const ids = PLAN_COMPLETO.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length, 'ids repetidos');
  const proyectos = new Set(PLAN_COMPLETO.filter(r => r.tipo === 'proyecto').map(r => r.id));
  assert.ok(proyectos.size >= 8);
  for (const r of PLAN_COMPLETO.filter(r => r.tipo !== 'proyecto')) assert.ok(proyectos.has(r.proyectoId), `${r.id} sin proyecto`);
  for (const h of PLAN_COMPLETO.filter(r => r.tipo === 'hito')) { assert.ok(HORIZONTES[h.horizonte]); assert.match(h.fecha, fecha); }
  for (const t of PLAN_COMPLETO.filter(r => r.tipo === 'tarea')) assert.match(t.fechaLimite, fecha);
});

test('cada proyecto tiene hitos de mes, trimestre, semestre y año', () => {
  for (const p of PLAN_COMPLETO.filter(r => r.tipo === 'proyecto')) {
    const hs = PLAN_COMPLETO.filter(r => r.tipo === 'hito' && r.proyectoId === p.id).map(h => h.horizonte);
    for (const hor of Object.keys(HORIZONTES)) assert.ok(hs.includes(hor), `${p.nombre} sin hito ${hor}`);
  }
});

test('el plan no lleva montos de plata ni nombres de personas (repo público)', () => {
  const texto = JSON.stringify(PLAN_COMPLETO).replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z|\d{4}-\d{2}-\d{2}/g, '');
  assert.equal(/\$\s?\d/.test(texto), false);
});

test('agregarPlanSugerido: agrega lo que falta sin duplicar ni pisar', () => {
  const editado = [{ ...PLAN_COMPLETO[0], nombre: 'Mi nombre', capital: 123 }];
  const l = agregarPlanSugerido(editado);
  assert.equal(l.length, PLAN_COMPLETO.length);
  assert.equal(l.find(r => r.id === PLAN_COMPLETO[0].id).capital, 123);
  assert.equal(agregarPlanSugerido(l), l);
  assert.equal(faltaPlan(l), false);
  assert.equal(faltaPlan([]), true);
});

test('hitos: estado, controller y cumplimiento', () => {
  let l = agregarPlanSugerido([]);
  const mens = hitosDeHorizonte(l, 'mensual', HOY);
  assert.ok(mens.some(h => h.estado === 'atrasado'), 'los de diciembre ya vencieron');
  assert.equal(mens[0].estado, 'atrasado', 'atrasados primero');
  const primero = mens.find(h => h.titulo.startsWith('Tienda abierta'));
  l = marcarHito(l, primero.id, true, { socio: 'Felipe', ahora: '2026-12-15T12:00:00Z' });
  const r = resumenHitos(l, HOY).find(x => x.horizonte === 'mensual');
  assert.ok(r.cumplimiento > 0 && r.cumplimiento < 100);
  assert.ok(r.atrasados >= 1);
  const a = resumenHitos(agregarPlanSugerido([]), new Date(2026, 11, 11)).find(x => x.horizonte === 'anual');
  assert.equal(a.cumplimiento, null, 'sin hitos vencidos no hay porcentaje');
  assert.equal(estadoHito({ hecho: false, fecha: '2027-12-31' }, HOY), 'futuro');
  assert.equal(estadoHito({ hecho: false, fecha: '2027-02-10' }, HOY), 'proximo');
});

test('crear hito valida; confirmar y borrar proyecto alcanzan a sus hitos', () => {
  let l = agregarPlanSugerido([]);
  const pid = 'proy-tienda-fisica';
  assert.throws(() => crearHito(l, pid, { titulo: 'x', horizonte: 'semanal', fecha: '2027-01-01' }));
  assert.throws(() => crearHito(l, pid, { titulo: 'x', horizonte: 'mensual', fecha: '' }));
  l = crearHito(l, pid, { titulo: 'Nuevo', horizonte: 'mensual', fecha: '2027-02-28' }, { socio: 'Felipe' });
  assert.equal(l[0].propuesta, undefined);
  l = confirmarPlan(l, pid);
  assert.ok(l.filter(r => r.proyectoId === pid).every(r => !r.propuesta));
  assert.equal(eliminarProyecto(l, pid).some(r => r.proyectoId === pid), false);
});
