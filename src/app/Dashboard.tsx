"use client";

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
}: {
  fecha: string;
  nombre: string;
  pesoActual: number | null;
  pesoObjetivo: number | null;
  tipoDia: TipoDia;
  objetivos: Macros;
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
              Objetivos del día
            </p>
            <p className="text-xs text-text-muted">
              {TIPOS_DIA_LABEL[tipoDia]}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <Metric label="Kcal" value={objetivos.calorias} accent="accent" />
            <Metric
              label="Prot"
              value={objetivos.proteina}
              accent="secondary"
            />
            <Metric label="Carb" value={objetivos.carbos} accent="accent" />
            <Metric label="Gras" value={objetivos.grasas} accent="grasas" />
          </div>
        </section>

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

        <section className="card p-5 flex flex-col gap-2">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Próximo
          </p>
          <p className="text-sm text-text-secondary">
            Fase 8 — Registro de alimentos por toma.
          </p>
        </section>
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "accent" | "secondary" | "grasas";
}) {
  const accentCls =
    accent === "accent"
      ? "text-accent"
      : accent === "secondary"
      ? "text-secondary"
      : "text-grasas";
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={"text-lg font-semibold " + accentCls}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-text-muted">
        {label}
      </span>
    </div>
  );
}
