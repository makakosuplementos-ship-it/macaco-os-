// Proyectos y socios: qué se está construyendo, quién hace qué, para cuándo y
// con cuánta plata. Más el mapa de procesos de la empresa con los números de hoy.
// Reglas en domain/proyectos.js; se guarda como todo lo demás (commit → pushDB).
import { useMemo, useState } from 'react';
import { MACACO, clp, clpCompact } from '../theme.js';
import { Card, SectionTitle, Progress, Icon } from '../components/ui.jsx';
import { Screen } from '../components/Screen.jsx';
import { useApp, ventasDelMes, sumarTotal, gastosDelMes, sumarGastos, ventasPorCanal } from '../store.jsx';
import {
  SOCIOS, RESPONSABLES, ESTADOS, listarProyectos, resumenProyecto, resumenSocios,
  crearProyecto, editarRegistro, ROLES, confirmarPlan, HORIZONTES, crearHito, marcarHito, hitosDeHorizonte, resumenHitos, estadoHito, crearTarea, marcarTarea, registrarAporte, eliminarProyecto, eliminarRegistro,
} from '../domain/proyectos.js';
import { agregarPlanSugerido, faltaPlan } from '../domain/planInicial.js';

const CLAVE_YO = 'macaco:yo'; // quién usa ESTE dispositivo (no se sincroniza)
const COLOR_SOCIO = { Felipe: MACACO.cyan, 'Papá': MACACO.lavanda, Ambos: MACACO.primary };
const SEM = {
  atrasado:  { t: 'Atrasado',  c: MACACO.danger },
  urgente:   { t: 'Urgente',   c: MACACO.orange },
  a_tiempo:  { t: 'A tiempo',  c: MACACO.success },
  sin_fecha: { t: 'Sin fecha', c: MACACO.textMuted },
  listo:     { t: 'Terminado', c: MACACO.success },
};

const chip = (c) => ({ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: c, border: `1px solid ${c}55`, borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap' });
const boton = (activo, c = MACACO.primary) => ({
  background: activo ? `${c}22` : 'transparent', border: `1px solid ${activo ? c : MACACO.border}`, color: activo ? c : MACACO.textDim,
  borderRadius: 8, padding: '7px 11px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
});
const principal = { background: MACACO.primary, color: '#0A0A0F', border: 'none', borderRadius: 10, padding: '10px 14px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.03em' };
const entrada = { background: MACACO.bg, border: `1px solid ${MACACO.border}`, color: MACACO.text, borderRadius: 8, padding: '9px 10px', fontSize: 14, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
const etiqueta = { fontSize: 10.5, color: MACACO.textMuted, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 };
const volver = { background: 'transparent', border: 'none', color: MACACO.textMuted, padding: 0, cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 5 };

const fechaCorta = (iso) => iso ? new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) : '';
const textoDias = (d) => d === null ? 'Sin fecha límite' : d < 0 ? `Atrasado ${-d} día${d === -1 ? '' : 's'}` : d === 0 ? 'Vence hoy' : d === 1 ? 'Vence mañana' : `Faltan ${d} días`;
const leerYo = () => { try { return localStorage.getItem(CLAVE_YO); } catch { return null; } };

export default function ProyectosScreen({ go, tabInicial }) {
  const app = useApp();
  const { proyectos = [], cambiarProyectos } = app;
  const [tab, setTab] = useState(['hitos', 'socios', 'procesos'].includes(tabInicial) ? tabInicial : 'proyectos');
  const [abierto, setAbierto] = useState(null);
  const [yo, setYoRaw] = useState(leerYo);
  const [error, setError] = useState(null);
  const setYo = (s) => { setYoRaw(s); try { localStorage.setItem(CLAVE_YO, s); } catch { /* */ } };

  // Ejecuta una regla pura; si la entrada es inválida muestra el error y no guarda nada.
  const hacer = (fn) => {
    try { cambiarProyectos(fn); setError(null); return true; }
    catch (e) { setError(e.message); return false; }
  };
  const c = () => ({ socio: yo });

  const proyecto = abierto && proyectos.find(r => r.id === abierto && r.tipo === 'proyecto');

  return (
    <Screen padBottom={130}>
      <div style={{ padding: '6px 0 12px' }}>
        <button onClick={() => (proyecto ? setAbierto(null) : go('cerebro'))} style={volver}>
          <span style={{ display: 'inline-block', transform: 'rotate(180deg)', lineHeight: 0 }}><Icon.arrowRight size={11} /></span>
          {proyecto ? 'Todos los proyectos' : 'Volver al cerebro'}
        </button>
        <div style={{ fontSize: 11, color: MACACO.primary, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 10 }}>Socios · proyectos · procesos</div>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 4 }}>{proyecto ? proyecto.nombre : 'Proyectos'}</div>
      </div>

      {/* Quién usa este dispositivo: así queda registrado quién avanzó qué */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: yo ? MACACO.textDim : MACACO.orange, fontWeight: 600 }}>{yo ? 'Usando como:' : '¿Quién eres en este celular?'}</span>
        {SOCIOS.map(s => <button key={s} onClick={() => setYo(s)} style={boton(yo === s, COLOR_SOCIO[s])}>{s}</button>)}
      </div>

      {error && (
        <div onClick={() => setError(null)} style={{ background: MACACO.dangerDim, border: `1px solid ${MACACO.danger}55`, color: '#ffb3b3', borderRadius: 10, padding: '9px 12px', fontSize: 12.5, marginBottom: 12, cursor: 'pointer' }}>
          {error}
        </div>
      )}

      {proyecto ? (
        <DetalleProyecto lista={proyectos} p={proyecto} yo={yo} hacer={hacer} c={c} cerrar={() => setAbierto(null)} />
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            {[['proyectos', 'Proyectos'], ['hitos', 'Hitos'], ['socios', 'Socios'], ['procesos', 'Procesos']].map(([id, t]) => (
              <button key={id} onClick={() => setTab(id)} style={boton(tab === id)}>{t}</button>
            ))}
          </div>
          {tab === 'proyectos' && <ListaProyectos lista={proyectos} abrir={setAbierto} hacer={hacer} c={c} />}
          {tab === 'hitos' && <Hitos lista={proyectos} hacer={hacer} c={c} />}
          {tab === 'socios' && <Socios lista={proyectos} />}
          {tab === 'procesos' && <Procesos app={app} go={go} />}
        </>
      )}
    </Screen>
  );
}

