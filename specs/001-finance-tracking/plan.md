# Plan técnico — Spec 001 Fase 0 (Fundación)

> **Estado:** `ACTIVA`
> **Spec:** [spec.md](./spec.md) · **Dominio:** [movements.md](./movements.md) · **Fase 1:** [phase-1-design.md](./phase-1-design.md)
> **Constitución:** [docs/constitution.md](../../docs/constitution.md)

## Objetivo del plan

Describir **cómo** implementar los entregables de Fase 0 (#4, #5, #6) sobre el monorepo existente, respetando la constitución y dejando preparada la estructura para Fase 1 (RF-6 a RF-11) sin implementarla aún.

**Alcance Fase 0:** gobernanza operativa, tipos base, tests bootstrap, endurecimiento multi-tenant en consultas, sin cambios de esquema ni features de moneda/ahorros.

---

## 1. Estructura de módulos

### 1.1 Vista general del monorepo

```
Control-de-gastos/
├── docs/
│   └── constitution.md              # Principios innegociables
├── specs/
│   ├── README.md                      # Gobernanza de specs
│   └── 001-finance-tracking/
│       ├── spec.md
│       ├── movements.md
│       ├── phase-1-design.md
│       └── plan.md                    # Este documento
├── back/                              # API Express + Sequelize
│   ├── v1/routes/                     # Capa HTTP (delgada)
│   ├── controllers/                   # Orquestación req/res
│   ├── services/                      # Lógica de negocio ★
│   ├── helpers/                       # Validaciones, auth, paginación
│   ├── models/                        # Entidades Sequelize
│   ├── migrations/                      # Cambios de esquema (Fase 1+)
│   ├── seeders/                       # Catálogos compartidos (Fase 1+)
│   └── __tests__/                     # Tests de services/helpers ★ Fase 0
├── front/                             # React + Vite
│   ├── src/
│   │   ├── pages/                     # Rutas (.jsx existente; .tsx nuevos)
│   │   ├── components/                # Presentación
│   │   ├── hooks/                     # Lógica de UI reutilizable ★
│   │   ├── services/                  # Clientes API
│   │   ├── helpers/                   # Validaciones cliente ★
│   │   └── types/                     # Contratos TS ★ Fase 0
│   └── __tests__/                     # Tests de helpers/hooks ★ Fase 0
└── package.json                       # Script unificado `pnpm test` ★ Fase 0
```

**RF cubiertos:** RF-14 (lógica en services/hooks), RF-4/RF-5 (types/), RF-1/RF-2 (specs/)

---

### 1.2 Backend — módulos por dominio

| Módulo | Ubicación | Responsabilidad | Fase | RF |
|--------|-----------|-----------------|------|-----|
| **Movements** | `services/movements.js` | CRUD, balance, stats, histórico | Existente + endurecer tenancy | RF-2, RF-17 |
| **Validations** | `helpers/validations.js` | Reglas de entrada movimientos/usuarios | Existente + test | RF-13, RF-14 |
| **Auth / Tenancy** | `helpers/tokengenator.js` | JWT, permisos, `idUser` desde token | Existente + reforzar | RF-17 |
| **Specs / API doc** | `API_DOCUMENTATION.md` | Referencia a `movements.md` | Fase 0 | RF-3 |
| **Exchange rate** | `services/exchangeRate.js` | DolarAPI → Bluelytics, blue | Fase 1 | RF-7, RF-8 |
| **Currencies** | `models/currency.js` + seeder | Catálogo compartido ARS/USD/EUR | Fase 1 | RF-6, RF-18 |
| **Savings** | `services/savings.js` | Wallets, depósitos, retiros, vínculos | Fase 1 | RF-9, RF-10, RF-11 |
| **Wallet presets** | `models/walletPreset.js` + seeder | Catálogo compartido de sugerencias | Fase 1 | RF-11, RF-18 |

**Principio constitucional 3:** controllers y routes no contienen cálculos ni validaciones de negocio; solo delegan a services.

---

### 1.3 Frontend — módulos por capa

| Módulo | Ubicación | Responsabilidad | Fase | RF |
|--------|-----------|-----------------|------|-----|
| **Types** | `src/types/` | `Movement`, `Category`, `User`, `Budget`, respuestas API | Fase 0 | RF-5 |
| **API clients** | `src/services/` | Llamadas HTTP; sin lógica de negocio | Existente | RF-14 |
| **Hooks** | `src/hooks/` | Estado, filtros, transformaciones consumibles por UI | Existente + tests | RF-13, RF-14 |
| **Validations** | `src/helpers/validations.js` | Validación de formularios | Existente + test | RF-13 |
| **Foundation demo** | `src/components/FoundationSmoke.tsx` | Componente `.tsx` de verificación (smoke) | Fase 0 | RF-4 |
| **Savings UI** | `src/pages/Savings.tsx` + hooks | Wallets, depósitos, vínculos | Fase 1 | RF-9–RF-11 |
| **Currency display** | hooks + types | Selector moneda, totales convertidos | Fase 1 | RF-6–RF-8 |

**Principio constitucional 6:** todo componente/página **nuevo** en `.tsx`; los `.jsx` existentes permanecen hasta que se modifiquen.

---

### 1.4 Módulo de gobernanza (sin código de producto)

| Artefacto | Propósito | RF |
|-----------|-----------|-----|
| `specs/README.md` | Flujo spec → código → API; estados por requisito | RF-1 |
| `movements.md` | Contrato de dominio movimientos | RF-2 |
| `API_DOCUMENTATION.md` | Referencia operativa (no duplica contratos) | RF-3 |
| `plan.md` | Decisiones técnicas y estrategia de implementación | RF-15 |

---

## 2. Modelo de datos (JSON)

Modelo lógico multi-tenant: **catálogos compartidos** (sin `idUser`) vs **datos por tenant** (con `idUser`). Relaciones expresadas por referencia de ID.

### 2.1 Diagrama de ámbitos

```
COMPARTIDO (toda la app)          POR USUARIO (tenant)
─────────────────────────        ─────────────────────────────
Currency                         User
WalletPreset                     Movement ──► Currency (Fase 1)
                                 Category
                                 Budget
                                 UserWallet ──► WalletPreset? (opcional)
                                 WalletTransaction ──► UserWallet, Currency
                                 Movement ◄──► WalletTransaction (vínculo opcional, Fase 1)
```

**RF cubiertos:** RF-17 (aislamiento por `idUser`), RF-18 (catálogos compartidos), RF-6/RF-9 (referencias a Currency en Fase 1)

---

### 2.2 Esquema JSON (contratos de intercambio)

#### Catálogo compartido — Currency `PREVISTO` Fase 1

```json
{
  "currency": {
    "id": 1,
    "code": "ARS",
    "name": "Peso argentino",
    "symbol": "$",
    "status": true
  }
}
```

#### Catálogo compartido — WalletPreset `PREVISTO` Fase 1

```json
{
  "walletPreset": {
    "id": 3,
    "name": "Lemon",
    "status": true
  }
}
```

#### Tenant — Movement `IMPLEMENTADO` (+ extensión Fase 1)

```json
{
  "movement": {
    "id": 1042,
    "idUser": 7,
    "date": "2026-08-15T14:30:00.000Z",
    "detail": "Supermercado semanal",
    "amount": 45000.5,
    "idMovementType": 2,
    "idWayToPay": 1,
    "idCategory": 12,
    "status": true,
    "reference": null,
    "notes": null,
    "currencyCode": "ARS"
  }
}
```

> `currencyCode` es `PREVISTO` Fase 1. Hoy el campo no existe; se asume ARS implícito (RF-6 migración histórica).

#### Tenant — UserWallet `PREVISTO` Fase 1

```json
{
  "userWallet": {
    "id": 5,
    "idUser": 7,
    "name": "Lemon",
    "idWalletPreset": 3,
    "balances": [
      { "currencyCode": "ARS", "amount": 150000 },
      { "currencyCode": "USD", "amount": 250 }
    ],
    "createdAt": "2026-06-01T10:00:00.000Z"
  }
}
```

#### Tenant — WalletTransaction `PREVISTO` Fase 1

```json
{
  "walletTransaction": {
    "id": 88,
    "idUser": 7,
    "idUserWallet": 5,
    "type": "deposit",
    "amount": 30000,
    "currencyCode": "ARS",
    "date": "2026-08-20T09:00:00.000Z",
    "linkedMovementId": 1043,
    "notes": null
  }
}
```

> `linkedMovementId` referencia un Movement cuando el usuario aceptó vinculación (RF-10).

---

### 2.3 Ejemplo completo — contexto multi-tenant

Dos usuarios en la misma instancia; catálogos compartidos; datos aislados.

```json
{
  "sharedCatalogs": {
    "currencies": [
      { "id": 1, "code": "ARS", "name": "Peso argentino", "symbol": "$", "status": true },
      { "id": 2, "code": "USD", "name": "Dólar estadounidense", "symbol": "US$", "status": true },
      { "id": 3, "code": "EUR", "name": "Euro", "symbol": "€", "status": true }
    ],
    "walletPresets": [
      { "id": 1, "name": "Takenos", "status": true },
      { "id": 2, "name": "Ripio", "status": true },
      { "id": 3, "name": "Lemon", "status": true }
    ]
  },
  "tenants": [
    {
      "user": { "id": 7, "username": "fran", "email": "fran@example.com" },
      "movements": [
        {
          "id": 1042,
          "idUser": 7,
          "date": "2026-08-15T14:30:00.000Z",
          "detail": "Sueldo agosto",
          "amount": 850000,
          "idMovementType": 1,
          "idWayToPay": 2,
          "idCategory": 3,
          "currencyCode": "ARS"
        },
        {
          "id": 1043,
          "idUser": 7,
          "date": "2026-08-20T09:00:00.000Z",
          "detail": "Ahorro Lemon",
          "amount": 30000,
          "idMovementType": 2,
          "idWayToPay": 1,
          "idCategory": 8,
          "currencyCode": "ARS"
        }
      ],
      "userWallets": [
        {
          "id": 5,
          "idUser": 7,
          "name": "Lemon",
          "idWalletPreset": 3,
          "balances": [
            { "currencyCode": "ARS", "amount": 120000 },
            { "currencyCode": "USD", "amount": 100 }
          ]
        }
      ],
      "walletTransactions": [
        {
          "id": 88,
          "idUser": 7,
          "idUserWallet": 5,
          "type": "deposit",
          "amount": 30000,
          "currencyCode": "ARS",
          "linkedMovementId": 1043
        }
      ]
    },
    {
      "user": { "id": 12, "username": "maria", "email": "maria@example.com" },
      "movements": [
        {
          "id": 2100,
          "idUser": 12,
          "date": "2026-08-10T11:00:00.000Z",
          "detail": "Freelance",
          "amount": 500,
          "idMovementType": 1,
          "idWayToPay": 3,
          "idCategory": 5,
          "currencyCode": "USD"
        }
      ],
      "userWallets": [
        {
          "id": 9,
          "idUser": 12,
          "name": "Lemon",
          "idWalletPreset": 3,
          "balances": [{ "currencyCode": "USD", "amount": 500 }]
        }
      ],
      "walletTransactions": []
    }
  ],
  "dashboardAggregates": {
    "userId": 7,
    "period": "2026-08",
    "baseCurrency": "ARS",
    "exchangeRates": { "USD": 1345.5, "EUR": 1460.2 },
    "convertedTotal": {
      "income": 850000,
      "expense": 30000,
      "balance": 820000
    },
    "unconverted": []
  }
}
```

**Notas del ejemplo:**
- Usuario 7 y 12 tienen wallets llamadas "Lemon" — válido (nombre único por usuario, no global).
- Usuario 7 tiene depósito vinculado: `walletTransaction.linkedMovementId` → `movement` egreso 1043.
- `dashboardAggregates` ilustra conversión RF-7; en Fase 0 solo ARS implícito sin llamada a API.

**RF cubiertos:** RF-6, RF-7, RF-8, RF-9, RF-10, RF-11, RF-17, RF-18

---

## 3. Decisiones técnicas

### DT-1 — Test runner: Vitest en back y front

| | |
|---|---|
| **Decisión** | Vitest como runner único en `/back` y `/front` |
| **Justificación** | Alineado con Vite en front; API compatible con Jest; configuración mínima para ESM; un solo ecosistema de assertions y mocks |
| **Alternativa descartada** | **Jest** — funciona pero requiere configuración extra para ESM/Vite en front; duplica tooling |
| **RF** | RF-12, RF-13, RF-15 |

---

### DT-2 — TypeScript incremental (`allowJs: true`)

| | |
|---|---|
| **Decisión** | `tsconfig.json` en front con `allowJs` + `checkJs: false`; nuevos archivos en `.tsx`; tipos en `src/types/` |
| **Justificación** | Cumple constitución principio 6 sin migración masiva de ~60 archivos `.jsx` |
| **Alternativa descartada** | **Migración total a TS** — alto coste, riesgo de regresiones, fuera de alcance Fase 0 |
| **RF** | RF-4, RF-5 |

---

### DT-3 — Tenancy: `idUser` desde JWT, no desde query

| | |
|---|---|
| **Decisión** | Endpoints de movimientos (y futuros de savings) obtienen `idUser` del token autenticado; ignorar o validar que `user` en query coincida con el token |
| **Justificación** | Cierra brecha documentada en `movements.md`; cumple RF-17; evita que un usuario pase otro `user` en query |
| **Alternativa descartada** | **Confiar en `?user=` del query** — comportamiento vigente pero inseguro en multi-tenant |
| **RF** | RF-17 |

---

### DT-4 — Catálogos compartidos como tablas + seeders

| | |
|---|---|
| **Decisión** | Tablas `Currencies` y `WalletPresets` con seeders; FK desde Movement y UserWallet |
| **Justificación** | Extensible sin cambiar código (RF-18); un solo origen de verdad; coherente con multi-tenant |
| **Alternativa descartada** | **Enums en código** — no extensible sin deploy; **catálogo por usuario** — duplica datos y contradice RF-18 |
| **RF** | RF-18, RF-6, RF-11, RF-16 |

---

### DT-5 — Conversión de moneda en lectura (no en escritura)

| | |
|---|---|
| **Decisión** | Persistir monto + `currencyCode` original; convertir a ARS solo en agregaciones (dashboard, reportes) |
| **Justificación** | Decisión de producto Paso 3; preserva historial fiel; cotización blue al momento de consulta |
| **Alternativa descartada** | **Normalizar a ARS al guardar** — pierde moneda original; **tipo de cambio fijo por movimiento** — rechazado en spec |
| **RF** | RF-6, RF-7, RF-8 |

---

### DT-6 — Servicio de cotización con fallback en cadena

| | |
|---|---|
| **Decisión** | `exchangeRateService`: DolarAPI (blue) → Bluelytics (blue) → error |
| **Justificación** | RF-7; resiliencia sin cache compleja en Fase 1 |
| **Alternativa descartada** | **Solo una API** — sin fallback; **Cache local como primario** — diferido; complejidad innecesaria en Fase 1 |
| **RF** | RF-7 |

---

### DT-7 — Tests back: lógica pura extraída + mocks Sequelize

| | |
|---|---|
| **Decisión** | Extraer funciones puras de cálculo (`savingsPercentage`, `percentageChange`, conversión) testeables sin DB; integración ligera con mocks para validaciones |
| **Justificación** | Principio 4; tests rápidos y determinísticos; sin dependencia de MySQL en CI |
| **Alternativa descartada** | **MySQL en Docker para cada test** — lento, frágil para Fase 0; **Tests solo E2E** — no cubren lógica de negocio aislada |
| **RF** | RF-12, RF-13, RF-14 |

---

### DT-8 — Script `pnpm test` en raíz del monorepo

| | |
|---|---|
| **Decisión** | `package.json` en raíz con script que ejecuta `pnpm --filter back test` y `pnpm --filter front test` secuencialmente; falla si cualquiera falla |
| **Justificación** | RF-12 "resultado unificado"; un solo comando para el desarrollador |
| **Alternativa descartada** | **Scripts separados sin agregador** — no cumple RF-12; **Turborepo** — nueva dependencia desproporcionada para Fase 0 |
| **RF** | RF-12, RF-15 |

---

### DT-9 — Sin cambios de esquema en Fase 0

| | |
|---|---|
| **Decisión** | Fase 0 no crea migraciones; solo documentación, tipos, tests y endurecimiento de tenancy en código existente |
| **Justificación** | Spec Fase 0 explícita; principio 5 aplica cuando haya cambio de esquema en Fase 1 |
| **Alternativa descartada** | **Adelantar migraciones de Currency/Wallet** — mezcla fases y ensucia Fase 0 |
| **RF** | RF-16 (declaración Fase 1), conformidad principio 5 |

---

### DT-10 — Dependencias nuevas Fase 0 (requieren actualizar spec antes de instalar)

| Paquete | Ubicación | Propósito |
|---------|-----------|-----------|
| `typescript` | front devDep | Tipado incremental |
| `@types/react`, `@types/react-dom` | front devDep | Tipos React |
| `vitest` | back + front devDep | Test runner |
| `@testing-library/react` | front devDep | Tests de hooks/componentes |
| `jsdom` | front devDep | Entorno DOM para Vitest |

> Fase 1 añadirá cliente HTTP para cotizaciones (fetch nativo o `node-fetch` si Node < 18 en prod).

**RF:** RF-15

---

## 4. Estrategia de tests

### 4.1 Pirámide Fase 0

```
        ┌─────────────┐
        │  Smoke TSX  │  FoundationSmoke.tsx compila y renderiza
        ├─────────────┤
        │ Front unit  │  helpers/validations.js
        ├─────────────┤
        │  Back unit  │  savingsPercentage, percentageChange (extraídos)
        └─────────────┘
```

| Capa | Ubicación | Qué testear | RF |
|------|-----------|-------------|-----|
| Back — cálculos | `back/__tests__/movements.calculations.test.js` | `savingsPercentage`, `percentageChange` con casos borde (ingreso 0, anterior 0) | RF-13, RF-14 |
| Back — validaciones | `back/__tests__/validations.movement.test.js` | `validateMovementData`: campos requeridos, longitudes | RF-13, RF-14 |
| Front — validaciones | `front/__tests__/validations.test.js` | Espejo de reglas cliente si difieren; al menos un caso | RF-13, RF-14 |
| Front — smoke TS | `front/src/components/FoundationSmoke.tsx` + test opcional | Verifica que `.tsx` + types compilan | RF-4, RF-5 |
| Agregador | `package.json` (raíz) | `pnpm test` ejecuta back + front | RF-12 |

---

### 4.2 Casos de prueba de referencia (Fase 0)

**Back — `savingsPercentage`**

| Caso | income | expense | esperado |
|------|--------|---------|----------|
| Ahorro normal | 100000 | 70000 | "30.0" |
| Sin ingresos | 0 | 5000 | "0" |
| Gasto supera ingreso | 50000 | 80000 | "-60.0" |

**Back — `percentageChange`**

| Caso | actual | anterior | esperado |
|------|--------|----------|----------|
| Crecimiento | 120 | 100 | "20.0" |
| Anterior cero | 50 | 0 | "100" |
| Sin cambio | 0 | 0 | "0" |

**Front — validación**

| Caso | input | esperado |
|------|-------|----------|
| Detail vacío | `{ detail: "" }` | error en español |

---

### 4.3 Estrategia Fase 1 (planificada, no implementar en Fase 0)

| Módulo | Tests | RF |
|--------|-------|-----|
| `exchangeRateService` | Mock fetch; fallback DolarAPI → Bluelytics; error total | RF-7 |
| Conversión | Redondeo 2 dec por movimiento antes de sumar | RF-7, RNF-P3 |
| `savingsService` | Saldo por moneda; rechazo retiro > saldo; rechazo delete con saldo | RF-9 |
| Vinculación | Cascada edit/delete; monto bloqueado | RF-10 |
| Wallet names | Unicidad por usuario; rename duplicado rechazado | RF-11 |
| Tenancy | Usuario A no accede datos de usuario B | RF-17 |

**Regla Fase 1+:** sin merge si fallan tests o falta cobertura del comportamiento tocado (constitución principio 4, RF-13).

---

### 4.4 CI recomendado (fuera de alcance Fase 0, preparado)

- Ejecutar `pnpm test` en cada PR.
- Fase 0 no exige umbral de cobertura %; Fase 1+ sí exige tests en lógica tocada.

**RF:** RF-12, RF-13

---

## 5. Plan de implementación por fases

### Fase 0 — Orden de ejecución

| Paso | Tarea | RF | Issue |
|------|-------|-----|-------|
| 1 | Verificar gobernanza (`specs/README.md`, `movements.md`, ref API) | RF-1, RF-2, RF-3 | #4 |
| 2 | Actualizar spec/plan con deps (DT-10); instalar TS + Vitest | RF-15 | #5, #6 |
| 3 | Crear `front/tsconfig.json` + `src/types/{movement,category,user,budget}.ts` | RF-4, RF-5 | #5 |
| 4 | Crear `FoundationSmoke.tsx` (smoke de convivencia) | RF-4 | #5 |
| 5 | Configurar Vitest back + front; script raíz `pnpm test` | RF-12 | #6 |
| 6 | Extraer cálculos puros de `movements.js`; tests de referencia | RF-13, RF-14 | #6 |
| 7 | Tests validaciones back + front | RF-13, RF-14 | #6 |
| 8 | Endurecer tenancy: `idUser` desde JWT en queries de movimientos | RF-17 | #4 |
| 9 | Verificar criterios de finalización en `spec.md` | Todos Fase 0 | — |

---

### Fase 1 — Orden previsto (referencia)

| Paso | Tarea | RF |
|------|-------|-----|
| 1 | Migraciones: `Currencies`, `WalletPresets`, `currencyCode` en Movement, tablas savings | RF-16, RF-18 |
| 2 | Seeders catálogos + migración ARS implícito en históricos | RF-6 |
| 3 | `exchangeRateService` + integración en agregaciones | RF-7, RF-8 |
| 4 | Validación monto > 0 | RF-6 |
| 5 | Módulo savings (CRUD wallets, transacciones, vínculos) | RF-9, RF-10, RF-11 |
| 6 | UI `.tsx` para moneda y ahorros | RF-4, RF-5 |
| 7 | Tests completos de Fase 1 (sección 4.3) | RF-13 |

---

## 6. Matriz de cobertura RF

| RF | Descripción | Sección del plan | Fase |
|----|-------------|------------------|------|
| RF-1 | Proceso spec primero | §1.4 Gobernanza | 0 |
| RF-2 | Spec movimientos | §1.2 Movements, §2 Movement JSON | 0 |
| RF-3 | API ↔ spec | §1.4, DT-9 | 0 |
| RF-4 | Convivencia `.tsx` | §1.3 Types, DT-2 | 0 |
| RF-5 | Contratos `src/types/` | §1.3, §2.2, DT-2 | 0 |
| RF-6 | Moneda original | §2, DT-4, DT-5, Fase 1 plan | 1 |
| RF-7 | Conversión API | §1.2 exchangeRate, DT-5, DT-6, §4.3 | 1 |
| RF-8 | Moneda base ARS | §2.3 dashboardAggregates | 1 |
| RF-9 | Wallet multi-moneda | §1.2 Savings, §2.2 UserWallet | 1 |
| RF-10 | Vinculación opcional | §2.3 linkedMovementId, §4.3 | 1 |
| RF-11 | Catálogo wallets | §1.2 WalletPreset, §2.2 | 1 |
| RF-12 | `pnpm test` unificado | DT-8, §4.1 | 0 |
| RF-13 | Tests de referencia | §4.1, §4.2 | 0 |
| RF-14 | Lógica separada UI | §1.1–1.3, DT-7 | 0 |
| RF-15 | Deps con spec previa | DT-10 | 0 |
| RF-16 | Migraciones Fase 1 | DT-4, DT-9, Fase 1 plan | 1 |
| RF-17 | Aislamiento multi-tenant | §2, DT-3 | 0 (endurecer) |
| RF-18 | Catálogos compartidos | §2.1, DT-4 | 1 |

---

## 7. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Endpoints usan `?user=` en lugar de JWT | Filtración de datos entre tenants | DT-3 en Fase 0 |
| Validación monto por longitud de string | Acepta "0" o "-5" como válidos hoy | Corregir en Fase 1 (RF-6); documentado en movements.md |
| `GET /history-movements` sin auth | Exposición de datos | Añadir `checkToken` en mismo PR que DT-3 |
| EUR sin cotización blue en APIs argentinas | Fallo total de dashboard (RF-7) | Validar APIs en spike Fase 1; ajustar si Bluelytics no cotiza EUR |
| Extraer cálculos de movements.js | Refactor mínimo en Fase 0 | Solo extraer funciones puras; sin cambiar comportamiento |

---

## 8. Criterios de done del plan

- [ ] Fase 0: `pnpm test` pasa (back + front).
- [ ] Fase 0: `src/types/` con Movement, Category, User, Budget (+ `currencyCode?` como opcional PREVISTO).
- [ ] Fase 0: al menos un `.tsx` compila junto a `.jsx` existentes.
- [ ] Fase 0: movimientos filtrados por `idUser` del token.
- [ ] Fase 1: plan de migraciones y módulos listo para derivar issues/tareas sin reescribir spec.
