-- ============================================================
-- MACROX — Schema completo (versión 0001 init)
-- Ejecutar en Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- ------------------------------------------------------------
-- ENUMS
-- ------------------------------------------------------------
create type tipo_dia as enum (
  'fuerza',
  'carrera',
  'hiit',
  'descanso_activo',
  'descanso_total'
);

create type toma as enum (
  'desayuno',
  'snack',
  'comida',
  'cena'
);

create type fuente_alimento as enum (
  'manual',
  'open_food_facts',
  'personalizado'
);

-- ------------------------------------------------------------
-- USERS (perfil de la app, ligado a auth.users)
-- ------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  peso_actual numeric(5,2),
  altura numeric(5,2),
  edad integer,
  objetivo_calorias integer not null default 2062,
  objetivo_proteina integer not null default 175,
  objetivo_carbos integer not null default 230,
  objetivo_grasas integer not null default 50,
  hora_desayuno time not null default '07:00',
  hora_snack time not null default '10:30',
  hora_comida time not null default '17:00',
  hora_cena time not null default '20:30',
  onboarding_completo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- OBJETIVOS POR TIPO DE DÍA
-- ------------------------------------------------------------
create table public.objetivos_por_tipo_dia (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  tipo_dia tipo_dia not null,
  calorias integer not null,
  proteina integer not null,
  carbos integer not null,
  grasas integer not null,
  unique (user_id, tipo_dia)
);

create index on public.objetivos_por_tipo_dia (user_id);

-- ------------------------------------------------------------
-- REGISTROS DIARIOS
-- ------------------------------------------------------------
create table public.registros_diarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  fecha date not null,
  tipo_dia tipo_dia not null,
  peso_manana numeric(5,2),
  notas text,
  created_at timestamptz not null default now(),
  unique (user_id, fecha)
);

create index on public.registros_diarios (user_id, fecha desc);

-- ------------------------------------------------------------
-- ALIMENTOS PERSONALIZADOS (guardados por el usuario, por 100g)
-- (Se crea antes que alimentos_comida porque ésta la referencia)
-- ------------------------------------------------------------
create table public.alimentos_personalizados (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  nombre text not null,
  calorias_100g numeric(8,2) not null,
  proteina_100g numeric(8,2) not null,
  carbos_100g numeric(8,2) not null,
  grasas_100g numeric(8,2) not null,
  veces_usado integer not null default 0,
  ultimo_uso timestamptz,
  created_at timestamptz not null default now()
);

create index on public.alimentos_personalizados (user_id);
create index on public.alimentos_personalizados (user_id, veces_usado desc);

-- ------------------------------------------------------------
-- COMIDAS (las 4 tomas del día dentro de un registro)
-- ------------------------------------------------------------
create table public.comidas (
  id uuid primary key default gen_random_uuid(),
  registro_id uuid not null references public.registros_diarios(id) on delete cascade,
  toma toma not null,
  hora time,
  created_at timestamptz not null default now(),
  unique (registro_id, toma)
);

create index on public.comidas (registro_id);

-- ------------------------------------------------------------
-- ALIMENTOS DENTRO DE UNA COMIDA
-- ------------------------------------------------------------
create table public.alimentos_comida (
  id uuid primary key default gen_random_uuid(),
  comida_id uuid not null references public.comidas(id) on delete cascade,
  nombre text not null,
  calorias numeric(8,2) not null,
  proteina numeric(8,2) not null,
  carbos numeric(8,2) not null,
  grasas numeric(8,2) not null,
  cantidad_g numeric(8,2) not null,
  fuente fuente_alimento not null default 'manual',
  off_barcode text,
  alimento_personalizado_id uuid references public.alimentos_personalizados(id) on delete set null,
  created_at timestamptz not null default now()
);

create index on public.alimentos_comida (comida_id);
create index on public.alimentos_comida (nombre);

-- ------------------------------------------------------------
-- PESO HISTORIAL
-- ------------------------------------------------------------
create table public.peso_historial (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  fecha date not null,
  peso numeric(5,2) not null,
  created_at timestamptz not null default now(),
  unique (user_id, fecha)
);

create index on public.peso_historial (user_id, fecha desc);

-- ------------------------------------------------------------
-- CACHE Open Food Facts (compartido entre usuarios)
-- ------------------------------------------------------------
create table public.alimentos_off_cache (
  barcode text primary key,
  nombre text not null,
  marca text,
  calorias_100g numeric(8,2),
  proteina_100g numeric(8,2),
  carbos_100g numeric(8,2),
  grasas_100g numeric(8,2),
  imagen_url text,
  raw_data jsonb,
  cached_at timestamptz not null default now()
);

create index on public.alimentos_off_cache (nombre);

-- ============================================================
-- TRIGGER: crear perfil en public.users al registrarse en auth
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, nombre)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- TRIGGER: actualizar users.peso_actual al guardar peso_historial
-- ============================================================
create or replace function public.update_peso_actual()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.users
  set peso_actual = new.peso
  where id = new.user_id;
  return new;