// ── Proyectos ─────────────────────────────────────────────────────────────

function ListaProyectos({ lista, abrir, hacer, c }) {
  const [nuevo, setNuevo] = useState(false);
  const items = useMemo(() => listarProyectos(lista), [lista]);
  const enMarcha = items.filter(r => r.proyecto.estado !== 'listo');
  const capitalTotal = enMarcha.reduce((s, r) => s + (r.capital || 0), 0);
  const aportadoTotal = enMarcha.reduce((s, r) => s + r.aportado, 0);

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
        <Mini titulo="En marcha" valor={enMarcha.length} />
        <Mini titulo="Capital necesario" valor={capitalTotal ? clpCompact(capitalTotal) : '—'} />
        <Mini titulo="Ya aportado" valor={clpCompact(aportadoTotal)} color={MACACO.success} />
      </div>

      {items.map(r => <TarjetaProyecto key={r.proyecto.id} r={r} onClick={() => abrir(r.proyecto.id)} />)}

      {faltaPlan(lista) && (
        <Card style={{ marginBottom: 10 }} accent={`${MACACO.cyan}55`}>
          <div style={{ fontSize: 14.5, fontWeight: 700 }}>Plan sugerido de proyectos e hitos</div>
          <div style={{ fontSize: 12.5, color: MACACO.textDim, lineHeight: 1.45, margin: '6px 0 10px' }}>Tienda física, marketing machine, contenido, estrategia, envíos, finanzas y traspaso, cada uno con tareas y hitos por mes, trimestre, semestre y año. Fechas propuestas; los dos pueden editarlas. No borra nada de lo que ya tienen.</div>
          <button style={principal} onClick={() => hacer(l => agregarPlanSugerido(l))}>AGREGAR PLAN</button>
        </Card>
      )}

      {nuevo
        ? <FormProyecto onCancelar={() => setNuevo(false)} onGuardar={(d) => hacer(l => crearProyecto(l, d, c())) && setNuevo(false)} />
        : <button onClick={() => setNuevo(true)} style={{ ...principal, width: '100%', marginTop: 4 }}>+ NUEVO PROYECTO</button>}
    </>
  );
}

function Mini({ titulo, valor, color = MACACO.text }) {
  return (
    <Card padding={10}>
      <div style={{ ...etiqueta, fontSize: 9, marginBottom: 6 }}>{titulo}</div>
      <div style={{ fontSize: 18, fontWeight: 800, color }}>{valor}</div>
    </Card>
  );
}

function TarjetaProyecto({ r, onClick }) {
  const s = SEM[r.semaforo];
  const p = r.proyecto;
  return (
    <Card onClick={onClick} accent={r.semaforo === 'urgente' || r.semaforo === 'atrasado' ? `${s.c}66` : undefined} style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.25 }}>{p.nombre}</div>
        <span style={chip(s.c)}>{s.t}</span>
      </div>
      <div style={{ display: 'flex', gap: 10, fontSize: 12, color: MACACO.textDim, marginTop: 6, flexWrap: 'wrap' }}>
        <span style={{ color: COLOR_SOCIO[p.responsable] }}>● {p.responsable === 'Ambos' ? 'Los dos' : p.responsable}</span>
        <span>{textoDias(r.dias)}{p.fechaLimite ? ` · ${fechaCorta(p.fechaLimite)}` : ''}</span>
      </div>
      <Barra titulo="Avance" texto={`${r.hechas}/${r.total} tareas · ${r.avance}%`} valor={r.avance} color={s.c === MACACO.textMuted ? MACACO.primary : s.c} />
      {(r.capital !== null || r.aportado > 0) && <Barra titulo="Capital"
        texto={r.capital === null ? `${clp(r.aportado)} aportado · monto por definir` : `${clp(r.aportado)} de ${clp(r.capital)}`}
        valor={r.pctCapital ?? 0} color={MACACO.success} />}
    </Card>
  );
}

