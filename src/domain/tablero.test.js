import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metaDelMes, tablero, PLAN_BASE, trayectoria } from './tablero.js';

test('meta: $3M en diciembre y +10% por mes', () => {
  assert.equal(metaDelMes('2026-12'), 3_000_000);
  assert.equal(metaDelMes('2027-01'), 3_300_000);
  assert.equal(metaDelMes('2027-02'), 3_630_000);
  assert.equal(metaDelMes('2026-11'), null);
});

test('tablero: avance, faltante por día y ventas necesarias con ticket $30.000', () => {
  const hoy = new Date(2026, 11, 11, 12);
  const ventas = [
    { id: 'a', fecha: new Date(2026, 11, 2).toISOString(), total: 60_000 },
    { id: 'b', fecha: new Date(2026, 11, 5).toISOString(), total: 30_000 },
    { id: 'c', fecha: new Date(2026, 10, 5).toISOString(), total: 999_999 },
  ];
  const t = tablero({ ventas, caja: 150_000, config: { colchonMinimo: 200_000 }, proyectos: [] }, hoy);
  assert.equal(t.ventas.vendido, 90_000);
  assert.equal(t.ventas.meta, 3_000_000);
  assert.equal(t.ventas.pct, 3);
  assert.equal(t.ventas.diasQuedan, 21);
  assert.equal(t.ventas.porDia, Math.ceil(2_910_000 / 21));
  assert.equal(t.ventas.siguiente, 3_300_000);
  assert.equal(t.ticket.actual, 45_000);
  assert.equal(t.ticket.necesarias, 100);
  assert.equal(t.ticket.faltan, 98);
  assert.equal(t.caja.bajo, true);
});

test('trayectoria: meses futuros sin dato real', () => {
  const tr = trayectoria([], PLAN_BASE, new Date(2026, 11, 11));
  assert.equal(tr.length, 6);
  assert.equal(tr[0].real, 0);
  assert.equal(tr[1].real, null);
  assert.equal(tr[5].meta, Math.round(3_000_000 * 1.1 ** 5));
});

test('proyectos en avance: tareas hechas de total y pendientes por socio', () => {
  const hoy = new Date(2026, 11, 11, 12);
  const proyectos = [
    { tipo: 'proyecto', id: 'p1', nombre: 'Tienda', responsable: 'Ambos', fechaLimite: '2026-12-15', estado: 'activo' },
    { tipo: 'proyecto', id: 'p2', nombre: 'Kiosco', responsable: 'Felipe', fechaLimite: null, estado: 'listo' },
    { tipo: 'tarea', id: 't1', proyectoId: 'p1', titulo: 'a', responsable: 'Felipe', hecha: true, hechaPor: 'Felipe' },
    { tipo: 'tarea', id: 't2', proyectoId: 'p1', titulo: 'b', responsable: 'Papá', hecha: false },
    { tipo: 'tarea', id: 't3', proyectoId: 'p1', titulo: 'c', responsable: 'Felipe', hecha: false },
    { tipo: 'tarea', id: 't4', proyectoId: 'p2', titulo: 'd', responsable: 'Felipe', hecha: false },
  ];
  const a = tablero({ proyectos }, hoy).avance;
  assert.equal(a.proyectos, 1);
  assert.equal(a.hechas, 1);
  assert.equal(a.total, 3);
  assert.deepEqual(a.porSocio.map(x => [x.socio, x.pendientes]), [['Felipe', 1], ['Papá', 1]]);
});
