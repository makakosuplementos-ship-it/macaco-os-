import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  crearProyecto, crearTarea, marcarTarea, registrarAporte, eliminarProyecto, editarRegistro,
  resumenProyecto, listarProyectos, resumenSocios, diasRestantes, proyectoUrgente,
  agregarPlanTraspaso, confirmarPlan, PROYECTO_TRASPASO, TAREAS_TRASPASO, ROLES,
} from './proyectos.js';
import { fusionarValor } from '../store/fusion.js';

let n = 0;
const c = (socio = 'Felipe') => ({ ahora: '2026-12-11T12:00:00.000Z', genId: () => `id${++n}`, socio });
const HOY = new Date('2026-12-11T12:00:00');

function base() {
  let l = crearProyecto([], { nombre: 'Tienda Shopify', fechaLimite: '2026-12-15', capital: 300000, responsable: 'Ambos' }, c());
  const pid = l[0].id;
  l = crearTarea(l, pid, { titulo: 'Fotos', responsable: 'Felipe' }, c());
  l = crearTarea(l, pid, { titulo: 'Dominio', responsable: 'Papá', fechaLimite: '2026-12-10' }, c());
  return { l, pid };
}

test('crear proyecto valida nombre, fecha y capital', () => {
  assert.throws(() => crearProyecto([], { nombre: ' ' }, c()));
  assert.throws(() => crearProyecto([], { nombre: 'x', fechaLimite: '15/12' }, c()));
  assert.throws(() => crearProyecto([], { nombre: 'x', capital: -5 }, c()));
  const [p] = crearProyecto([], { nombre: 'x', capital: '' }, c());
  assert.equal(p.capital, null);
  assert.equal(p.responsable, 'Ambos');
});

test('avance = tareas hechas / total y capital aportado', () => {
  let { l, pid } = base();
  const fotos = l.find(r => r.titulo === 'Fotos');
  l = marcarTarea(l, fotos.id, true, c('Felipe'));
  l = registrarAporte(l, pid, { socio: 'Papá', monto: 100000, nota: '' }, c());
  const r = resumenProyecto(l, l.find(x => x.id === pid), HOY);
  assert.equal(r.avance, 50);
  assert.equal(r.aportado, 100000);
  assert.equal(r.faltaCapital, 200000);
  assert.equal(r.pctCapital, 33);
  assert.equal(r.dias, 4);
  assert.equal(r.porSocio['Papá'], 100000);
});

test('aporte necesita socio válido y monto o nota', () => {
  const { l, pid } = base();
  assert.throws(() => registrarAporte(l, pid, { socio: 'Juan', monto: 1 }, c()));
  assert.throws(() => registrarAporte(l, pid, { socio: 'Felipe', monto: 0, nota: '' }, c()));
  assert.equal(registrarAporte(l, pid, { socio: 'Felipe', nota: 'Subí 10 productos' }, c())[0].monto, 0);
});

test('resumen de socios: cumplidas, pendientes y atrasadas', () => {
  let { l, pid } = base();
  l = marcarTarea(l, l.find(r => r.titulo === 'Fotos').id, true, c('Felipe'));
  l = registrarAporte(l, pid, { socio: 'Felipe', monto: 50000, nota: 'Compré el plan' }, c());
  const [f, p] = resumenSocios(l, HOY);
  assert.equal(f.socio, 'Felipe');
  assert.equal(f.cumplidas, 1);
  assert.equal(f.plata, 50000);
  assert.equal(f.avances, 1);
  assert.equal(p.pendientes.length, 1);
  assert.equal(p.atrasadas, 1);
});

test('eliminar proyecto borra sus tareas y aportes', () => {
  let { l, pid } = base();
  l = registrarAporte(l, pid, { socio: 'Felipe', monto: 1 }, c());
  assert.equal(eliminarProyecto(l, pid).length, 0);
});

test('editar no deja nombre vacío', () => {
  const { l, pid } = base();
  assert.throws(() => editarRegistro(l, pid, { nombre: '' }));
  assert.equal(editarRegistro(l, pid, { capital: '450000' }).find(r => r.id === pid).capital, 450000);
});

test('días restantes y orden por urgencia', () => {
  assert.equal(diasRestantes('2026-12-15', HOY), 4);
  assert.equal(diasRestantes('2026-12-10', HOY), -1);
  assert.equal(diasRestantes(null, HOY), null);
  let l = crearProyecto([], { nombre: 'Lejos', fechaLimite: '2027-03-01' }, c());
  l = crearProyecto(l, { nombre: 'Cerca', fechaLimite: '2026-12-15' }, c());
  l = crearProyecto(l, { nombre: 'Sin fecha' }, c());
  assert.deepEqual(listarProyectos(l, HOY).map(r => r.proyecto.nombre), ['Cerca', 'Lejos', 'Sin fecha']);
  assert.equal(proyectoUrgente(l, HOY).proyecto.nombre, 'Cerca');
});

test('dos socios a la vez: marcar tarea y aportar no se pisan', () => {
  const { l: baseL, pid } = base();
  const tarea = baseL.find(r => r.titulo === 'Fotos');
  const felipe = marcarTarea(baseL, tarea.id, true, c('Felipe'));
  const papa = registrarAporte(baseL, pid, { socio: 'Papá', monto: 20000 }, c('Papá'));
  const fusion = fusionarValor('macaco:proyectos', baseL, felipe, papa);
  assert.equal(fusion.find(r => r.id === tarea.id).hecha, true);
  assert.equal(fusion.filter(r => r.tipo === 'aporte').length, 1);
});

test('plan de traspaso: se agrega una vez, queda como propuesta y se confirma', () => {
  const una = agregarPlanTraspaso([]);
  assert.equal(una.length, 1 + TAREAS_TRASPASO.length);
  assert.equal(agregarPlanTraspaso(una), una, 'no se duplica');
  assert.ok(una.every(r => r.propuesta));
  assert.ok(TAREAS_TRASPASO.every(t => t.proyectoId === PROYECTO_TRASPASO.id && /^\d{4}-\d{2}-\d{2}$/.test(t.fechaLimite)));
  const ok = confirmarPlan(una, PROYECTO_TRASPASO.id);
  assert.ok(ok.every(r => !r.propuesta));
  assert.equal(ROLES['Papá'].startsWith('Contabilidad'), true);
});