function Barra({ titulo, texto, valor, color }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: MACACO.textDim, marginBottom: 5 }}>
        <span>{titulo}</span><span>{texto}</span>
      </div>
      <Progress value={valor} color={color} height={6} glow={false} />
    </div>
  );
}

function Campo({ titulo, children }) {
  return <div style={{ marginBottom: 10 }}><div style={etiqueta}>{titulo}</div>{children}</div>;
}

function ElegirResponsable({ valor, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {RESPONSABLES.map(s => <button key={s} type="button" onClick={() => onChange(s)} style={boton(valor === s, COLOR_SOCIO[s])}>{s === 'Ambos' ? 'Los dos' : s}</button>)}
    </div>
  );
}

function FormProyecto({ inicial = {}, onGuardar, onCancelar, titulo = 'Nuevo proyecto' }) {
  const [d, setD] = useState({ nombre: '', objetivo: '', responsable: 'Ambos', fechaLimite: '', capital: '', ...inicial, capital: inicial.capital ?? '' });
  const set = (k) => (e) => setD({ ...d, [k]: e?.target ? e.target.value : e });
  return (
    <Card style={{ marginBottom: 12 }}>
      <SectionTitle>{titulo}</SectionTitle>
      <Campo titulo="Nombre"><input style={entrada} value={d.nombre} onChange={set('nombre')} placeholder="Ej: Kiosco en la playa" /></Campo>
      <Campo titulo="Objetivo (qué tiene que quedar logrado)"><textarea style={{ ...entrada, minHeight: 60, resize: 'vertical' }} value={d.objetivo} onChange={set('objetivo')} /></Campo>
      <Campo titulo="Responsable"><ElegirResponsable valor={d.responsable} onChange={set('responsable')} /></Campo>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Campo titulo="Fecha límite"><input type="date" style={entrada} value={d.fechaLimite || ''} onChange={set('fechaLimite')} /></Campo>
        <Campo titulo="Capital necesario $"><input inputMode="numeric" style={entrada} value={d.capital} onChange={(e) => setD({ ...d, capital: e.target.value.replace(/\D/g, '') })} placeholder="Por definir" /></Campo>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button style={principal} onClick={() => onGuardar({ ...d, fechaLimite: d.fechaLimite || null })}>GUARDAR</button>
        <button style={boton(false)} onClick={onCancelar}>Cancelar</button>
      </div>
    </Card>
  );
}

