-- ============================================================
-- MACROX — 0003 Añadir sexo al perfil (para Mifflin-St Jeor)
-- ============================================================

create type sexo as enum ('masculino', 'femenino');

alter table public.users
  add column sexo sexo;
