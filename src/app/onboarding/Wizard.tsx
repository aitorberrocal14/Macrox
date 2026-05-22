"use client";

import { useMemo, useState, useTransition } from "react";
import {
  saveOnboardingAction,
  type OnboardingPayload,
} from "./actions";
import {
  calcBMR,
  calcMacros,
  calcTDEE,
  aplicarReglaProteinaMinima,
} from "@/lib/calc/macros";
import type {
  DiaSemana,
  NivelActividad,
  Sexo,
  TipoDia,
} from "@/types/nutrition";
import {
  DIAS_SEMANA_LABEL,
  NIVEL_ACTIVIDAD_LABEL,
  TIPOS_DIA_LABEL,
} from "@/types/nutrition";

interface FormState {
  nombre: string;
  sexo: Sexo;
  edad: string;
  altura: string;
  peso_actual: string;
  peso_objetivo: string;
  porcentaje_grasa_actual: string;
  porcentaje_grasa_objetivo: string;
  nivel_actividad: NivelActividad;
  deficit_porcentaje: string;
  objetivo_calorias: string;
  objetivo_proteina: string;
  objetivo_carbos: string;
  objetivo_grasas: string;
  macros_personalizados: boolean;
  hora_desayuno: string;
  hora_snack: string;
  hora_comida: string;
  hora_cena: string;
  semana_tipo: Record<DiaSemana, TipoDia>;
}

const DEFAULT_SEMANA: Record<DiaSemana, TipoDia> = {
  lunes: "fuerza",
  martes: "carrera",
  miercoles: "fuerza",
  jueves: "fuerza",
  viernes: "descanso_activo",
  sabado: "carrera",
  domingo: "hiit",
};

const TOTAL_STEPS = 6;