function DetalleProyecto({ lista, p, yo, hacer, c, cerrar }) {
  const r = useMemo(() => resumenProyecto(lista, p), [lista, p]);
  const [editando, setEditando] = useState(false);
  const [tarea, setTarea] = useState({ titulo: '', responsable: yo || 'Ambos', fechaLimite: '' });
  const [aporte, setAporte] = useState({ monto: '', nota: '' });
  const [borrar, setBorrar] = useState(false);
  const [hito, setHito] = useState({ titulo: '', horizonte: 'mensual', fecha: '' });
  const s = SEM[r.semaforo];
  const hitosP = lista.filter(x => x.tipo === 'hito' && x.proyectoId === p.id).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  const pendientes = r.tareas.filter(t => !t.hecha).sort((a, b) => (a.fechaLimite || '9') < (b.fechaLimite || '9') ? -1 : 1);
  const hechas = r.tareas.filter(t => t.hecha);

  if (editando) {
    return <FormProyecto titulo="Editar proyecto" inicial={p} onCancelar={() => setEditando(false)}
      onGuardar={(d) => hacer(l => editarRegistro(l, p.id, {
        nombre: d.nombre, objetivo: d.objetivo, responsable: d.responsable, fechaLimite: d.fechaLimite, capital: d.capital,
      })) && setEditando(false)} />;
  }

  return (
    <>
      <Card style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={chip(s.c)}>{s.t}</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: s.c }}>{textoDias(r.dias)}</span>
          {p.fechaLimite && <span style={{ fontSize: 12, color: MACACO.textDim }}>· límite {fechaCorta(p.fechaLimite)}</span>}
        </div>
        {p.objetivo && <div style={{ fontSize: 13.5, color: MACACO.textDim, lineHeight: 1.5, marginTop: 10 }}>{p.objetivo}</div>}
        <div style={{ fontSize: 12, color: MACACO.textDim, marginTop: 8 }}>
          Responsable: <b style={{ color: COLOR_SOCIO[p.responsable] }}>{p.responsable === 'Ambos' ? 'los dos' : p.responsable}</b>
        </div>
        <Barra titulo="Avance" texto={`${r.hechas}/${r.total} tareas · ${r.avance}%`} valor={r.avance} color={MACACO.primary} />
        <Barra titulo="Capital" texto={r.capital === null ? 'Monto necesario por definir' : `${clp(r.aportado)} de ${clp(r.capital)}`} valor={r.pctCapital ?? 0} color={MACACO.success} />
        {r.capital !== null && r.faltaCapital > 0 && <div style={{ fontSize: 12, color: MACACO.orange, marginTop: 6 }}>Faltan {clp(r.faltaCapital)}</div>}
        <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 12, color: MACACO.textDim }}>
          {SOCIOS.map(so => <span key={so}><span style={{ color: COLOR_SOCIO[so] }}>●</span> {so}: {clp(r.porSocio[so])}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
          <button style={boton(false)} onClick={() => setEditando(true)}>Editar</button>
          {Object.entries(ESTADOS).map(([k, t]) => (
            <button key={k} style={boton(p.estado === k, k === 'listo' ? MACACO.success : MACACO.primary)} onClick={() => hacer(l => editarRegistro(l, p.id, { estado: k }))}>{t}</button>
          ))}
        </div>
      </Card>

      {p.propuesta && (
        <div style={{ background: MACACO.orangeDim, border: `1px solid ${MACACO.orange}55`, borderRadius: 12, padding: '10px 12px', marginBottom: 12, fontSize: 12.5, lineHeight: 1.45 }}>
          <b style={{ color: MACACO.orange }}>Plan propuesto.</b> Las tareas y fechas son una sugerencia: cámbialas, borra o agrega las que quieras. Cuando los dos estén de acuerdo, confírmalo.
          <div><button style={{ ...principal, marginTop: 8 }} onClick={() => hacer(l => confirmarPlan(l, p.id))}>CONFIRMAR PLAN</button></div>
        </div>
      )}

      <SectionTitle right={`${pendientes.length} pendiente${pendientes.length === 1 ? '' : 's'}`}>Metas y tareas</SectionTitle>
      <Card style={{ marginBottom: 12 }} padding={12}>
        {r.tareas.length === 0 && <div style={{ fontSize: 13, color: MACACO.textMuted, padding: '4px 2px 10px' }}>Aún no hay tareas. Divide el proyecto en pasos concretos con responsable y fecha.</div>}
        {[...pendientes, ...hechas].map(t => (
          <FilaTarea key={t.id} t={t}
            marcar={(v) => hacer(l => marcarTarea(l, t.id, v, c()))}
            borrar={() => hacer(l => eliminarRegistro(l, t.id))} />
        ))}
        <div style={{ borderTop: `1px solid ${MACACO.border}`, marginTop: 8, paddingTop: 10 }}>
          <input style={entrada} placeholder="Nueva tarea (ej: subir fotos de productos)" value={tarea.titulo} onChange={(e) => setTarea({ ...tarea, titulo: e.target.value })} />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <ElegirResponsable valor={tarea.responsable} onChange={(v) => setTarea({ ...tarea, responsable: v })} />
            <input type="date" style={{ ...entrada, width: 150 }} value={tarea.fechaLimite} onChange={(e) => setTarea({ ...tarea, fechaLimite: e.target.value })} />
          </div>
          <button style={{ ...principal, marginTop: 8 }} onClick={() => hacer(l => crearTarea(l, p.id, { ...tarea, fechaLimite: tarea.fechaLimite || null }, c())) && setTarea({ ...tarea, titulo: '', fechaLimite: '' })}>+ AGREGAR TAREA</button>
        </div>
      </Card>

      <SectionTitle right={`${hitosP.filter(h => h.hecho).length} de ${hitosP.length}`}>Hitos</SectionTitle>
      <Card style={{ marginBottom: 12 }} padding={12}>
        {hitosP.length === 0 && <div style={{ fontSize: 13, color: MACACO.textMuted, paddingBottom: 8 }}>Aún no hay hitos. Define qué debe estar logrado al fin del mes, trimestre, semestre y año.</div>}
        {Object.keys(HORIZONTES).map(hor => hitosP.filter(h => h.horizonte === hor).map(h => (
          <FilaHito key={h.id} h={h} marcar={(v) => hacer(l => marcarHito(l, h.id, v, c()))} borrar={() => hacer(l => eliminarRegistro(l, h.id))} />
        )))}
        <div style={{ borderTop: `1px solid ${MACACO.border}`, marginTop: 8, paddingTop: 10 }}>
          <input style={entrada} placeholder="Nuevo hito (ej: 4 semanas seguidas con 5 videos)" value={hito.titulo} onChange={(e) => setHito({ ...hito, titulo: e.target.value })} />
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {Object.entries(HORIZONTES).map(([k, t]) => <button key={k} type="button" onClick={() => setHito({ ...hito, horizonte: k })} style={boton(hito.horizonte === k)}>{t}</button>)}
            <input type="date" style={{ ...entrada, width: 150 }} value={hito.fecha} onChange={(e) => setHito({ ...hito, fecha: e.target.value })} />
          </div>
          <button style={{ ...principal, marginTop: 8 }} onClick={() => hacer(l => crearHito(l, p.id, { ...hito, responsable: p.responsable }, c())) && setHito({ ...hito, titulo: '', fecha: '' })}>+ AGREGAR HITO</button>
        </div>
      </Card>

      <SectionTitle>Aportes y avances</SectionTitle>
      <Card style={{ marginBottom: 12 }} padding={12}>
        {!yo && <div style={{ fontSize: 12.5, color: MACACO.orange, marginBottom: 8 }}>Elige arriba quién eres para registrar un aporte.</div>}
        <input style={entrada} placeholder="Qué avanzaste (ej: cotizé 3 temas de Shopify)" value={aporte.nota} onChange={(e) => setAporte({ ...aporte, nota: e.target.value })} />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input inputMode="numeric" style={{ ...entrada, flex: 1 }} placeholder="Plata puesta $ (opcional)" value={aporte.monto} onChange={(e) => setAporte({ ...aporte, monto: e.target.value.replace(/\D/g, '') })} />
          <button style={principal} onClick={() => hacer(l => registrarAporte(l, p.id, { socio: yo, ...aporte }, c())) && setAporte({ monto: '', nota: '' })}>REGISTRAR</button>
        </div>
        <div style={{ fontSize: 11, color: MACACO.textMuted, marginTop: 6 }}>Registra quién puso qué. No mueve la caja del negocio.</div>
        {r.aportes.length > 0 && <div style={{ marginTop: 10 }}>
          {r.aportes.map(a => (
            <div key={a.id} style={{ display: 'flex', gap: 8, padding: '8px 0', borderTop: `1px solid ${MACACO.borderSoft}`, alignItems: 'flex-start' }}>
              <span style={{ color: COLOR_SOCIO[a.socio], fontSize: 12, fontWeight: 700, minWidth: 48 }}>{a.socio}</span>
              <div style={{ flex: 1, fontSize: 13, lineHeight: 1.4 }}>
                {a.monto > 0 && <b style={{ color: MACACO.success }}>{clp(a.monto)} </b>}{a.nota}
                <div style={{ fontSize: 11, color: MACACO.textMuted }}>{fechaCorta(a.creadoEn)}</div>
              </div>
              <button onClick={() => hacer(l => eliminarRegistro(l, a.id))} style={{ background: 'none', border: 'none', color: MACACO.textMuted, cursor: 'pointer', padding: 2 }}><Icon.trash size={14} /></button>
            </div>
          ))}
        </div>}
      </Card>

      {borrar
        ? <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ ...principal, background: MACACO.danger, color: '#fff' }} onClick={() => { hacer(l => eliminarProyecto(l, p.id)); cerrar(); }}>SÍ, BORRAR PROYECTO Y SUS TAREAS</button>
            <button style={boton(false)} onClick={() => setBorrar(false)}>No</button>
          </div>
        : <button style={{ ...boton(false), color: MACACO.danger }} onClick={() => setBorrar(true)}>Borrar proyecto</button>}
    </>
  );
}

