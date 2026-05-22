import { createClient } from "@/lib/supabase/server";
import { logoutAction } from "./actions";

export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select(
      "nombre, objetivo_calorias, objetivo_proteina, objetivo_carbos, objetivo_grasas",
    )
    .eq("id", user!.id)
    .single();

  return (
    <main className="min-h-dvh px-6 py-8 safe-top safe-bottom">
      <div className="w-full max-w-mobile mx-auto flex flex-col gap-6">
        <header className="flex items-center justify-between">
          <div className="flex flex-col">
            <p className="text-xs uppercase tracking-wider text-text-muted">
              Hola
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {profile?.nombre ?? "Macrox"}
            </h1>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-xs uppercase tracking-wider text-text-muted hover:text-text-primary"
            >
              Salir
            </button>
          </form>
        </header>

        <section className="card p-5 flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Objetivos diarios
          </p>
          <div className="grid grid-cols-4 gap-3">
            <Metric label="Kcal" value={profile?.objetivo_calorias ?? 0} />
            <Metric label="Prot" value={profile?.objetivo_proteina ?? 0} />
            <Metric label="Carb" value={profile?.objetivo_carbos ?? 0} />
            <Metric label="Gras" value={profile?.objetivo_grasas ?? 0} />
          </div>
        </section>

        <section className="card p-5 flex flex-col gap-2">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Próximo
          </p>
          <p className="text-sm text-text-secondary">
            Fase 4 — Registro diario y tomas.
          </p>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-lg font-semibold">{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-text-muted">
        {label}
      </span>
    </div>
  );
}
