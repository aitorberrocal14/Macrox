import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingWizard from "./Wizard";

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
    .select("nombre, onboarding_completo")
    .eq("id", user!.id)
    .single();

  if (profile?.onboarding_completo) {
    redirect("/");
  }

  return <OnboardingWizard initialNombre={profile?.nombre ?? ""} />;
}