export default function OnboardingWizard({
  initialNombre,
}: {
  initialNombre: string;
}) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [data, setData] = useState<FormState>({
    nombre: initialNombre,
    sexo: "masculino",
    edad: "",
    altura: "",
    peso_actual: "",
    peso_objetivo: "",
    porcentaje_grasa_actual: "",
    porcentaje_grasa_objetivo: "",
    nivel_actividad: "moderado",
    deficit_porcentaje: "15",
    objetivo_calorias: "",
    objetivo_proteina: "",
    objetivo_carbos: "",
    objetivo_grasas: "",
    macros_personalizados: false,
    hora_desayuno: "07:00",
    hora_snack: "10:30",
    hora_comida: "17:00",
    hora_cena: "20:30",
    semana_tipo: { ...DEFAULT_SEMANA },
  });

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const calculo = useMemo(() => {
    const peso = Number(data.peso_actual);
    const altura = Number(data.altura);
    const edad = Number(data.edad);
    if (!peso || !altura || !edad) return null;

    const bmr = calcBMR({
      peso_kg: peso,
      altura_cm: altura,
      edad,
      sexo: data.sexo,
    });
    const tdee = calcTDEE(bmr, data.nivel_actividad);
    const macrosAuto = calcMacros({
      tdee,
      deficit_porcentaje: Number(data.deficit_porcentaje) || 0,
      peso_kg: peso,
      porcentaje_grasa: Number(data.porcentaje_grasa_actual) || null,
    });
    return { bmr, tdee, macrosAuto };
  }, [
    data.peso_actual,
    data.altura,
    data.edad,
    data.sexo,
    data.nivel_actividad,
    data.deficit_porcentaje,
    data.porcentaje_grasa_actual,
  ]);

  const goNext = () => {
    setError(null);
    if (step === 1) {
      if (!data.nombre.trim()) return setError("El nombre es obligatorio.");
      if (!data.edad || Number(data.edad) <= 0)
        return setError("Edad inválida.");
      if (!data.altura || Number(data.altura) <= 0)
        return setError("Altura inválida.");
      if (!data.peso_actual || Number(data.peso_actual) <= 0)
        return setError("Peso inválido.");
    }
    if (step === 4 && calculo && !data.macros_personalizados) {
      const final = aplicarReglaProteinaMinima(
        calculo.macrosAuto,
        calculo.macrosAuto.proteina,
      );
      setData((d) => ({
        ...d,
        objetivo_calorias: String(final.calorias),
        objetivo_proteina: String(final.proteina),
        objetivo_carbos: String(final.carbos),
        objetivo_grasas: String(final.grasas),
      }));
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const goBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = () => {
    if (!calculo) {
      setError("Faltan datos para calcular tus objetivos.");
      return;
    }

    const payload: OnboardingPayload = {
      nombre: data.nombre.trim(),
      sexo: data.sexo,
      edad: Number(data.edad),
      altura: Number(data.altura),
      peso_actual: Number(data.peso_actual),
      peso_objetivo: data.peso_objetivo ? Number(data.peso_objetivo) : null,
      porcentaje_grasa_actual: data.porcentaje_grasa_actual
        ? Number(data.porcentaje_grasa_actual)
        : null,
      porcentaje_grasa_objetivo: data.porcentaje_grasa_objetivo
        ? Number(data.porcentaje_grasa_objetivo)
        : null,
      nivel_actividad: data.nivel_actividad,
      metabolismo_basal_kcal: calculo.bmr,
      tdee_kcal: calculo.tdee,
      deficit_porcentaje: Number(data.deficit_porcentaje),
      objetivo_calorias: Number(data.objetivo_calorias),
      objetivo_proteina: Number(data.objetivo_proteina),
      objetivo_carbos: Number(data.objetivo_carbos),
      objetivo_grasas: Number(data.objetivo_grasas),
      hora_desayuno: data.hora_desayuno,
      hora_snack: data.hora_snack,
      hora_comida: data.hora_comida,
      hora_cena: data.hora_cena,
      semana_tipo: data.semana_tipo,
    };

    startTransition(async () => {
      const res = await saveOnboardingAction(payload);
      if (res?.error) setError(res.error);
    });
  };

  return (
    <main className="min-h-dvh flex flex-col safe-top safe-bottom">
      <div className="w-full max-w-mobile mx-auto flex-1 flex flex-col px-6 py-6 gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-text-muted">
            <span>Paso {step} de {TOTAL_STEPS}</span>
            <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
          </div>
          <div className="h-1 rounded-full bg-surface-2 overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </header>

        <div className="flex-1 flex flex-col gap-6">
          {step === 1 && (
            <StepPersonal data={data} update={update} />
          )}
          {step === 2 && (
            <StepObjetivo data={data} update={update} />
          )}
          {step === 3 && (
            <StepActividad data={data} update={update} calculo={calculo} />
          )}
          {step === 4 && (
            <StepMacros
              data={data}
              update={update}
              calculo={calculo}
            />
          )}
          {step === 5 && (
            <StepHorario data={data} update={update} />
          )}
          {step === 6 && (
            <StepSemanaTipo data={data} update={update} />
          )}
        </div>

        {error ? (
          <p className="text-danger text-sm">{error}</p>
        ) : null}

        <div className="flex gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="flex-1 h-12 rounded-xl border border-border text-text-secondary hover:text-text-primary"
            >
              Atrás
            </button>
          ) : null}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={goNext}
              className="flex-1 h-12 rounded-xl bg-accent text-bg font-semibold hover:bg-accent-hover"
            >
              Siguiente
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="flex-1 h-12 rounded-xl bg-accent text-bg font-semibold hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? "Guardando…" : "Finalizar"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

type StepProps = {
  data: FormState;
  update: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
};

type CalculoT = {
  bmr: number;
  tdee: number;
  macrosAuto: {
    calorias: number;
    proteina: number;
    carbos: number;
    grasas: number;
  };
} | null;

const inputCls =
  "h-11 px-3 rounded-xl bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent w-full";

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-wider text-text-muted">
        {label}
      </span>
      {children}
      {hint ? <span className="text-xs text-text-muted">{hint}</span> : null}
    </label>
  );
}

