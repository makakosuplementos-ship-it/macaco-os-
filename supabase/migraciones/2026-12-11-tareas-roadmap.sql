-- App de Tareas y Roadmap (public/tareas/). Aplicada el 2026-12-11.
-- Tablas propias; no tocan app_data ni las tablas tareas_* antiguas.
-- Los datos (proyectos, contexto del agente, metas) viven en la base, no en este repo público.
create table public.tr_proyectos (id text primary key, nombre text not null, objetivo text default '', meta text default '', area text default 'Ventas', resp text default 'Ambos', fecha date, estado text default 'activo', creado timestamptz default now(), actualizado timestamptz default now());
create table public.tr_tareas (id text primary key, pid text references public.tr_proyectos(id) on delete set null, t text not null, detalle text default '', resp text default 'Ambos', fecha date, prio int default 2, orden int, hecha boolean default false, hecha_en timestamptz, hecha_por text, repite text, origen text, ia boolean default false, creado timestamptz default now(), creado_por text, actualizado timestamptz default now());
create table public.tr_hitos (id text primary key, pid text references public.tr_proyectos(id) on delete cascade, t text not null, hz text not null, fecha date not null, resp text default 'Ambos', hecho boolean default false, hecho_en timestamptz, hecho_por text, actualizado timestamptz default now());
create table public.tr_mensajes (id text primary key, tid text references public.tr_tareas(id) on delete cascade, autor text not null, texto text not null, creado timestamptz default now());
create table public.tr_config (clave text primary key, valor jsonb not null);
-- RLS: solo socios (plan_es_miembro) leen y escriben, en las 5 tablas.
-- Función tr_socios(): nombres de los socios para la app (security definer, solo authenticated).
