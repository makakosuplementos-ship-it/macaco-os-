import test from 'node:test';
import assert from 'node:assert/strict';
import { resumenVentasHoy } from './selectors.js';

const v = (id, fecha, total, extra = {}) => ({ id, fecha, total, cantidad: 1, producto: id, ...extra });

test('hoy se corta a medianoche de Chile, no en UTC', () => {
  // 21:30 del 22-dic en Santiago = 00:30 UTC del 23
  const r = resumenVentasHoy([
    v('noche', '2026-12-23T00:30:00Z', 20000),
    v('manana', '2026-12-22T13:00:00Z', 10000),
    v('ayer', '2026-12-22T02:59:00Z', 5000),
  ], new Date('2026-12-23T01:00:00Z'));
  assert.equal(r.total, 30000);
  assert.deepEqual(r.lista.map(x => x.id), ['noche', 'manana']);
  assert.deepEqual(r.anteriores.map(x => x.id), ['ayer']);
});

test('un pack cuenta como una sola venta y suma todas sus líneas', () => {
  const f = '2026-12-22T15:00:00Z';
  const r = resumenVentasHoy([v('a', f, 7000, { packId: 'p' }), v('b', f, 3000, { packId: 'p' })], new Date(f));
  assert.equal(r.cantidad, 1);
  assert.equal(r.total, 10000);
  assert.equal(r.lista[0].producto, 'a ×1 + b ×1');
});

test('sin ventas hoy: cero', () => {
  const r = resumenVentasHoy([], new Date());
  assert.equal(r.total, 0);
  assert.equal(r.cantidad, 0);
});
