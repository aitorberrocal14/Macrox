export type TipoDia =
  | "fuerza"
  | "carrera"
  | "hiit"
  | "descanso_activo"
  | "descanso_total";

export type Toma = "desayuno" | "snack" | "comida" | "cena";

export type FuenteAlimento = "manual" | "open_food_facts" | "personalizado";

export type DiaSemana =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export type NivelActividad =
  | "sedentario"
  | "ligero"
  | "moderado"
  | "alto"
  | "muy_alto";

export type PrioridadSuplemento = "esencial" | "util" | "opcional";

export type Sexo = "masculino" | "femenino";

export const DIAS_SEMANA_LABEL: Record<DiaSemana, string> = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
};

export const NIVEL_ACTIVIDAD_LABEL: Record<NivelActividad, string> = {
  sedentario: "Sedentario",
  ligero: "Ligero",
  moderado: "Moderado",
  alto: "Alto",
  muy_alto: "Muy alto",
};

export interface Macros {
  calorias: number;
  proteina: number;
  carbos: number;
  grasas: number;
}

export interface ObjetivoTipoDia extends Macros {
  tipo_dia: TipoDia;
}

export const TIPOS_DIA_LABEL: Record<TipoDia, string> = {
  fuerza: "Fuerza",
  carrera: "Carrera",
  hiit: "HIIT",
  descanso_activo: "Descanso activo",
  descanso_total: "Descanso total",
};

export const TOMAS_LABEL: Record<Toma, string> = {
  desayuno: "Desayuno",
  snack: "Snack",
  comida: "Comida",
  cena: "Cena",
};

export const HORAS_DEFAULT: Record<Toma, string> = {
  desayuno: "07:00",
  snack: "10:30",
  comida: "17:00",
  cena: "20:30",
};