end;
$$;

create trigger peso_historial_update_peso_actual
  after insert or update on public.peso_historial
  for each row execute procedure public.update_peso_actual();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Cada usuario solo puede ver/modificar sus propios datos
-- ============================================================

-- USERS
alter table public.users enable row level security;

create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

-- OBJETIVOS POR TIPO DE DÍA
alter table public.objetivos_por_tipo_dia enable row level security;

create policy "objetivos_select_own" on public.objetivos_por_tipo_dia
  for select using (auth.uid() = user_id);

create policy "objetivos_insert_own" on public.objetivos_por_tipo_dia
  for insert with check (auth.uid() = user_id);

create policy "objetivos_update_own" on public.objetivos_por_tipo_dia
  for update using (auth.uid() = user_id);

create policy "objetivos_delete_own" on public.objetivos_por_tipo_dia
  for delete using (auth.uid() = user_id);

-- REGISTROS DIARIOS
alter table public.registros_diarios enable row level security;

create policy "registros_select_own" on public.registros_diarios
  for select using (auth.uid() = user_id);

create policy "registros_insert_own" on public.registros_diarios
  for insert with check (auth.uid() = user_id);

create policy "registros_update_own" on public.registros_diarios
  for update using (auth.uid() = user_id);

create policy "registros_delete_own" on public.registros_diarios
  for delete using (auth.uid() = user_id);

-- COMIDAS (RLS vía registro → user_id)
alter table public.comidas enable row level security;

create policy "comidas_select_own" on public.comidas
  for select using (
    exists (
      select 1 from public.registros_diarios r
      where r.id = registro_id and r.user_id = auth.uid()
    )
  );

create policy "comidas_insert_own" on public.comidas
  for insert with check (
    exists (
      select 1 from public.registros_diarios r
      where r.id = registro_id and r.user_id = auth.uid()
    )
  );

create policy "comidas_update_own" on public.comidas
  for update using (
    exists (
      select 1 from public.registros_diarios r
      where r.id = registro_id and r.user_id = auth.uid()
    )
  );

create policy "comidas_delete_own" on public.comidas
  for delete using (
    exists (
      select 1 from public.registros_diarios r
      where r.id = registro_id and r.user_id = auth.uid()
    )
  );

-- ALIMENTOS COMIDA (RLS vía comida → registro → user_id)
alter table public.alimentos_comida enable row level security;

create policy "alim_comida_select_own" on public.alimentos_comida
  for select using (
    exists (
      select 1 from public.comidas c
      join public.registros_diarios r on r.id = c.registro_id
      where c.id = comida_id and r.user_id = auth.uid()
    )
  );

create policy "alim_comida_insert_own" on public.alimentos_comida
  for insert with check (
    exists (
      select 1 from public.comidas c
      join public.registros_diarios r on r.id = c.registro_id
      where c.id = comida_id and r.user_id = auth.uid()
    )
  );

create policy "alim_comida_update_own" on public.alimentos_comida
  for update using (
    exists (
      select 1 from public.comidas c
      join public.registros_diarios r on r.id = c.registro_id
      where c.id = comida_id and r.user_id = auth.uid()
    )
  );

create policy "alim_comida_delete_own" on public.alimentos_comida
  for delete using (
    exists (
      select 1 from public.comidas c
      join public.registros_diarios r on r.id = c.registro_id
      where c.id = comida_id and r.user_id = auth.uid()
    )
  );

-- ALIMENTOS PERSONALIZADOS
alter table public.alimentos_personalizados enable row level security;

create policy "alim_perso_select_own" on public.alimentos_personalizados
  for select using (auth.uid() = user_id);

create policy "alim_perso_insert_own" on public.alimentos_personalizados
  for insert with check (auth.uid() = user_id);

create policy "alim_perso_update_own" on public.alimentos_personalizados
  for update using (auth.uid() = user_id);

create policy "alim_perso_delete_own" on public.alimentos_personalizados
  for delete using (auth.uid() = user_id);

-- PESO HISTORIAL
alter table public.peso_historial enable row level security;

create policy "peso_select_own" on public.peso_historial
  for select using (auth.uid() = user_id);

create policy "peso_insert_own" on public.peso_historial
  for insert with check (auth.uid() = user_id);

create policy "peso_update_own" on public.peso_historial
  for update using (auth.uid() = user_id);

create policy "peso_delete_own" on public.peso_historial
  for delete using (auth.uid() = user_id);

-- CACHE OFF (lectura pública para autenticados, escritura autenticados)
alter table public.alimentos_off_cache enable row level security;

create policy "off_cache_select_auth" on public.alimentos_off_cache
  for select to authenticated using (true);

create policy "off_cache_insert_auth" on public.alimentos_off_cache
  for insert to authenticated with check (true);

create policy "off_cache_update_auth" on public.alimentos_off_cache
  for update to authenticated using (true);
