// Plan sugerido de proyectos con hitos mensuales, trimestrales, semestrales y
// anuales. TODO es PROPUESTA (fechas, tareas e hitos): se edita en la app y se
// aprueba con "Confirmar plan". Aquí solo hay texto y fechas, nunca montos:
// este repositorio es público y las cifras viven en Supabase.
//
// Reparto: Felipe = marketing y ventas · Papá = contabilidad, finanzas y control
// de gestión. Los hitos se cumplen en la fecha límite de su horizonte (fin de
// mes, trimestre, semestre o año) y alimentan la vista "Hitos" (el controller).
import {
  PROYECTO_SHOPIFY, PROYECTO_TRASPASO, TAREAS_TRASPASO,
} from './proyectos.js';

const CREADO = '2026-12-11T15:00:00.000Z';

const P = (slug, nombre, objetivo, responsable, fechaLimite) => ({
  tipo: 'proyecto', id: `proy-${slug}`, nombre, objetivo, responsable, fechaLimite, capital: null,
  estado: 'activo', creadoEn: CREADO, creadoPor: 'Felipe', propuesta: true,
});
let n = 0;
const T = (slug, titulo, responsable, fechaLimite) => ({
  tipo: 'tarea', id: `pt-${slug}-${++n}`, proyectoId: `proy-${slug}`, titulo, responsable, fechaLimite,
  hecha: false, hechaEn: null, hechaPor: null, creadoEn: CREADO, creadoPor: 'Felipe', propuesta: true,
});
const H = (slug, horizonte, fecha, titulo, responsable = 'Ambos') => ({
  tipo: 'hito', id: `ph-${slug}-${horizonte.slice(0, 3)}-${++n}`, proyectoId: `proy-${slug}`,
  titulo, horizonte, fecha, responsable, hecho: false, hechoEn: null, hechoPor: null, nota: '', creadoEn: CREADO, creadoPor: 'Felipe', propuesta: true,
});

export const PROYECTOS_PLAN = [
  P('tienda-fisica', 'Abrir la tienda física',
    'Kiosco en la playa de Arica abierto y vendiendo en verano, atendido sin gasto extra de personal.', 'Felipe', '2027-01-31'),
  P('marketing-machine', 'Marketing machine: Meta Ads',
    'Conectar Meta Ads a la tienda, sacar anuncios y testear hasta tener anuncios que vendan por sobre el mínimo para no perder plata.', 'Felipe', '2027-01-31'),
  P('contenido-marca', 'Contenido de marca personal',
    'Felipe como la cara de Macaco, de persona a persona: 5 videos por semana o más, episodios largos a YouTube como podcast y clips masivos en otras cuentas.', 'Felipe', '2027-01-31'),
  P('estrategia-marketing', 'Estrategia y posicionamiento',
    'Dejar escrito a dónde queremos llegar y cómo nos posicionamos: marca personal, confiable, real y cercana, no empresa a persona.', 'Felipe', '2026-12-31'),
  P('logistica-nacional', 'Envíos a todo Chile',
    'Despachar a todo Chile sin atrasos: courier, embalaje, tiempos y costos de envío claros en la tienda.', 'Ambos', '2026-12-18'),
  P('orden-financiero', 'Orden financiero: caja y deudas',
    'Caja sana sobre el colchón, deudas con interés pagadas primero y cada mes cerrado con números cuadrados.', 'Papá', '2027-12-31'),
];

