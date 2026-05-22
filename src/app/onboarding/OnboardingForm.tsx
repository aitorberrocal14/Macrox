"use client";

import { useFormState, useFormStatus } from "react-dom";
import { saveOnboardingAction } from "./actions";

type Initial = {
  nombre: string | null;
  peso_actual: number | null;
  altura: number | null;
  edad: number | null;
  objetivo_calorias: number;
  objetivo_proteina: number;
  objetivo_carbos: number;
  objetivo_grasas: number;
  hora_desayuno: string;
  hora_snack: string;
  hora_comida: string;
  hora_cena: string;
} | null;

const initialState: { error: string | null } = { error: null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-12 rounded-xl bg-accent text-bg font-semibold hover:bg-accent-hover disabled:opacity-60 disabled:cursor-not-allowed transition"
    >
      {pending ? "Guardando…" : "Empezar"}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wider text-text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "h-11 px-3 rounded-xl bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent";

export default function OnboardingForm({ initial }: { initial: Initial }) {
  const [state, formAction] = useFormState(saveOnboardingAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-sm font-medium text-text-secondary">
          Datos personales
        </h2>

        <Field label="Nombre">
          <input
            name="nombre"
            type="text"
            required
            defaultValue={initial?.nombre ?? ""}
            className={inputCls}
          />
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Peso (kg)">
            <input
              name="peso"
              type="number"
              step="0.1"
              inputMode="decimal"
              defaultValue={initial?.peso_actual ?? ""}
              className={inputCls}
            />
          </Field>
          <Field label="Altura (cm)">
            <input
              name="altura"
              type="number"
              step="0.1"
              inputMode="decimal"
              defaultValue={initial?.altura ?? ""}
              className={inputCls}
            />
          </Field>
          <Field label="Edad">
            <input
              name="edad"
              type="number"
              inputMode="numeric"
              defaultValue={initial?.edad ?? ""}
              className={inputCls}
            />
          </Field>
        </div>
      </section>

      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-sm font-medium text-text-secondary">
          Objetivos diarios
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Calorías">
            <input
              name="calorias"
              type="number"
              inputMode="numeric"
              required
              defaultValue={initial?.objetivo_calorias ?? 2062}
              className={inputCls}
            />
          </Field>
          <Field label="Proteína (g)">
            <input
              name="proteina"
              type="number"
              inputMode="numeric"
              required
              defaultValue={initial?.objetivo_proteina ?? 175}
              className={inputCls}
            />
          </Field>
          <Field label="Carbos (g)">
            <input
              name="carbos"
              type="number"
              inputMode="numeric"
              required
              defaultValue={initial?.objetivo_carbos ?? 230}
              className={inputCls}
            />
          </Field>
          <Field label="Grasas (g)">
            <input
              name="grasas"
              type="number"
              inputMode="numeric"
              required
              defaultValue={initial?.objetivo_grasas ?? 50}
              className={inputCls}
            />
          </Field>
        </div>
        <p className="text-xs text-text-muted">
          Más adelante podrás definir objetivos distintos por tipo de día
          (fuerza, carrera, descanso…). Ahora se aplican los mismos a todos.
        </p>
      </section>

      <section className="card p-5 flex flex-col gap-4">
        <h2 className="text-sm font-medium text-text-secondary">
          Horas de las tomas
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Desayuno">
            <input
              name="hora_desayuno"
              type="time"
              defaultValue={initial?.hora_desayuno ?? "07:00"}
              className={inputCls}
            />
          </Field>
          <Field label="Snack">
            <input
              name="hora_snack"
              type="time"
              defaultValue={initial?.hora_snack ?? "10:30"}
              className={inputCls}
            />
          </Field>
          <Field label="Comida">
            <input
              name="hora_comida"
              type="time"
              defaultValue={initial?.hora_comida ?? "17:00"}
              className={inputCls}
            />
          </Field>
          <Field label="Cena">
            <input
              name="hora_cena"
              type="time"
              defaultValue={initial?.hora_cena ?? "20:30"}
              className={inputCls}
            />
          </Field>
        </div>
      </section>

      {state.error ? (
        <p className="text-danger text-sm">{state.error}</p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