function FilaTarea({ t, marcar, borrar }) {
  const d = t.fechaLimite ? Math.round((new Date(`${t.fechaLimite}T00:00:00`) - new Date(new Date().toDateString())) / 86_400_000) : null;
  const atrasada = !t.hecha && d !== null && d < 0;
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '7px 2px' }}>
      <button onClick={() => marcar(!t.hecha)} aria-label={t.hecha ? 'Desmarcar' : 'Marcar hecha'} style={{
        width: 22, height: 22, borderRadius: 7, flexShrink: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: t.hecha ? MACACO.success : 'transparent', border: `1.5px solid ${t.hecha ? MACACO.success : MACACO.textMuted}`, color: '#0A0A0F', padding: 0,
      }}>{t.hecha && <Icon.check size={13} />}</button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, textDecoration: t.hecha ? 'line-through' : 'none', color: t.hecha ? MACACO.textMuted : MACACO.text }}>{t.titulo}</div>
        <div style={{ fontSize: 11, color: atrasada ? MACACO.danger : MACACO.textMuted, marginTop: 2 }}>
          <span style={{ color: COLOR_SOCIO[t.responsable] }}>●</span> {t.responsable === 'Ambos' ? 'Los dos' : t.responsable}
          {t.fechaLimite && ` · ${fechaCorta(t.fechaLimite)}`}{atrasada && ' · atrasada'}
          {t.hecha && t.hechaPor && ` · hecha por ${t.hechaPor}`}{t.propuesta && <span style={{ color: MACACO.orange }}> · propuesta</span>}
        </div>
      </div>
      <button onClick={borrar} style={{ background: 'none', border: 'none', color: MACACO.textMuted, cursor: 'pointer', padding: 2 }}><Icon.trash size={14} /></button>
    </div>
  );
}


const COLOR_ESTADO = { hecho: MACACO.success, atrasado: MACACO.danger, proximo: MACACO.orange, futuro: MACACO.textMuted };

