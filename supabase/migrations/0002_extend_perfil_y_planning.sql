-- ============================================================
-- MACROX — 0002 Extensión perfil + planning semanal + suplementos
-- ============================================================

-- ------------------------------------------------------------
-- ENUMS nuevos
-- ------------------------------------------------------------
create type dia_semana as enum (
  'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'
);

create type nivel_actividad as enum (
  'sedentario',
  'ligero',
  'moderado',
  'alto',
  'muy_alto'
);

create type prioridad_suplemento as enum (
  'esencial',
  'util',
  'opcional'
);

-- ------------------------------------------------------------
-- USERS: campos nuevos (objetivos físicos + parámetros para TDEE)
-- ------------------------------------------------------------
alter table public.users
  add column peso_objetivo numeric(5,2),
  add column porcentaje_grasa_actual numeric(4,1),
  add column porcentaje_grasa_objetivo numeric(4,1),
  add column nivel_actividad nivel_actividad not null default 'moderado',
  add column metabolismo_basal_kcal integer,
  add column tdee_kcal integer,
  add column deficit_porcentaje numeric(4,1) not null default 15,
  add column alergias text[] not null default '{}',
  add column idioma text not null default 'es';

-- ------------------------------------------------------------
-- DÍA DE LA SEMANA DEFAULT → TIPO DE DÍA
-- (mapeo configurable por usuario: ej. lunes → fuerza)
-- ------------------------------------------------------------
create table public.dia_semana_default (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  dia_semana dia_semana not null,
  tipo_dia tipo_dia not null,
  sesion_nombre text,
  unique (user_id, dia_semana)
);

create index on public.dia_semana_default (user_id);

alter table public.dia_semana_default enable row level security;

create policy "dsd_select_own" on public.dia_semana_default
  for select using (auth.uid() = user_id);
create policy "dsd_insert_own" on public.dia_semana_default
  for insert with check (auth.uid() = user_id);
create policy "dsd_update_own" on public.dia_semana_default
  for update using (auth.uid() = user_id);
create policy "dsd_delete_own" on public.dia_semana_default
  for delete using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- SUPLEMENTOS
-- ------------------------------------------------------------
create table public.suplementos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  nombre text not null,
  dosis text,
  cuando text,
  prioridad prioridad_suplemento not null default 'util',
  orden integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create index on public.suplementos (user_id, orden);

alter table public.suplementos enable row level security;

create policy "sup_select_own" on public.suplementos
  for select using (auth.uid() = user_id);
create policy "sup_insert_own" on public.suplementos
  for insert with check (auth.uid() = user_id);
create policy "sup_update_own" on public.suplementos
  for update using (auth.uid() = user_id);
create policy "sup_delete_own" on public.suplementos
  for delete using (auth.uid() = user_id);
