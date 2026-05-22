"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { logoutAction, setTipoDiaAction } from "./actions";
import type { TipoDia } from "@/types/nutrition";
import { TIPOS_DIA_LABEL } from "@/types/nutrition";

const TIPOS: TipoDia[] = [
  "fuerza",
  "carrera",
  "hiit",
  "descanso_activo",
  "descanso_total",
];

interface Macros {
  calorias: number;
  proteina: number;
  carbos: number;
  grasas: number;
}

export default function Dashboard({
  fecha,
  nombre,
  pesoActual,
  pesoObjetivo,
  tipoDia: tipoDiaInicial,
  objetivos,
  consumido,
}: {
  fecha: string;
  nombre: string;
  pesoActual: number | null;
  pesoObjetivo: number | null;
  tipoDia: TipoDia;
  objetivos: Macros;
  consumido: Macros;
}) {
  const [tipoDia, setTipoDia] = useState<TipoDia>(tipoDiaInicial);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSelect = (t: TipoDia) => {
    if (t === tipoDia) return;
    const prev = tipoDia;
    setTipoDia(t);
    setError(null);
    startTransition(async () => {
      const res = await setTipoDiaAction(fecha, t);
      if (res.error) {
        setTipoDia(prev);
        setError(res.error);
      }
    });
  };

  const fechaLegible = new Date(fecha + "T00:00:00").toLocaleDateString(
    "es-ES",
    { weekday: "long", day: "numeric", month: "long" },
  );

  const restante = {
    calorias: Math.max(objetivos.calorias - consumido.calorias, 0),
    proteina: Math.max(objetivos.proteina - consumido.proteina, 0),
    carbos: Math.max(objetivos.carbos - consumido.carbos, 0),
    grasas: Math.max(objetivos.grasas - consumido.grasas, 0),
  };

  return (
    <main className="min-h-dvh px-6 py-6 safe-top safe-bottom">
      <div className="w-full max-w-mobile mx-auto flex flex-col gap-6">
        <header className="flex items-start justify-between">
          <div className="flex flex-col">
            <p className="text-xs uppercase tracking-wider text-text-muted capitalize">
              {fechaLegible}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Hola, {nombre}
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

        <section className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Hoy entreno…
          </p>
          <div className="grid grid-cols-2 gap-2">
            {TIPOS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleSelect(t)}
                disabled={isPending}
                className={
                  "h-11 rounded-xl text-sm font-medium border transition " +
                  (tipoDia === t
                    ? "bg-accent text-bg border-accent"
                    : "bg-surface border-border text-text-secondary hover:text-text-primary")
                }
              >
                {TIPOS_DIA_LABEL[t]}
              </button>
            ))}
          </div>
          {error ? <p className="text-danger text-sm">{error}</p> : null}
        </section>

        <section className="card p-5 flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <p className="text-xs uppercase tracking-wider text-text-muted">
              Macros · {TIPOS_DIA_LABEL[tipoDia]}
            </p>
            <p className="text-xs text-text-muted">
              Restan {Math.round(restante.calorias)} kcal
            </p>
          </div>
          <MacroRow
            label="Calorías"
            current={consumido.calorias}
            goal={objetivos.calorias}
            unit="kcal"
            color="accent"
          />
          <MacroRow
            label="Proteína"
            current={consumido.proteina}
            goal={objetivos.proteina}
            unit="g"
            color="secondary"
          />
          <MacroRow
            label="Carbos"
            current={consumido.carbos}
            goal={objetivos.carbos}
            unit="g"
            color="accent"
          />
          <MacroRow
            label="Grasas"
            current={consumido.grasas}
            goal={objetivos.grasas}
            unit="g"
            color="grasas"
          />
        </section>

        <Link
          href="/diario"
          className="h-12 rounded-xl bg-accent text-bg font-semibold flex items-center justify-center hover:bg-accent-hover"
        >
          Registrar comida →
        </Link>

        <section className="card p-5 flex flex-col gap-2">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Peso
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold">
              {pesoActual != null ? pesoActual.toFixed(1) : "—"}
            </span>
            <span className="text-text-secondary text-sm">kg</span>
            {pesoObjetivo != null ? (
              <span className="ml-auto text-xs text-text-muted">
                → {pesoObjetivo.toFixed(1)} kg
              </span>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

function MacroRow({
  label,
  current,
  goal,
  unit,
  color,
}: {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: "accent" | "secondary" | "grasas";
}) {
  const pct = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  const barCls =
    color === "accent"
      ? "bg-accent"
      : color === "secondary"
      ? "bg-secondary"
      : "bg-grasas";
  const textCls =
    color === "accent"
      ? "text-accent"
      : color === "secondary"
      ? "text-secondary"
      : "text-grasas";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-text-secondary">{label}</span>
        <span className="text-text-muted text-xs">
          <span className={textCls}>{Math.round(current)}</span>
          {" / "}
          {Math.round(goal)} {unit}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
        <div
          className={"h-full " + barCls + " transition-all"}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