function FilaHito({ h, marcar, borrar }) {
  const est = estadoHito(h);
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '7px 2px' }}>
      <button onClick={() => marcar(!h.hecho)} aria-label={h.hecho ? 'Desmarcar' : 'Marcar cumplido'} style={{
        width: 22, height: 22, borderRadius: 7, flexShrink: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: h.hecho ? MACACO.success : 'transparent', border: `1.5px solid ${COLOR_ESTADO[est]}`, color: '#0A0A0F', padding: 0,
      }}>{h.hecho && <Icon.check size={13} />}</button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, textDecoration: h.hecho ? 'line-through' : 'none', color: h.hecho ? MACACO.textMuted : MACACO.text }}>{h.titulo}</div>
        <div style={{ fontSize: 11, color: COLOR_ESTADO[est], marginTop: 2 }}>
          {HORIZONTES[h.horizonte]} · {fechaCorta(h.fecha)}{est === 'atrasado' && ' · atrasado'}{h.propuesta && <span style={{ color: MACACO.orange }}> · propuesta</span>}
        </div>
      </div>
      <button onClick={borrar} style={{ background: 'none', border: 'none', color: MACACO.textMuted, cursor: 'pointer', padding: 2 }}><Icon.trash size={14} /></button>
    </div>
  );
}

// El controller: ¿se están cumpliendo los hitos? Lo atrasado va primero, con espacio para anotar qué se cambia.
function Hitos({ lista, hacer, c }) {
  const [hor, setHor] = useState('mensual');
  const resumen = useMemo(() => resumenHitos(lista), [lista]);
  const hitos = useMemo(() => hitosDeHorizonte(lista, hor), [lista, hor]);
  const r = resumen.find(x => x.horizonte === hor);
  const [nota, setNota] = useState({});
  const col = r.cumplimiento === null ? MACACO.textMuted : r.cumplimiento >= 80 ? MACACO.success : r.cumplimiento >= 50 ? MACACO.orange : MACACO.danger;
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6, marginBottom: 12 }}>
        {resumen.map(x => (
          <button key={x.horizonte} onClick={() => setHor(x.horizonte)} style={{
            ...boton(hor === x.horizonte), padding: '8px 4px', textAlign: 'center', display: 'block',
          }}>
            <div>{x.nombre}</div>
            <div style={{ fontSize: 10.5, marginTop: 2, color: x.atrasados ? MACACO.danger : MACACO.textMuted }}>{x.hechos} de {x.total}</div>
          </button>
        ))}
      </div>
      <Card style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ ...etiqueta, marginBottom: 0 }}>Cumplimiento del {HORIZONTES[hor].toLowerCase()}</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: col }}>{r.cumplimiento === null ? '—' : `${r.cumplimiento}%`}</div>
        </div>
        <div style={{ fontSize: 12.5, color: MACACO.textDim, marginTop: 6, lineHeight: 1.45 }}>
          {r.cumplimiento === null ? 'Aún no vence ningún hito de este horizonte.' : `De los hitos que ya vencieron, esto se cumplió. ${r.atrasados ? `${r.atrasados} atrasado${r.atrasados === 1 ? '' : 's'}: anota qué se cambia.` : 'Nada atrasado.'}`}
        </div>
      </Card>
      {hitos.length === 0 && <div style={{ fontSize: 13, color: MACACO.textMuted }}>No hay hitos de este horizonte.</div>}
      {hitos.map(h => (
        <Card key={h.id} padding={12} style={{ marginBottom: 8 }} accent={h.estado === 'atrasado' ? `${MACACO.danger}66` : undefined}>
          <FilaHito h={h} marcar={(v) => hacer(l => marcarHito(l, h.id, v, c()))} borrar={() => hacer(l => eliminarRegistro(l, h.id))} />
          <div style={{ fontSize: 11.5, color: MACACO.textMuted, paddingLeft: 32 }}>{h.proyecto} · {h.responsable === 'Ambos' ? 'los dos' : h.responsable}</div>
          {(h.estado === 'atrasado' || h.nota) && (
            <input style={{ ...entrada, marginTop: 8, fontSize: 13 }} placeholder="¿Qué cambiamos para cumplirlo?"
              value={nota[h.id] ?? h.nota ?? ''}
              onChange={(e) => setNota({ ...nota, [h.id]: e.target.value })}
              onBlur={() => { if (nota[h.id] !== undefined && nota[h.id] !== h.nota) hacer(l => editarRegistro(l, h.id, { nota: nota[h.id] })); }} />
          )}
        </Card>
      ))}
    </>
  );
}

// ── Socios ────────────────────────────────────────────────────────────────

