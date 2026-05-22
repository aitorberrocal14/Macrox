import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayMadrid } from "@/lib/utils";
import type { Toma } from "@/types/nutrition";
import DiarioClient from "./DiarioClient";

const TOMAS: Toma[] = ["desayuno", "snack", "comida", "cena"];

export interface AlimentoRow {
  id: string;
  nombre: string;
  cantidad_g: number;
  calorias: number;
  proteina: number;
  carbos: number;
  grasas: number;
}

export interface TomaData {
  toma: Toma;
  hora: string | null;
  alimentos: AlimentoRow[];
}

export default async function DiarioPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const fecha = todayMadrid();

  const { data: registro } = await supabase
    .from("registros_diarios")
    .select("id")
    .eq("user_id", user.id)
    .eq("fecha", fecha)
    .maybeSingle();

  let comidasPorToma: Record<Toma, TomaData> = TOMAS.reduce(
    (acc, t) => ({ ...acc, [t]: { toma: t, hora: null, alimentos: [] } }),
    {} as Record<Toma, TomaData>,
  );

  if (registro) {
    const { data: comidas } = await supabase
      .from("comidas")
      .select(
        "id, toma, hora, alimentos_comida(id, nombre, cantidad_g, calorias, proteina, carbos, grasas)",
      )
      .eq("registro_id", registro.id);

    if (comidas) {
      for (const c of comidas as Array<{
        toma: Toma;
        hora: string | null;
        alimentos_comida: AlimentoRow[] | null;
      }>) {
        comidasPorToma[c.toma] = {
          toma: c.toma,
          hora: c.hora,
          alimentos: (c.alimentos_comida ?? []).slice().sort((a, b) =>
            a.nombre.localeCompare(b.nombre),
          ),
        };
      }
    }
  }

  const { data: userRow } = await supabase
    .from("users")
    .select("hora_desayuno, hora_snack, hora_comida, hora_cena")
    .eq("id", user.id)
    .single();

  const horasDefault: Record<Toma, string> = {
    desayuno: userRow?.hora_desayuno ?? "07:00",
    snack: userRow?.hora_snack ?? "10:30",
    comida: userRow?.hora_comida ?? "17:00",
    cena: userRow?.hora_cena ?? "20:30",
  };

  for (const t of TOMAS) {
    if (!comidasPorToma[t].hora) comidasPorToma[t].hora = horasDefault[t];
  }

  return <DiarioClient tomas={TOMAS.map((t) => comidasPorToma[t])} />;
}
