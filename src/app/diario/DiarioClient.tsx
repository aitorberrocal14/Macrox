"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  addAlimentoAction,
  deleteAlimentoAction,
  type AlimentoInput,
} from "./actions";
import type { TomaData } from "./page";
import type { Toma } from "@/types/nutrition";
import { TOMAS_LABEL } from "@/types/nutrition";

export default function DiarioClient({ tomas }: { tomas: TomaData[] }) {
  const [adding, setAdding] = useState<Toma | null>(null);

  return (
    <main className="min-h-dvh px-6 py-6 safe-top safe-bottom">
      <div className="w-full max-w-mobile mx-auto flex flex-col gap-5">
        <header className="flex items-center justify-between">
          <div className="flex flex-col">
            <p className="text-xs uppercase tracking-wider text-text-muted">
              Diario
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">Hoy</h1>
          </div>
          <Link
            href="/"
            className="text-xs uppercase tracking-wider text-text-muted hover:text-text-primary"
          >
            ← Volver
          </Link>
        </header>

        <div className="flex flex-col gap-4">
          {tomas.map((t) => (
            <TomaCard
              key={t.toma}
              data={t}
              onAdd={() => setAdding(t.toma)}
            />
          ))}
        </div>
      </div>

      {adding ? (
        <AddSheet toma={adding} onClose={() => setAdding(null)} />
      ) : null}
    </main>
  );
}

function TomaCard({
  data,
  onAdd,
}: {
  data: TomaData;
  onAdd: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const total = data.alimentos.reduce(
    (acc, a) => ({
      kcal: acc.kcal + a.calorias,
      p: acc.p + a.proteina,
      c: acc.c + a.carbos,
      g: acc.g + a.grasas,
    }),
    { kcal: 0, p: 0, c: 0, g: 0 },
  );

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteAlimentoAction(id);
    });
  };

  return (
    <section className="card p-4 flex flex-col gap-3">
      <header className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-medium">{TOMAS_LABEL[data.toma]}</h2>
          {data.hora ? (
            <span className="text-xs text-text-muted">{data.hora}</span>
          ) : null}
        </div>
        <span className="text-sm text-text-secondary">
          {Math.round(total.kcal)} kcal
        </span>
      </header>

      {data.alimentos.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border/60">
          {data.alimentos.map((a) => (
            <li
              key={a.id}
              className="flex items-center justify-between py-2.5"
            >
              <div className="flex flex-col">
                <span className="text-sm">{a.nombre}</span>
                <span className="text-xs text-text-muted">
                  {a.cantidad_g} g · {Math.round(a.calorias)} kcal · P{" "}
                  {Math.round(a.proteina)} · C {Math.round(a.carbos)} · G{" "}
                  {Math.round(a.grasas)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(a.id)}
                disabled={isPending}
                className="text-xs text-text-muted hover:text-danger disabled:opacity-40"
                aria-label="Eliminar"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-text-muted">Sin alimentos todavía.</p>
      )}

      <button
        type="button"
        onClick={onAdd}
        className="h-10 rounded-xl border border-dashed border-border text-sm text-text-secondary hover:text-text-primary hover:border-accent"
      >
        + Añadir alimento
      </button>
    </section>
  );
}

function AddSheet({ toma, onClose }: { toma: Toma; onClose: () => void }) {
  const [nombre, setNombre] = useState("");
  const [cantidad, setCantidad] = useState("100");
  const [kcal100, setKcal100] = useState("");
  const [p100, setP100] = useState("");
  const [c100, setC100] = useState("");
  const [g100, setG100] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const factor = (Number(cantidad) || 0) / 100;
  const preview = {
    kcal: Math.round((Number(kcal100) || 0) * factor),
    p: Math.round((Number(p100) || 0) * factor * 10) / 10,
    c: Math.round((Number(c100) || 0) * factor * 10) / 10,
    g: Math.round((Number(g100) || 0) * factor * 10) / 10,
  };

  const handleSubmit = () => {
    setError(null);
    if (!nombre.trim()) return setError("Nombre obligatorio.");
    const cantNum = Number(cantidad);
    if (!cantNum || cantNum <= 0) return setError("Cantidad inválida.");

    const payload: AlimentoInput = {
      nombre,
      cantidad_g: cantNum,
      calorias_100g: Number(kcal100) || 0,
      proteina_100g: Number(p100) || 0,
      carbos_100g: Number(c100) || 0,
      grasas_100g: Number(g100) || 0,
    };

    startTransition(async () => {
      const res = await addAlimentoAction(toma, payload);
      if (res.error) setError(res.error);
      else onClose();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-mobile bg-surface border-t border-border rounded-t-2xl px-6 pt-5 pb-8 safe-bottom flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Añadir a {TOMAS_LABEL[toma]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-text-primary"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase tracking-wider text-text-muted">
            Nombre
          </span>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Pollo a la plancha"
            className={inputCls}
            autoFocus
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase tracking-wider text-text-muted">
            Cantidad (g)
          </span>
          <input
            type="number"
            inputMode="decimal"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            className={inputCls}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <Mini label="Kcal / 100g" value={kcal100} onChange={setKcal100} />
          <Mini label="Prot / 100g" value={p100} onChange={setP100} />
          <Mini label="Carb / 100g" value={c100} onChange={setC100} />
          <Mini label="Gras / 100g" value={g100} onChange={setG100} />
        </div>

        <div className="bg-surface-2 rounded-xl px-4 py-3 flex items-center justify-between text-sm">
          <span className="text-text-muted">Total para esta cantidad</span>
          <span className="font-medium">
            {preview.kcal} kcal · P {preview.p} · C {preview.c} · G {preview.g}
          </span>
        </div>

        {error ? <p className="text-danger text-sm">{error}</p> : null}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="h-12 rounded-xl bg-accent text-bg font-semibold hover:bg-accent-hover disabled:opacity-60"
        >
          {isPending ? "Guardando…" : "Añadir"}
        </button>
      </div>
    </div>
  );
}

const inputCls =
  "h-11 px-3 rounded-xl bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent";

function Mini({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <input
        type="number"
        step="0.1"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </label>
  );
}