function Socios({ lista }) {
  const socios = useMemo(() => resumenSocios(lista), [lista]);
  const maxPlata = Math.max(1, ...socios.map(s => s.plata));
  const maxTareas = Math.max(1, ...socios.map(s => s.cumplidas));
  return (
    <>
      <Card style={{ marginBottom: 12 }}>
        <SectionTitle>Lo que aporta cada uno</SectionTitle>
        {[['Tareas cumplidas', 'cumplidas', maxTareas, (v) => v], ['Plata puesta en proyectos', 'plata', maxPlata, clp]].map(([t, k, max, fmt]) => (
          <div key={k} style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: MACACO.textDim, marginBottom: 6 }}>{t}</div>
            {socios.map(s => (
              <div key={s.socio} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ width: 48, fontSize: 12, fontWeight: 700, color: COLOR_SOCIO[s.socio] }}>{s.socio}</span>
                <div style={{ flex: 1 }}><Progress value={(s[k] / max) * 100} color={COLOR_SOCIO[s.socio]} height={10} glow={false} /></div>
                <span style={{ fontSize: 12.5, fontWeight: 700, minWidth: 64, textAlign: 'right' }}>{fmt(s[k])}</span>
              </div>
            ))}
          </div>
        ))}
      </Card>

      {socios.map(s => (
        <Card key={s.socio} accent={`${COLOR_SOCIO[s.socio]}55`} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: COLOR_SOCIO[s.socio] }}>{s.socio}</div>
              <div style={{ fontSize: 12, color: MACACO.textDim, marginTop: 2 }}>{ROLES[s.socio]}</div>
            </div>
            <div style={{ fontSize: 12, color: MACACO.textDim }}>{s.avances} avance{s.avances === 1 ? '' : 's'} escrito{s.avances === 1 ? '' : 's'}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 10 }}>
            <Dato t="Cumplidas" v={s.cumplidas} c={MACACO.success} />
            <Dato t="Pendientes" v={s.pendientes.length} />
            <Dato t="Atrasadas" v={s.atrasadas} c={s.atrasadas ? MACACO.danger : MACACO.text} />
          </div>
          {s.pendientes.length > 0 && <>
            <div style={{ ...etiqueta, marginTop: 12 }}>Le toca</div>
            {s.pendientes.slice(0, 5).map(t => (
              <div key={t.id} style={{ fontSize: 13, padding: '5px 0', borderTop: `1px solid ${MACACO.borderSoft}` }}>
                {t.titulo}
                <div style={{ fontSize: 11, color: t.dias !== null && t.dias < 0 ? MACACO.danger : MACACO.textMuted }}>{t.proyecto}{t.fechaLimite ? ` · ${textoDias(t.dias).toLowerCase()}` : ''}</div>
              </div>
            ))}
          </>}
          {s.ultimos.length > 0 && <>
            <div style={{ ...etiqueta, marginTop: 12 }}>Últimos aportes</div>
            {s.ultimos.map(a => (
              <div key={a.id} style={{ fontSize: 13, padding: '5px 0', borderTop: `1px solid ${MACACO.borderSoft}` }}>
                {a.monto > 0 && <b style={{ color: MACACO.success }}>{clp(a.monto)} </b>}{a.nota}
                <div style={{ fontSize: 11, color: MACACO.textMuted }}>{a.proyecto} · {fechaCorta(a.creadoEn)}</div>
              </div>
            ))}
          </>}
        </Card>
      ))}
    </>
  );
}

function Dato({ t, v, c = MACACO.text }) {
  return (
    <div style={{ background: MACACO.bg, borderRadius: 10, padding: '8px 10px' }}>
      <div style={{ fontSize: 10, color: MACACO.textMuted, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{t}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: c, marginTop: 2 }}>{v}</div>
    </div>
  );
}

// ── Procesos ──────────────────────────────────────────────────────────────
// El ciclo del negocio con los números de hoy. Cada etapa lleva a su pantalla.