function StepPersonal({ data, update }: StepProps) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tus datos</h1>
        <p className="text-sm text-text-secondary mt-1">
          Lo básico para calcular tu metabolismo.
        </p>
      </div>

      <Field label="Nombre">
        <input
          type="text"
          value={data.nombre}
          onChange={(e) => update("nombre", e.target.value)}
          className={inputCls}
        />
      </Field>

      <Field label="Sexo">
        <div className="grid grid-cols-2 gap-2">
          {(["masculino", "femenino"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => update("sexo", s)}
              className={
                "h-11 rounded-xl border " +
                (data.sexo === s
                  ? "bg-accent text-bg border-accent font-medium"
                  : "border-border text-text-secondary")
              }
            >
              {s === "masculino" ? "Hombre" : "Mujer"}
            </button>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="Edad">
          <input
            type="number"
            inputMode="numeric"
            value={data.edad}
            onChange={(e) => update("edad", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Altura (cm)">
          <input
            type="number"
            inputMode="decimal"
            value={data.altura}
            onChange={(e) => update("altura", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Peso (kg)">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={data.peso_actual}
            onChange={(e) => update("peso_actual", e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>
    </section>
  );
}

function StepObjetivo({ data, update }: StepProps) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tu objetivo</h1>
        <p className="text-sm text-text-secondary mt-1">
          Opcional, pero ayuda a personalizar tu plan.
        </p>
      </div>

      <Field label="Peso objetivo (kg)" hint="A dónde quieres llegar.">
        <input
          type="number"
          step="0.1"
          inputMode="decimal"
          value={data.peso_objetivo}
          onChange={(e) => update("peso_objetivo", e.target.value)}
          className={inputCls}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="% Grasa actual">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={data.porcentaje_grasa_actual}
            onChange={(e) =>
              update("porcentaje_grasa_actual", e.target.value)
            }
            className={inputCls}
          />
        </Field>
        <Field label="% Grasa objetivo">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={data.porcentaje_grasa_objetivo}
            onChange={(e) =>
              update("porcentaje_grasa_objetivo", e.target.value)
            }
            className={inputCls}
          />
        </Field>
      </div>

      <p className="text-xs text-text-muted">
        El % de grasa lo usaremos para estimar tu masa magra y calcular la
        proteína sobre ella.
      </p>
    </section>
  );
}

function StepActividad({
  data,
  update,
  calculo,
}: StepProps & { calculo: CalculoT }) {
  const niveles: { value: NivelActividad; desc: string }[] = [
    { value: "sedentario", desc: "Trabajo de oficina, sin ejercicio." },
    { value: "ligero", desc: "Ejercicio ligero 1-3 días/semana." },
    { value: "moderado", desc: "Ejercicio 3-5 días/semana." },
    { value: "alto", desc: "Ejercicio intenso 6-7 días/semana." },
    { value: "muy_alto", desc: "Atleta, dos sesiones al día." },
  ];

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Nivel de actividad
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Cuanto más te muevas, más calorías quemas.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {niveles.map((n) => (
          <button
            key={n.value}
            type="button"
            onClick={() => update("nivel_actividad", n.value)}
            className={
              "text-left p-4 rounded-xl border " +
              (data.nivel_actividad === n.value
                ? "border-accent bg-accent/10"
                : "border-border")
            }
          >
            <div className="font-medium">{NIVEL_ACTIVIDAD_LABEL[n.value]}</div>
            <div className="text-xs text-text-muted mt-0.5">{n.desc}</div>
          </button>
        ))}
      </div>

      {calculo ? (
        <div className="card p-4 flex flex-col gap-1">
          <p className="text-xs uppercase tracking-wider text-text-muted">
            Estimación
          </p>
          <p className="text-sm">
            BMR: <span className="font-medium">{calculo.bmr} kcal</span> · TDEE:{" "}
            <span className="font-medium">{calculo.tdee} kcal</span>
          </p>
        </div>
      ) : null}
    </section>
  );
}

function StepMacros({
  data,
  update,
  calculo,
}: StepProps & { calculo: CalculoT }) {
  const auto = calculo?.macrosAuto;
  const usingAuto = !data.macros_personalizados && auto;

  const valor = (key: "calorias" | "proteina" | "carbos" | "grasas") => {
    if (usingAuto && auto) return String(auto[key]);
    return data[
      `objetivo_${key === "calorias" ? "calorias" : key === "proteina" ? "proteina" : key === "carbos" ? "carbos" : "grasas"}` as const
    ];
  };

  const setManual = (
    key: "calorias" | "proteina" | "carbos" | "grasas",
    v: string,
  ) => {
    const field =
      key === "calorias"
        ? "objetivo_calorias"
        : key === "proteina"
        ? "objetivo_proteina"
        : key === "carbos"
        ? "objetivo_carbos"
        : "objetivo_grasas";
    update(field, v);
  };

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Tus macros diarios
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Calculados sobre tu TDEE con el déficit que elijas.
        </p>
      </div>

      <Field label="Déficit %" hint="15% recomendado para recomposición.">
        <input
          type="number"
          inputMode="decimal"
          value={data.deficit_porcentaje}
          onChange={(e) => update("deficit_porcentaje", e.target.value)}
          className={inputCls}
        />
      </Field>

      <div className="card p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-text-muted">
            Modo
          </span>
          <button
            type="button"
            onClick={() =>
              update("macros_personalizados", !data.macros_personalizados)
            }
            className="text-xs text-accent"
          >
            {data.macros_personalizados ? "Usar auto" : "Personalizar"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Calorías">
            <input
              type="number"
              inputMode="numeric"
              value={valor("calorias")}
              onChange={(e) => setManual("calorias", e.target.value)}
              disabled={!data.macros_personalizados}
              className={inputCls + " disabled:opacity-70"}
            />
          </Field>
          <Field label="Proteína (g)">
            <input
              type="number"
              inputMode="numeric"
              value={valor("proteina")}
              onChange={(e) => setManual("proteina", e.target.value)}
              disabled={!data.macros_personalizados}
              className={inputCls + " disabled:opacity-70"}
            />
          </Field>
          <Field label="Carbos (g)">
            <input
              type="number"
              inputMode="numeric"
              value={valor("carbos")}
              onChange={(e) => setManual("carbos", e.target.value)}
              disabled={!data.macros_personalizados}
              className={inputCls + " disabled:opacity-70"}
            />
          </Field>
          <Field label="Grasas (g)">
            <input
              type="number"
              inputMode="numeric"
              value={valor("grasas")}
              onChange={(e) => setManual("grasas", e.target.value)}
              disabled={!data.macros_personalizados}
              className={inputCls + " disabled:opacity-70"}
            />
          </Field>
        </div>
      </div>
    </section>
  );
}

function StepHorario({ data, update }: StepProps) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Horario de tomas
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Cuándo sueles comer cada una de las 4 tomas.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Desayuno">
          <input
            type="time"
            value={data.hora_desayuno}
            onChange={(e) => update("hora_desayuno", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Snack">
          <input
            type="time"
            value={data.hora_snack}
            onChange={(e) => update("hora_snack", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Comida">
          <input
            type="time"
            value={data.hora_comida}
            onChange={(e) => update("hora_comida", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Cena">
          <input
            type="time"
            value={data.hora_cena}
            onChange={(e) => update("hora_cena", e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>
    </section>
  );
}

function StepSemanaTipo({ data, update }: StepProps) {
  const tipos: TipoDia[] = [
    "fuerza",
    "carrera",
    "hiit",
    "descanso_activo",
    "descanso_total",
  ];
  const dias = Object.keys(data.semana_tipo) as DiaSemana[];

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Semana tipo</h1>
        <p className="text-sm text-text-secondary mt-1">
          Tipo de día por defecto para cada día. Lo puedes cambiar en el
          dashboard.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {dias.map((d) => (
          <div
            key={d}
            className="flex items-center gap-3 p-3 rounded-xl border border-border"
          >
            <span className="w-24 text-sm">{DIAS_SEMANA_LABEL[d]}</span>
            <select
              value={data.semana_tipo[d]}
              onChange={(e) =>
                update("semana_tipo", {
                  ...data.semana_tipo,
                  [d]: e.target.value as TipoDia,
                })
              }
              className="flex-1 h-10 px-2 rounded-lg bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent"
            >
              {tipos.map((t) => (
                <option key={t} value={t}>
                  {TIPOS_DIA_LABEL[t]}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}
