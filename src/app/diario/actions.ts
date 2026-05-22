"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { diaSemanaMadrid, todayMadrid } from "@/lib/utils";
import type { Toma } from "@/types/nutrition";

export interface AlimentoInput {
  nombre: string;
  cantidad_g: number;
  calorias_100g: number;
  proteina_100g: number;
  carbos_100g: number;
  grasas_100g: number;
}

const HORA_FIELD: Record<Toma, "hora_desayuno" | "hora_snack" | "hora_comida" | "hora_cena"> = {
  desayuno: "hora_desayuno",
  snack: "hora_snack",
  comida: "hora_comida",
  cena: "hora_cena",
};

async function ensureRegistroId(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  fecha: string,
): Promise<string | { error: string }> {
  const { data: existing } = await supabase
    .from("registros_diarios")
    .select("id")
    .eq("user_id", userId)
    .eq("fecha", fecha)
    .maybeSingle();

  if (existing) return existing.id as string;

  const { data: defaultHoy } = await supabase
    .from("dia_semana_default")
    .select("tipo_dia")
    .eq("user_id", userId)
    .eq("dia_semana", diaSemanaMadrid())
    .maybeSingle();

  const tipo_dia = (defaultHoy?.tipo_dia as string | undefined) ?? "descanso_total";

  const { data: created, error } = await supabase
    .from("registros_diarios")
    .insert({ user_id: userId, fecha, tipo_dia })
    .select("id")
    .single();

  if (error || !created) return { error: error?.message ?? "No se pudo crear el registro." };
  return created.id as string;
}

async function ensureComidaId(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  registroId: string,
  toma: Toma,
): Promise<string | { error: string }> {
  const { data: existing } = await supabase
    .from("comidas")
    .select("id")
    .eq("registro_id", registroId)
    .eq("toma", toma)
    .maybeSingle();

  if (existing) return existing.id as string;

  const horaField = HORA_FIELD[toma];
  const { data: user } = await supabase
    .from("users")
    .select(horaField)
    .eq("id", userId)
    .single();

  const hora = (user as Record<string, string> | null)?.[horaField] ?? null;

  const { data: created, error } = await supabase
    .from("comidas")
    .insert({ registro_id: registroId, toma, hora })
    .select("id")
    .single();

  if (error || !created) return { error: error?.message ?? "No se pudo crear la comida." };
  return created.id as string;
}

export async function addAlimentoAction(
  toma: Toma,
  payload: AlimentoInput,
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No hay sesión." };

  const fecha = todayMadrid();
  const registroIdOrErr = await ensureRegistroId(supabase, user.id, fecha);
  if (typeof registroIdOrErr !== "string") return { error: registroIdOrErr.error };

  const comidaIdOrErr = await ensureComidaId(supabase, user.id, registroIdOrErr, toma);
  if (typeof comidaIdOrErr !== "string") return { error: comidaIdOrErr.error };

  const factor = payload.cantidad_g / 100;
  const calorias = +(payload.calorias_100g * factor).toFixed(1);
  const proteina = +(payload.proteina_100g * factor).toFixed(1);
  const carbos = +(payload.carbos_100g * factor).toFixed(1);
  const grasas = +(payload.grasas_100g * factor).toFixed(1);

  const { error } = await supabase.from("alimentos_comida").insert({
    comida_id: comidaIdOrErr,
    nombre: payload.nombre.trim(),
    cantidad_g: payload.cantidad_g,
    calorias,
    proteina,
    carbos,
    grasas,
    fuente: "manual",
  });

  if (error) return { error: error.message };

  revalidatePath("/diario");
  revalidatePath("/");
  return { error: null };
}

export async function deleteAlimentoAction(
  id: string,
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error } = await supabase.from("alimentos_comida").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/diario");
  revalidatePath("/");
  return { error: null };
}
