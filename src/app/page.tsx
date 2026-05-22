import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { diaSemanaMadrid, todayMadrid } from "@/lib/utils";
import type { TipoDia } from "@/types/nutrition";
import Dashboard from "./Dashboard";

export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const fecha = todayMadrid();
  const diaHoy = diaSemanaMadrid();

  const [{ data: profile }, { data: registro }, { data: defaultHoy }] =
    await Promise.all([
      supabase
        .from("users")
        .select(
          "nombre, peso_actual, peso_objetivo, objetivo_calorias, objetivo_proteina, objetivo_carbos, objetivo_grasas, onboarding_completo",
        )
        .eq("id", user.id)
        .single(),
      supabase
        .from("registros_diarios")
        .select("tipo_dia")
        .eq("user_id", user.id)
        .eq("fecha", fecha)
        .maybeSingle(),
      supabase
        .from("dia_semana_default")
        .select("tipo_dia")
        .eq("user_id", user.id)
        .eq("dia_semana", diaHoy)
        .maybeSingle(),
    ]);

  if (!profile?.onboarding_completo) {
    redirect("/onboarding");
  }

  const tipoDiaInicial: TipoDia =
    (registro?.tipo_dia as TipoDia | undefined) ??
    (defaultHoy?.tipo_dia as TipoDia | undefined) ??
    "descanso_total";

  const { data: objetivoHoy } = await supabase
    .from("objetivos_por_tipo_dia")
    .select("calorias, proteina, carbos, grasas")
    .eq("user_id", user.id)
    .eq("tipo_dia", tipoDiaInicial)
    .maybeSingle();

  const objetivos = objetivoHoy ?? {
    calorias: profile?.objetivo_calorias ?? 0,
    proteina: profile?.objetivo_proteina ?? 0,
    carbos: profile?.objetivo_carbos ?? 0,
    grasas: profile?.objetivo_grasas ?? 0,
  };

  return (
    <Dashboard
      fecha={fecha}
      nombre={profile?.nombre ?? "Macrox"}
      pesoActual={profile?.peso_actual ?? null}
      pesoObjetivo={profile?.peso_objetivo ?? null}
      tipoDia={tipoDiaInicial}
      objetivos={objetivos}
    />
  );
}