export const TAREAS_PLAN = [
  T('tienda-fisica', 'Confirmar fecha de apertura, permisos y horario de verano', 'Felipe', '2026-12-18'),
  T('tienda-fisica', 'Definir ampliación y diseño del container, con presupuesto', 'Felipe', '2026-12-23'),
  T('tienda-fisica', 'Armar el stock de apertura y los precios del kiosco', 'Felipe', '2027-01-10'),
  T('tienda-fisica', 'Registrar las ventas del kiosco en la app con el canal "Kiosco"', 'Felipe', '2027-01-15'),
  T('marketing-machine', 'Conectar la cuenta de Meta Ads y el píxel a la tienda Shopify', 'Felipe', '2026-12-16'),
  T('marketing-machine', 'Dejar 3 anuncios en vivo', 'Felipe', '2026-12-18'),
  T('marketing-machine', 'Probar una semana con presupuesto chico y anotar el ROAS', 'Felipe', '2026-12-31'),
  T('marketing-machine', 'Apagar lo que no vende y subir presupuesto a lo que sí', 'Felipe', '2027-01-08'),
  T('contenido-marca', 'Definir el formato de los 5 videos de la semana (uno por día)', 'Felipe', '2026-12-18'),
  T('contenido-marca', 'Grabar y publicar la primera semana completa', 'Felipe', '2026-12-24'),
  T('contenido-marca', 'Crear el canal de YouTube y las cuentas de clips', 'Felipe', '2026-12-23'),
  T('contenido-marca', 'Piloto del programa de embajadores con pocas personas', 'Felipe', '2027-01-15'),
  T('estrategia-marketing', 'Escribir en una página el posicionamiento y a dónde queremos llegar', 'Felipe', '2026-12-20'),
  T('estrategia-marketing', 'Definir los valores (confiable, real, cercano) y cómo se ven en los videos', 'Felipe', '2026-12-22'),
  T('estrategia-marketing', 'Definir a quién le vendemos y qué mensaje usa cada canal', 'Felipe', '2026-12-26'),
  T('estrategia-marketing', 'Revisar y aprobar la estrategia entre los dos', 'Ambos', '2026-12-30'),
  T('logistica-nacional', 'Elegir courier y revisar tarifas a regiones', 'Felipe', '2026-12-14'),
  T('logistica-nacional', 'Configurar los envíos y costos en Shopify', 'Felipe', '2026-12-15'),
  T('logistica-nacional', 'Definir embalaje y la regla "el pedido sale en 24 horas"', 'Ambos', '2026-12-17'),
  T('orden-financiero', 'Cerrar diciembre con números cuadrados', 'Papá', '2027-01-10'),
  T('orden-financiero', 'Dejar definido el colchón de caja y sus alertas', 'Papá', '2027-01-15'),
  T('orden-financiero', 'Armar el plan de pago de deudas con fechas, primero las que tienen interés', 'Papá', '2027-01-31'),
];

