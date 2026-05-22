import type { NivelActividad } from "@/types/nutrition";

export const ACTIVIDAD_MULTIPLICADOR: Record<NivelActividad, number> = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
  alto: 1.725,
  muy_alto: 1.9,
};

export interface MifflinInput {
  peso_kg: number;
  altura_cm: number;
  edad: number;
  sexo: "masculino" | "femenino";
}

export function calcBMR({ peso_kg, altura_cm, edad, sexo }: MifflinInput): number {
  const base = 10 * peso_kg + 6.25 * altura_cm - 5 * edad;
  const sexoOffset = sexo === "masculino" ? 5 : -161;
  return Math.round(base + sexoOffset);
}

export function calcTDEE(bmr: number, nivel: NivelActividad): number {
  return Math.round(bmr * ACTIVIDAD_MULTIPLICADOR[nivel]);
}

export interface MacrosCalcInput {
  tdee: number;
  deficit_porcentaje: number;
  peso_kg: number;
  porcentaje_grasa: number | null;
}

export interface MacrosCalculados {
  calorias: number;
  proteina: number;
  carbos: number;
  grasas: number;
}

const KCAL_PROT = 4;
const KCAL_CARB = 4;
const KCAL_GRAS = 9;

export function calcMacros({
  tdee,
  deficit_porcentaje,
  peso_kg,
  porcentaje_grasa,
}: MacrosCalcInput): MacrosCalculados {
  const calorias = Math.round(tdee * (1 - deficit_porcentaje / 100));

  const masa_magra_kg =
    porcentaje_grasa != null && porcentaje_grasa > 0
      ? peso_kg * (1 - porcentaje_grasa / 100)
      : peso_kg * 0.8;

  const proteina = Math.round(masa_magra_kg * 2.5);
  const grasas = Math.max(Math.round(peso_kg * 0.65), 40);

  const kcal_pg = proteina * KCAL_PROT + grasas * KCAL_GRAS;
  const carbos = Math.max(Math.round((calorias - kcal_pg) / KCAL_CARB), 0);

  return { calorias, proteina, carbos, grasas };
}

export function aplicarReglaProteinaMinima(
  macros: MacrosCalculados,
  proteinaBase: number,
): MacrosCalculados {
  if (macros.proteina >= proteinaBase) return macros;
  return { ...macros, proteina: proteinaBase };
}