function Procesos({ app, go }) {
  const { productos = [], pedidos = [], ventas = [], gastos = [], deudas = [], caja = 0, config = {}, proyectos = [] } = app;
  const etapas = useMemo(() => {
    const enCamino = pedidos.filter(p => p.estado === 'pedido' || p.estado === 'en_camino');
    const compras = gastosDelMes(gastos).filter(g => g.tipo === 'inventario');
    const unidades = productos.reduce((s, p) => s + (p.stock || 0), 0);
    const bajos = productos.filter(p => p.status === 'low' || p.status === 'out').length;
    const vMes = ventasDelMes(ventas);
    const totalMes = sumarTotal(vMes);
    const meta = Number(config.metaMensual) || 0;
    const canales = ventasPorCanal(vMes);
    const topCanal = Array.isArray(canales) && canales.length ? canales[0] : null;
    const gastosNeg = sumarGastos(gastosDelMes(gastos).filter(g => g.tipo === 'negocio'));
    const deuda = deudas.reduce((s, d) => s + (d.amt || 0), 0);
    const colchon = Number(config.colchonMinimo) || 0;
    const activos = listarProyectos(proyectos).filter(r => r.proyecto.estado === 'activo');
    const ok = MACACO.success, ojo = MACACO.orange, mal = MACACO.danger;
    return [
      { n: 1, t: 'Comprar', d: 'Pedidos a proveedores', destino: 'inventario',
        v: enCamino.length ? `${enCamino.length} pedido${enCamino.length === 1 ? '' : 's'} en camino` : 'Nada en camino',
        x: `Compras del mes: ${clp(sumarGastos(compras))}`, c: bajos && !enCamino.length ? ojo : ok },
      { n: 2, t: 'Stock', d: 'Lo que hay para vender', destino: 'inventario',
        v: `${unidades} unidades`, x: bajos ? `${bajos} producto${bajos === 1 ? '' : 's'} bajo el mínimo` : 'Todo sobre el mínimo', c: bajos ? ojo : ok },
      { n: 3, t: 'Vender', d: 'Arica, kiosco, Shopify, ML', destino: 'venta',
        v: `${clp(totalMes)} este mes`, x: meta ? `${Math.round((totalMes / meta) * 100)}% de la meta ${clpCompact(meta)}` + (topCanal?.canal && topCanal.canal !== 'Sin canal' ? ` · más vende: ${topCanal.canal}` : '') : 'Sin meta definida',
        c: meta && totalMes / meta < 0.5 ? ojo : ok },
      { n: 4, t: 'Caja', d: 'La plata disponible', destino: 'finanzas',
        v: clp(caja), x: colchon ? (caja < colchon ? `Bajo el colchón de ${clp(colchon)}` : `Sobre el colchón de ${clp(colchon)}`) : '', c: caja < colchon ? mal : ok },
      { n: 5, t: 'Pagar', d: 'Gastos y deudas', destino: 'finanzas',
        v: `Gastos del mes: ${clp(gastosNeg)}`, x: `Deudas por pagar: ${clp(deuda)}`, c: deuda > 0 ? ojo : ok },
      { n: 6, t: 'Crecer', d: 'Proyectos de los socios', destino: null,
        v: `${activos.length} proyecto${activos.length === 1 ? '' : 's'} en marcha`,
        x: activos[0] ? `Próximo: ${activos[0].proyecto.nombre} · ${textoDias(activos[0].dias).toLowerCase()}` : 'Sin proyectos activos',
        c: activos.some(r => r.semaforo === 'atrasado') ? mal : activos.some(r => r.semaforo === 'urgente') ? ojo : ok },
    ];
  }, [productos, pedidos, ventas, gastos, deudas, caja, config, proyectos]);

  return (
    <>
      <Card style={{ marginBottom: 12 }} padding={12}>
        <Rueda etapas={etapas} />
        <div style={{ fontSize: 12, color: MACACO.textDim, textAlign: 'center', lineHeight: 1.45, marginTop: 4 }}>
          El ciclo de Makako: lo que se compra se vende, entra a la caja, paga lo que se debe y financia crecer.
          <br /><span style={{ color: MACACO.success }}>● bien</span> · <span style={{ color: MACACO.orange }}>● ojo</span> · <span style={{ color: MACACO.danger }}>● urgente</span>
        </div>
      </Card>

      {etapas.map((e, i) => (
        <div key={e.n} style={{ display: 'flex', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 30 }}>
            <div style={{ width: 30, height: 30, borderRadius: 999, background: `${e.c}22`, border: `2px solid ${e.c}`, color: e.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>{e.n}</div>
            {i < etapas.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 14, background: MACACO.border }} />}
          </div>
          <Card onClick={e.destino ? () => go(e.destino) : undefined} padding={12} style={{ flex: 1, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{e.t}</div>
              <div style={{ fontSize: 11, color: MACACO.textMuted }}>{e.d}</div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: e.c, marginTop: 4 }}>{e.v}</div>
            {e.x && <div style={{ fontSize: 12, color: MACACO.textDim, marginTop: 2 }}>{e.x}</div>}
          </Card>
        </div>
      ))}
      <div style={{ fontSize: 11.5, color: MACACO.textMuted, textAlign: 'center', marginTop: 4 }}>Toca una etapa para ir a su pantalla.</div>
    </>
  );
}

// Rueda SVG: seis etapas en círculo con flechas, cada una con su color de estado.
function Rueda({ etapas }) {
  const W = 320, R = 110, cx = W / 2, cy = 140, r = 30;
  const pos = etapas.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / etapas.length;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  return (
    <svg viewBox={`0 0 ${W} 280`} width="100%" style={{ display: 'block', maxWidth: 340, margin: '0 auto' }}>
      <defs>
        <marker id="flecha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="rgba(255,255,255,0.35)" />
        </marker>
      </defs>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={MACACO.border} strokeWidth="1" strokeDasharray="3 5" />
      {pos.map(([x, y], i) => {
        const [x2, y2] = pos[(i + 1) % pos.length];
        const dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy);
        const k1 = (r + 4) / L, k2 = (r + 6) / L;
        return <line key={`l${i}`} x1={x + dx * k1} y1={y + dy * k1} x2={x2 - dx * k2} y2={y2 - dy * k2} stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" markerEnd="url(#flecha)" />;
      })}
      {etapas.map((e, i) => (
        <g key={e.n}>
          <circle cx={pos[i][0]} cy={pos[i][1]} r={r} fill={`${e.c}22`} stroke={e.c} strokeWidth="2" />
          <text x={pos[i][0]} y={pos[i][1] + 4} textAnchor="middle" fill={MACACO.text} fontSize="11.5" fontWeight="700" fontFamily="inherit">{e.t}</text>
        </g>
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle" fill={MACACO.primary} fontSize="13" fontWeight="800" fontFamily="inherit">MAKAKO</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fill={MACACO.textMuted} fontSize="10" fontFamily="inherit">ciclo del negocio</text>
    </svg>
  );
}
