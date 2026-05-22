"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { TipoDia } from "@/types/nutrition";

export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function setTipoDiaAction(
  fecha: string,
  tipo_dia: TipoDia,
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "No hay sesión." };

  const { error } = await supabase
    .from("registros_diarios")
    .upsert(
      { user_id: user.id, fecha, tipo_dia },
      { onConflict: "user_id,fecha" },
    );

  if (error) return { error: error.message };

  revalidatePath("/");
  return { error: null };
}