export const HITOS_PLAN = [
  // Tienda Shopify (proyecto ya existente)
  H('shopify-2026', 'mensual', '2026-12-15', 'Tienda abierta y vendiendo a todo Chile', 'Felipe'),
  H('shopify-2026', 'mensual', '2026-12-31', 'Primer mes con la meta de ventas cumplida', 'Felipe'),
  H('shopify-2026', 'trimestral', '2027-03-31', 'La tienda online ya vende varios millones al mes', 'Felipe'),
  H('shopify-2026', 'semestral', '2027-06-30', 'La tienda online entra al rango objetivo mensual', 'Felipe'),
  H('shopify-2026', 'anual', '2027-12-31', 'La tienda online sostiene su objetivo todos los meses', 'Felipe'),
  // Tienda física
  H('tienda-fisica', 'mensual', '2026-12-31', 'Fecha, permisos y diseño del container confirmados', 'Felipe'),
  H('tienda-fisica', 'mensual', '2027-01-31', 'Kiosco abierto y vendiendo', 'Felipe'),
  H('tienda-fisica', 'trimestral', '2027-03-31', 'Verano evaluado con ventas reales: horario y turnos ajustados', 'Felipe'),
  H('tienda-fisica', 'semestral', '2027-06-30', 'Decidida la temporada de invierno con datos', 'Ambos'),
  H('tienda-fisica', 'anual', '2027-12-31', 'El local cubre su arriendo y deja utilidad', 'Ambos'),
  // Marketing machine
  H('marketing-machine', 'mensual', '2026-12-31', 'Primeros anuncios en vivo y una semana de datos', 'Felipe'),
  H('marketing-machine', 'mensual', '2027-01-31', 'Al menos un anuncio con retorno sobre el mínimo', 'Felipe'),
  H('marketing-machine', 'trimestral', '2027-03-31', 'Publicidad rentable y repetible: se escala el presupuesto', 'Felipe'),
  H('marketing-machine', 'semestral', '2027-06-30', 'La marketing machine corre casi sola con agentes', 'Felipe'),
  H('marketing-machine', 'anual', '2027-12-31', 'La publicidad sostiene el crecimiento de 10% mensual', 'Felipe'),
  // Contenido de marca personal
  H('contenido-marca', 'mensual', '2026-12-31', 'Primera semana completa: 5 videos publicados', 'Felipe'),
  H('contenido-marca', 'mensual', '2027-01-31', '4 semanas seguidas con 5 videos o más', 'Felipe'),
  H('contenido-marca', 'trimestral', '2027-03-31', 'Podcast semanal en YouTube y clips en otras cuentas funcionando', 'Felipe'),
  H('contenido-marca', 'semestral', '2027-06-30', 'Clientes nuevos que llegan por los videos, medidos', 'Felipe'),
  H('contenido-marca', 'anual', '2027-12-31', 'Felipe es la cara conocida de Macaco en Chile', 'Felipe'),
  // Estrategia y posicionamiento
  H('estrategia-marketing', 'mensual', '2026-12-31', 'Estrategia escrita y aprobada por los dos', 'Felipe'),
  H('estrategia-marketing', 'trimestral', '2027-03-31', 'Revisión: ¿los videos y anuncios cumplen el posicionamiento?', 'Felipe'),
  H('estrategia-marketing', 'semestral', '2027-06-30', 'Estrategia ajustada con lo aprendido', 'Ambos'),
  H('estrategia-marketing', 'anual', '2027-12-31', 'Macaco reconocida como una marca cercana y confiable', 'Ambos'),
  // Envíos a todo Chile
  H('logistica-nacional', 'mensual', '2026-12-31', 'Primeros pedidos a regiones entregados a tiempo', 'Ambos'),
  H('logistica-nacional', 'trimestral', '2027-03-31', 'Tiempo y costo de envío medidos y mejorados', 'Ambos'),
  H('logistica-nacional', 'semestral', '2027-06-30', 'Estudio del canal mayorista terminado', 'Ambos'),
  H('logistica-nacional', 'anual', '2027-12-31', 'Distribución estable a todo Chile y decisión sobre mayorista', 'Ambos'),
  // Traspaso de finanzas (proyecto ya sugerido)
  H('traspaso-finanzas', 'mensual', '2027-01-31', 'Papá registra gastos y cuadra la caja semanal sin ayuda', 'Papá'),
  H('traspaso-finanzas', 'trimestral', '2027-03-31', 'Primer trimestre cerrado por Papá, Felipe solo revisa', 'Papá'),
  H('traspaso-finanzas', 'semestral', '2027-06-30', 'Papá corre reportes y alertas con agentes', 'Papá'),
  H('traspaso-finanzas', 'anual', '2027-12-31', 'El control de gestión lo lleva Papá, automatizado', 'Papá'),
  // Orden financiero
  H('orden-financiero', 'mensual', '2027-01-10', 'Diciembre cerrado con números cuadrados', 'Papá'),
  H('orden-financiero', 'trimestral', '2027-03-31', 'Caja siempre sobre el colchón y plan de deudas al día', 'Papá'),
  H('orden-financiero', 'semestral', '2027-06-30', 'Deudas con interés pagadas según el plan', 'Papá'),
  H('orden-financiero', 'anual', '2027-12-31', 'Deuda cero o plan final de pago al día', 'Papá'),
];

// Todo el plan sugerido: proyectos nuevos + el de Shopify y el de traspaso.
export const PLAN_COMPLETO = [
  PROYECTO_SHOPIFY, PROYECTO_TRASPASO, ...PROYECTOS_PLAN, ...TAREAS_TRASPASO, ...TAREAS_PLAN, ...HITOS_PLAN,
];

// ¿Falta algo del plan en esta lista? (para mostrar el botón de agregar)
export const faltaPlan = (lista) => {
  const ids = new Set(lista.map(r => r.id));
  return PLAN_COMPLETO.some(r => !ids.has(r.id));
};

// Agrega lo que falte, sin duplicar ni pisar nada de lo que ya hay.
export function agregarPlanSugerido(lista = []) {
  const ids = new Set(lista.map(r => r.id));
  const faltan = PLAN_COMPLETO.filter(r => !ids.has(r.id));
  return faltan.length ? [...faltan, ...lista] : lista;
}
