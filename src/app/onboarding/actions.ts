"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  DiaSemana,
  NivelActividad,
  Sexo,
  TipoDia,
} from "@/types/nutrition";

const TIPOS_DIA: TipoDia[] = [
  "fuerza",
  "carrera",
  "hiit",
  "descanso_activo",
  "descanso_total",
];

const DIAS: DiaSemana[] = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

export interface OnboardingPayload {
  nombre: string;
  sexo: Sexo;
  edad: number;
  altura: number;
  peso_actual: number;
  peso_objetivo: number | null;
  porcentaje_grasa_actual: number | null;
  porcentaje_grasa_objetivo: number | null;
  nivel_actividad: NivelActividad;
  metabolismo_basal_kcal: number;
  tdee_kcal: number;
  deficit_porcentaje: number;
  objetivo_calorias: number;
  objetivo_proteina: number;
  objetivo_carbos: number;
  objetivo_grasas: number;
  hora_desayuno: string;
  hora_snack: string;
  hora_comida: string;
  hora_cena: string;
  semana_tipo: Record<DiaSemana, TipoDia>;
}

export async function saveOnboardingAction(
  payload: OnboardingPayload,
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No hay sesión activa." };
  }

  const { error: updateError } = await supabase
    .from("users")
    .update({
      nombre: payload.nombre,
      sexo: payload.sexo,
      edad: payload.edad,
      altura: payload.altura,
      peso_actual: payload.peso_actual,
      peso_objetivo: payload.peso_objetivo,
      porcentaje_grasa_actual: payload.porcentaje_grasa_actual,
      porcentaje_grasa_objetivo: payload.porcentaje_grasa_objetivo,
      nivel_actividad: payload.nivel_actividad,
      metabolismo_basal_kcal: payload.metabolismo_basal_kcal,
      tdee_kcal: payload.tdee_kcal,
      deficit_porcentaje: payload.deficit_porcentaje,
      objetivo_calorias: payload.objetivo_calorias,
      objetivo_proteina: payload.objetivo_proteina,
      objetivo_carbos: payload.objetivo_carbos,
      objetivo_grasas: payload.objetivo_grasas,
      hora_desayuno: payload.hora_desayuno,
      hora_snack: payload.hora_snack,
      hora_comida: payload.hora_comida,
      hora_cena: payload.hora_cena,
      onboarding_completo: true,
    })
    .eq("id", user.id);

  if (updateError) {
    return { error: "No se pudo guardar el perfil: " + updateError.message };
  }

  await supabase.from("peso_historial").upsert(
    {
      user_id: user.id,
      fecha: new Date().toISOString().slice(0, 10),
      peso: payload.peso_actual,
    },
    { onConflict: "user_id,fecha" },
  );

  const objetivosRows = TIPOS_DIA.map((tipo_dia) => ({
    user_id: user.id,
    tipo_dia,
    calorias: payload.objetivo_calorias,
    proteina: payload.objetivo_proteina,
    carbos: payload.objetivo_carbos,
    grasas: payload.objetivo_grasas,
  }));

  const { error: objetivosError } = await supabase
    .from("objetivos_por_tipo_dia")
    .upsert(objetivosRows, { onConflict: "user_id,tipo_dia" });

  if (objetivosError) {
    return {
      error: "No se pudieron guardar los objetivos: " + objetivosError.message,
    };
  }

  const semanaRows = DIAS.map((dia_semana) => ({
    user_id: user.id,
    dia_semana,
    tipo_dia: payload.semana_tipo[dia_semana],
  }));

  const { error: semanaError } = await supabase
    .from("dia_semana_default")
    .upsert(semanaRows, { onConflict: "user_id,dia_semana" });

  if (semanaError) {
    return {
      error: "No se pudo guardar la semana tipo: " + semanaError.message,
    };
  }

  redirect("/");
}
