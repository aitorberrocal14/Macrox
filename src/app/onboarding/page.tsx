import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingForm from "./OnboardingForm";

export default async function OnboardingPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select(
      "nombre, peso_actual, altura, edad, objetivo_calorias, objetivo_proteina, objetivo_carbos, objetivo_grasas, hora_desayuno, hora_snack, hora_comida, hora_cena, onboarding_completo",
    )
    .eq("id", user!.id)
    .single();

  if (profile?.onboarding_completo) {
    redirect("/");
  }

  return (
    <main className="min-h-dvh px-6 py-8 safe-top safe-bottom">
      <div className="w-full max-w-mobile mx-auto flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Bienvenido
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Configura tu perfil
          </h1>
          <p className="text-sm text-text-secondary">
            Estos datos los puedes editar luego en ajustes.
          </p>
        </header>

        <OnboardingForm initial={profile ?? null} />
      </div>
    </main>
  );
}
