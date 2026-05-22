"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { TipoDia } from "@/types/nutrition";

const TIPOS_DIA: TipoDia[] = [
  "fuerza",
  "carrera",
  "hiit",
  "descanso_activo",
  "descanso_total",
];

function toInt(v: FormDataEntryValue | null): number {
  return Math.round(Number(v ?? 0));
}

function toFloat(v: FormDataEntryValue | null): number {
  return Number(v ?? 0);
}

export async function saveOnboardingAction(
  _prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) {
    return { error: "El nombre es obligatorio." };
  }

  const peso = toFloat(formData.get("peso"));
  const altura = toFloat(formData.get("altura"));
  const edad = toInt(formData.get("edad"));
  const calorias = toInt(formData.get("calorias"));
  const proteina = toInt(formData.get("proteina"));
  const carbos = toInt(formData.get("carbos"));
  const grasas = toInt(formData.get("grasas"));

  const hora_desayuno = String(formData.get("hora_desayuno") ?? "07:00");
  const hora_snack = String(formData.get("hora_snack") ?? "10:30");
  const hora_comida = String(formData.get("hora_comida") ?? "17:00");
  const hora_cena = String(formData.get("hora_cena") ?? "20:30");

  const { error: updateError } = await supabase
    .from("users")
    .update({
      nombre,
      peso_actual: peso || null,
      altura: altura || null,
      edad: edad || null,
      objetivo_calorias: calorias,
      objetivo_proteina: proteina,
      objetivo_carbos: carbos,
      objetivo_grasas: grasas,
      hora_desayuno,
      hora_snack,
      hora_comida,
      hora_cena,
      onboarding_completo: true,
    })
    .eq("id", user.id);

  if (updateError) {
    return { error: "No se pudo guardar el perfil: " + updateError.message };
  }

  if (peso) {
    await supabase.from("peso_historial").upsert(
      {
        user_id: user.id,
        fecha: new Date().toISOString().slice(0, 10),
        peso,
      },
      { onConflict: "user_id,fecha" },
    );
  }

  const objetivosRows = TIPOS_DIA.map((tipo_dia) => ({
    user_id: user.id,
    tipo_dia,
    calorias,
    proteina,
    carbos,
    grasas,
  }));

  const { error: objetivosError } = await supabase
    .from("objetivos_por_tipo_dia")
    .upsert(objetivosRows, { onConflict: "user_id,tipo_dia" });

  if (objetivosError) {
    return {
      error: "No se pudieron guardar los objetivos: " + objetivosError.message,
    };
  }

  redirect("/");
}
