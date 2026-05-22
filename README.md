<div align="center">

# Macrox

**Tracking nutricional y composición corporal — mobile-first, sin ruido.**

Una app personal para registrar comidas, controlar macros por tipo de día (fuerza, carrera, HIIT, descanso) y observar la evolución del peso. Construida sobre Next.js 14 y Supabase, empaquetable como APK Android con Capacitor.

[Stack](#stack) · [Setup](#setup) · [Roadmap](#roadmap) · [Filosofía](#filosof%C3%ADa)

</div>

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router, Server Actions) |
| Estilo | [Tailwind CSS](https://tailwindcss.com) con tema dark propio |
| Tipografía | DM Sans |
| Backend / Auth / DB | [Supabase](https://supabase.com) (Postgres + RLS + Auth) |
| Datos de alimentos | [Open Food Facts](https://world.openfoodfacts.org) |
| Escáner código de barras | [@capacitor-mlkit/barcode-scanning](https://github.com/capawesome-team/capacitor-mlkit) |
| Mobile wrapper | [Capacitor](https://capacitorjs.com) (Android) |
| Gráficas | Recharts (próxima fase) |

## Setup

### Requisitos

- Node 20+
- Una cuenta en [Supabase](https://supabase.com) (plan free vale)
- Para el build de Android: Android Studio + JDK 17

### 1. Clonar e instalar

```bash
git clone https://github.com/aitorberrocal14/Macrox.git
cd Macrox
npm install
```

### 2. Configurar Supabase

1. Crea un proyecto nuevo en Supabase.
2. En **SQL Editor** ejecuta, en orden:
   - [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) — schema base, RLS, triggers
   - [`supabase/migrations/0002_extend_perfil_y_planning.sql`](supabase/migrations/0002_extend_perfil_y_planning.sql) — perfil extendido, semana tipo, suplementos
3. En **Authentication → Providers → Email** habilita Email (puedes desactivar "Confirm email" en dev).

### 3. Variables de entorno

Copia el ejemplo y rellena con tus claves:

```bash
cp .env.local.example .env.local
```

`.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tu-anon-key>
NEXT_PUBLIC_OFF_BASE_URL=https://world.openfoodfacts.org
```

> El archivo `.env.local` está gitignorado. **Nunca lo subas.**

### 4. Arrancar en dev

```bash
npm run dev
```

Abre `http://localhost:3000`. La primera vez te redirige a `/login`; crea tu usuario desde el panel de Supabase (Auth → Users → Add user) y entra.

### 5. Build de Android (opcional)

```bash
npm run cap:add      # solo la primera vez
npm run cap:sync
npm run cap:open     # abre Android Studio
```

## Arquitectura

```
.
├── middleware.ts                # Auth gate + redirección a onboarding
├── src/
│   ├── app/
│   │   ├── login/               # Login (email + password)
│   │   ├── onboarding/          # Configuración inicial de perfil y objetivos
│   │   └── page.tsx             # Dashboard
│   ├── lib/
│   │   ├── supabase/            # Clients (browser, server, middleware)
│   │   ├── calc/                # Mifflin-St Jeor, TDEE, cálculo de macros
│   │   └── utils.ts
│   └── types/
│       ├── nutrition.ts         # Tipos de dominio
│       └── database.ts          # Tipos generados desde Supabase
├── supabase/
│   └── migrations/              # SQL idempotente y versionado
├── capacitor.config.ts          # Config del wrapper Android
└── tailwind.config.ts           # Tema (colores, tipografía, mobile-first)
```

### Principios

- **Multiusuario por diseño**. Cada usuario sólo ve y modifica sus propios datos. Aplicado vía Row Level Security en Postgres usando `auth.uid()` en cada policy.
- **Cero hardcoding**. Nombres, pesos, objetivos, horarios, supplementación: todo se lee de la base de datos del usuario autenticado.
- **Cálculos como utilidades puras**. La fórmula de Mifflin-St Jeor, el multiplicador por actividad, el reparto de macros y la regla de proteína mínima viven en [`src/lib/calc/macros.ts`](src/lib/calc/macros.ts) — sin estado, sin React, fácil de testear.
- **Mobile first**. Ancho máximo 430 px, `safe-top` / `safe-bottom` para notch, dark mode permanente.

## Roadmap

- [x] **Fase 1** — Setup Next.js + Tailwind + Supabase + Capacitor
- [x] **Fase 2** — Auth (login con email/password) + middleware con protección de rutas
- [x] **Fase 3** — Onboarding básico (datos personales, objetivos, horario de tomas)
- [x] **Fase 4** — Schema extendido: peso objetivo, % grasa, nivel de actividad, BMR/TDEE, semana tipo, suplementos
- [x] **Fase 5** — Calc utils para TDEE y macros
- [x] **Fase 6** — Onboarding productivo en 6 pasos con cálculo automático de macros
- [x] **Fase 7** — Dashboard dinámico con selector de tipo de día y registro diario
- [ ] **Fase 8** — Registro manual de alimentos por toma
- [ ] **Fase 9** — Búsqueda Open Food Facts + caché en Supabase
- [ ] **Fase 10** — Historial semanal y gráficas (Recharts)
- [ ] **Fase 11** — Escáner de código de barras (Capacitor + MLKit)
- [ ] **Fase 12** — PWA manifest + service worker
- [ ] **Fase 13** — Export APK debug y signed release

## Filosofía

Mantener cuatro reglas siempre presentes:

1. **La proteína nunca baja del objetivo base**, independientemente del tipo de día.
2. **Los macros se calculan sobre 100 g en crudo** — sin trucos de "porción cocinada".
3. **El peso se registra en ayunas por la mañana** y dispara la actualización automática de `peso_actual` vía trigger en Supabase.
4. **Row Level Security activo en todas las tablas, sin excepciones**, desde la primera migración.

## Licencia

Proyecto personal. Sin licencia abierta por ahora.

---

<div align="center">

Hecho por **Aitor Berrocal** · [Bercay Studio](https://bercay.studio)

</div>
