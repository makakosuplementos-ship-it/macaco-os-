import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mesesParaLlegar, hojaDeRuta, leerPlan, planMarketing, margenReal } from './roadmap.js';
import { PLAN_BASE } from './tablero.js';

test('con +10% mensual desde $3M, los $10M llegan en el mes 13 (enero 2028)', () => {
  assert.equal(mesesParaLlegar(3_000_000, 10_000_000, 10), 13);
  const r = hojaDeRuta(10_000_000, PLAN_BASE);
  assert.equal(r.n, 13);
  assert.equal(r.llega.mes, '2028-01');
  assert.ok(r.llega.meta >= 10_000_000);
  assert.ok(r.meses[12].meta < 10_000_000, 'diciembre 2027 aún no llega');
  assert.equal(r.hitos[0].texto, 'Tienda abierta y e-commerce vendiendo a Chile');
});

test('mesesParaLlegar: ya alcanzado o sin crecimiento', () => {
  assert.equal(mesesParaLlegar(3_000_000, 2_000_000, 10), 0);
  assert.equal(mesesParaLlegar(3_000_000, 6_000_000, 0), 0);
});

test('leerPlan: sin datos usa lo acordado y marca el marketing como propuesta', () => {
  const p = leerPlan({});
  assert.equal(p.objetivos.total, 10_000_000);
  assert.equal(p.objetivos.tiendaMin, 4_000_000);
  assert.equal(p.propuesta.inversion, true);
  const q = leerPlan({ 'mk:inversionPct': 12, 'mk:creativos': '6' });
  assert.equal(q.marketing.inversionPct, 12);
  assert.equal(q.marketing.creativosSemana, 6);
  assert.equal(q.propuesta.inversion, false);
  assert.equal(q.propuesta.roas, true);
});

test('plan de marketing: inversión sobre la meta y ROAS de equilibrio', () => {
  const mk = leerPlan({}).marketing;
  const p = planMarketing(mk, 3_000_000, 0.305);
  assert.equal(p.inversionMes, 300_000);
  assert.equal(p.creativosMes, 17);
  assert.equal(p.roasEquilibrio, 3.3);
});

test('margen real con ventas; sin ventas no hay cifra', () => {
  assert.equal(margenReal([]), null);
  assert.equal(planMarketing(leerPlan({}).marketing, 3_000_000, null).roasEquilibrio, null);
  assert.equal(margenReal([{ total: 100, margen: 40 }]), 0.4);
});
