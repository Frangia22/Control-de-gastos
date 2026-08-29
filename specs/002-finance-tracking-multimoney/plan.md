# Plan técnico — Spec 002 Fase 1 (Multi-moneda y Ahorros)

> **Estado:** `ACTIVA`
> **Spec:** [spec.md](./spec.md) · **Tareas:** [tasks.md](./tasks.md) · **Dominio movimientos:** [movements.md](../001-finance-tracking/movements.md)
> **Constitución:** [docs/constitution.md](../../docs/constitution.md) · **Fundación:** [plan 001 Fase 0](../001-finance-tracking/plan.md)

## Objetivo del plan

Describir **cómo** implementar la Fase 1 en dos entregas (#1 multi-moneda, #3 ahorros) sobre el monorepo existente, respetando la constitución y cubriendo todos los RF de la spec 002.

**Alcance:** migraciones de esquema, servicios de conversión y ahorros, integración en agregados del flujo mensual, UI en `.tsx`, tests de lógica de negocio y actualización de documentación de dominio/API.

**Fuera de alcance:** MCP (Fase 2, issue #2), moneda base configurable por usuario, cotización histórica por fecha de movimiento, conversión automática en transferencias cross-moneda.

---

## 1. Estructura de módulos

### 1.1 Vista general del monorepo (delta Fase 1)

```
Control-de-gastos/
├── specs/002-finance-tracking-multimoney/
│   ├── spec.md                        # RF activos Fase 1
│   ├── plan.md                        # Este documento
│   ├── tasks.md                       # Tareas de implementación
│   └── savings.md                     # Dominio ahorros (crear en Entrega 2)
├── back/
│   ├── migrations/                    # ★ Nuevas: Currency, Movement.currencyCode,
│   │                                  #   WalletPreset, UserWallet, WalletTransaction,
│   │                                  #   User.showSavingsTotalOnDashboard
│   ├── seeders/                       # ★ currencies, wallet-presets
│   ├── models/
│   │   ├── currency.js                # ★ Catálogo compartido
│   │   ├── walletPreset.js            # ★ Catálogo compartido
│   │   ├── userWallet.js              # ★ Instancia por tenant
│   │   └── walletTransaction.js       # ★ Depósitos, retiros, transferencias
│   ├── services/
│   │   ├── movements.js               # Extender: moneda, agregados convertidos, RF-6b
│   │   ├── budgets.js                 # Extender: consumo convertido
│   │   ├── exchangeRate.js            # ★ DolarAPI → Bluelytics, cache global 15 min
│   │   ├── currencies.js              # ★ Lectura catálogo compartido
│   │   └── savings.js                 # ★ Wallets, vínculos, transferencias atómicas
│   ├── helpers/
│   │   ├── movementCalculations.js    # Existente — cálculos puros
│   │   ├── currencyConversion.js      # ★ convertAmountToArs, agregación con redondeo
│   │   ├── linkedMovementSync.js      # ★ Cascada edit/delete vinculados
│   │   ├── tenant.js                  # Existente — idUser desde JWT
│   │   ├── movementOwnership.js       # Existente — ownership checks
│   │   └── validations.js             # Extender: monto > 0, currencyCode, wallet names
│   ├── controllers/                   # Delgados; delegan a services
│   ├── v1/routes/
│   │   ├── currencies.js              # ★ GET /v1/currencies
│   │   ├── savings.js                 # ★ wallets, transactions, transfers, presets
│   │   └── userPreferences.js         # ★ PATCH showSavingsTotalOnDashboard (o en users)
│   └── __tests__/                     # ★ Tests nuevos por módulo
├── front/src/
│   ├── types/
│   │   ├── movement.ts                # Extender: currencyCode obligatorio
│   │   ├── currency.ts                # ★ Currency, ExchangeRates
│   │   ├── wallet.ts                  # ★ UserWallet, WalletTransaction, WalletPreset
│   │   └── userPreferences.ts         # ★ showSavingsTotalOnDashboard
│   ├── services/
│   │   ├── currencies.js              # ★ Cliente GET /currencies
│   │   └── savings.js                 # ★ Cliente wallets/transfers
│   ├── hooks/
│   │   ├── useCurrencySelector.js     # ★ Selector + confirmación edición moneda
│   │   ├── useSavingsWallets.js       # ★ CRUD wallets, saldos
│   │   └── useDashboardPreferences.js # ★ Toggle total ahorrado
│   └── pages/
│       ├── Savings.tsx                # ★ Entrega 2 — wallets y operaciones
│       └── (existentes .jsx)          # Extender dashboard, forms, histórico
└── package.json                       # pnpm test unificado (existente Fase 0)
```

**RF cubiertos:** RF-14 (lógica en services/helpers), RNF-5 (tipos en `front/src/types/`), RNF-2 (migraciones versionadas)

---

### 1.2 Backend — módulos por dominio

| Módulo | Ubicación | Responsabilidad | Entrega | RF |
|--------|-----------|-----------------|---------|-----|
| **Currencies** | `models/currency.js`, `services/currencies.js`, seeder | Catálogo compartido ARS/USD/EUR | 1 | RF-8 |
| **Exchange rate** | `services/exchangeRate.js` | Cotización blue, fallback, cache global TTL 15 min | 1 | RF-4, RF-5, RNF-8 |
| **Currency conversion** | `helpers/currencyConversion.js` | Redondeo por movimiento, suma agregada, manejo fallo | 1 | RF-4, RF-5, RF-6, RF-7, RNF-3 |
| **Movements** | `services/movements.js` | CRUD con `currencyCode`; agregados convertidos; histórico RF-6b | 1 | RF-1, RF-3, RF-6, RF-6b, RF-14 |
| **Validations** | `helpers/validations.js` | Monto > 0, `currencyCode` válido, nombres wallet únicos | 1–2 | RF-2, RF-11 |
| **Budgets** | `services/budgets.js` | Consumo con egresos convertidos; fallo sin % consumo | 1 | RF-7 |
| **Wallet presets** | `models/walletPreset.js`, seeder | 8 sugerencias compartidas | 2 | RF-11 |
| **Savings** | `services/savings.js` | CRUD wallets, depósitos/retiros, saldos, delete guard | 2 | RF-9, RF-14 |
| **Linked sync** | `helpers/linkedMovementSync.js` | Cascada monto/moneda/delete entre Movement ↔ WalletTransaction | 2 | RF-10 |
| **Transfers** | `services/savings.js` (método atómico) | Retiro+depósito en transacción DB; vínculo opcional dual | 2 | RF-12 |
| **User preferences** | columna en `User` + endpoint | `showSavingsTotalOnDashboard` persistente | 2 | RF-13 |
| **Tenancy** | `helpers/tenant.js`, `movementOwnership.js` | `idUser` desde JWT en todos los módulos nuevos | 1–2 | RF-14 |

**Principio constitucional 3:** controllers y routes no calculan saldos, no convierten moneda ni propagan vínculos; solo delegan.

---

### 1.3 Frontend — módulos por capa

| Módulo | Ubicación | Responsabilidad | Entrega | RF |
|--------|-----------|-----------------|--------|-----|
| **Types** | `src/types/{movement,currency,wallet,userPreferences}.ts` | Contratos API y formularios | 1–2 | RF-1, RF-9, RF-13, RNF-5 |
| **Currency selector** | hook + componente en forms existentes | ARS por defecto; confirmación al editar moneda | 1 | RF-1, RF-3 |
| **Converted totals** | hooks en dashboard/balance/stats | Muestra ARS convertido o aviso de fallo | 1 | RF-4, RF-5, RF-6, RF-7 |
| **Annual history** | componente histórico | Series/columnas por moneda; sin total ARS único | 1 | RF-6b |
| **Savings page** | `pages/Savings.tsx` | Wallets, depósitos, retiros, transferencias | 2 | RF-9, RF-11, RF-12 |
| **Link toggle** | formularios depósito/retiro/transferencia | Checkbox vincular + categoría obligatoria | 2 | RF-10, RF-12 |
| **Dashboard preference** | hook + toggle en dashboard | Total ahorrado opcional persistente | 2 | RF-13 |
| **API clients** | `src/services/` | HTTP sin lógica de negocio | 1–2 | RF-14 |

**Principio constitucional 6:** `Savings.tsx` y componentes nuevos de Fase 1 en `.tsx`; `.jsx` existentes se extienden solo al modificarse.

---

### 1.4 Documentación de dominio (sin código de producto)

| Artefacto | Propósito | Entrega | RF |
|-----------|-----------|---------|-----|
| `movements.md` | `currencyCode` → `IMPLEMENTADO`; validación monto > 0 | 1 | RF-1, RF-2 |
| `savings.md` | Contrato wallets, transacciones, vínculos, transferencias | 2 | RF-9–RF-12 |
| `back/API_DOCUMENTATION.md` | Endpoints nuevos/modificados referencian dominio | 1–2 | RNF-5 (principio 2) |
| `tasks.md` | Orden de implementación verificable | — | RNF-4 |

---

## 2. Modelo de datos (JSON)

Modelo lógico **multi-tenant**: catálogos **compartidos** (sin `idUser`) vs datos **por tenant** (con `idUser` obligatorio en consultas y escrituras). Relaciones por ID/FK.

### 2.1 Diagrama de ámbitos

```
COMPARTIDO (toda la app)              POR USUARIO (tenant = idUser del JWT)
─────────────────────────             ─────────────────────────────────────────
Currency                              User (+ showSavingsTotalOnDashboard)
WalletPreset                          Movement ──► Currency (currencyCode)
                                      Category
                                      Budget (siempre ARS)
                                      UserWallet ──► WalletPreset? (opcional)
                                      WalletTransaction ──► UserWallet
                                      Movement ◄──► WalletTransaction (linkedMovementId)
```

| Ámbito | Entidades | Regla tenancy | RF |
|--------|-----------|---------------|-----|
| Compartido | `Currency`, `WalletPreset` | Lectura para todos; escritura solo mantenedor/seeders | RF-8, RF-11 |
| Por usuario | `Movement`, `UserWallet`, `WalletTransaction`, `Budget` | Filtro `WHERE idUser = :idUser` desde JWT | RF-14 |
| Global (runtime) | Cache de cotizaciones | Misma tasa para todos los usuarios durante TTL 15 min | RF-4, RNF-8 |

---

### 2.2 Esquema JSON — entidades y contratos API

#### Catálogo compartido — Currency

```json
{
  "currency": {
    "id": 2,
    "code": "USD",
    "name": "Dólar estadounidense",
    "symbol": "US$",
    "status": true
  }
}
```

**RF:** RF-8

#### Catálogo compartido — WalletPreset

```json
{
  "walletPreset": {
    "id": 3,
    "name": "Lemon",
    "status": true
  }
}
```

**RF:** RF-11

#### Tenant — Movement (con moneda)

```json
{
  "movement": {
    "id": 1042,
    "idUser": 7,
    "date": "2026-08-15T14:30:00.000Z",
    "detail": "Supermercado semanal",
    "amount": 45.5,
    "currencyCode": "USD",
    "idMovementType": 2,
    "idWayToPay": 1,
    "idCategory": 12,
    "status": true,
    "reference": null,
    "notes": null
  }
}
```

**RF:** RF-1, RF-14

#### Tenant — UserWallet (saldo derivado)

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
    "totalConvertedArs": 486375,
    "conversionAvailable": true,
    "createdAt": "2026-06-01T10:00:00.000Z"
  }
}
```

> `balances` = saldo inicial por moneda + depósitos − retiros. `totalConvertedArs` usa RF-4 cuando cotización disponible.

**RF:** RF-9, RF-4

#### Tenant — WalletTransaction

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
    "transferGroupId": null,
    "notes": null
  }
}
```

**RF:** RF-10, RF-12

#### Tenant — Transferencia atómica (respuesta API)

```json
{
  "walletTransfer": {
    "id": 15,
    "idUser": 7,
    "fromWalletId": 5,
    "toWalletId": 8,
    "amount": 100,
    "currencyCode": "USD",
    "withdrawalTransactionId": 90,
    "depositTransactionId": 91,
    "linkedMovementIds": [1044, 1045],
    "monthlyFlowLinked": true
  }
}
```

> Si `monthlyFlowLinked: true`, `linkedMovementIds` contiene egreso (retiro) e ingreso (depósito) según RF-12.

**RF:** RF-12, RF-10

#### Preferencia de usuario — Dashboard

```json
{
  "userPreferences": {
    "idUser": 7,
    "showSavingsTotalOnDashboard": false
  }
}
```

**RF:** RF-13

#### Agregado — Flujo mensual convertido (misma ventana de cotización)

```json
{
  "monthlyAggregate": {
    "idUser": 7,
    "period": "2026-08",
    "baseCurrency": "ARS",
    "conversionStatus": "ok",
    "exchangeRates": {
      "USD": 1345.5,
      "EUR": 1460.2,
      "cachedAt": "2026-08-28T18:00:00.000Z",
      "expiresAt": "2026-08-28T18:15:00.000Z"
    },
    "totals": {
      "income": 1184375,
      "expense": 40375,
      "balance": 1144000
    }
  }
}
```

**RF:** RF-4, RF-5, RF-6

#### Agregado — Histórico anual por moneda (sin conversión)

```json
{
  "annualHistory": {
    "idUser": 7,
    "year": 2026,
    "months": [
      {
        "month": 8,
        "byCurrency": {
          "ARS": { "income": 850000, "expense": 30000 },
          "USD": { "income": 0, "expense": 30 },
          "EUR": { "income": 0, "expense": 0 }
        }
      }
    ]
  }
}
```

**RF:** RF-6b

---

### 2.3 Ejemplo completo — contexto multi-tenant

Dos usuarios en la misma instancia; catálogos compartidos; datos financieros aislados.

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
      { "id": 3, "name": "Lemon", "status": true },
      { "id": 4, "name": "Binance", "status": true },
      { "id": 5, "name": "Mercado Pago", "status": true },
      { "id": 6, "name": "Efectivo", "status": true },
      { "id": 7, "name": "Brubank", "status": true },
      { "id": 8, "name": "Ualá", "status": true }
    ],
    "exchangeRateCache": {
      "USD": 1345.5,
      "EUR": 1460.2,
      "source": "dolarapi",
      "cachedAt": "2026-08-28T18:00:00.000Z",
      "ttlMinutes": 15
    }
  },
  "tenants": [
    {
      "user": {
        "id": 7,
        "username": "fran",
        "showSavingsTotalOnDashboard": true
      },
      "movements": [
        {
          "id": 1042,
          "idUser": 7,
          "amount": 850000,
          "currencyCode": "ARS",
          "idMovementType": 1,
          "detail": "Sueldo agosto"
        },
        {
          "id": 1043,
          "idUser": 7,
          "amount": 30,
          "currencyCode": "USD",
          "idMovementType": 2,
          "detail": "Ahorro Lemon",
          "linkedWalletTransactionId": 88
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
            { "currencyCode": "USD", "amount": 130 }
          ]
        }
      ],
      "walletTransactions": [
        {
          "id": 88,
          "idUser": 7,
          "idUserWallet": 5,
          "type": "deposit",
          "amount": 30,
          "currencyCode": "USD",
          "linkedMovementId": 1043
        }
      ],
      "budgets": [
        {
          "id": 2,
          "idUser": 7,
          "idCategory": 8,
          "amount": 50000,
          "currencyCode": "ARS"
        }
      ]
    },
    {
      "user": {
        "id": 12,
        "username": "maria",
        "showSavingsTotalOnDashboard": false
      },
      "movements": [
        {
          "id": 2100,
          "idUser": 12,
          "amount": 500,
          "currencyCode": "USD",
          "idMovementType": 1,
          "detail": "Freelance"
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
  "computedViews": {
    "user7": {
      "monthlyFlowAugust2026": {
        "incomeArs": 850000,
        "expenseArs": 40365,
        "note": "30 USD × 1345.5 = 40365 ARS redondeado por movimiento"
      },
      "annualHistory2026": {
        "august": {
          "ARS": { "income": 850000, "expense": 0 },
          "USD": { "income": 0, "expense": 30 },
          "EUR": { "income": 0, "expense": 0 }
        }
      },
      "savingsTotalArs": 296715,
      "note": "120000 ARS + (130 USD × 1345.5); solo visible si showSavingsTotalOnDashboard"
    },
    "user12": {
      "monthlyFlowAugust2026": {
        "incomeArs": 672750,
        "expenseArs": 0
      },
      "savingsTotalArs": null,
      "note": "Preferencia desactivada — no se expone total ahorrado en dashboard"
    }
  }
}
```

**Notas del ejemplo:**
- Usuarios 7 y 12 tienen wallet "Lemon" — válido (nombre único **por usuario**, RF-11).
- `exchangeRateCache` es global: ambos usuarios ven la misma tasa en la misma ventana de 15 min (RNF-8).
- Usuario 12 no ve total ahorrado aunque tenga wallets (RF-13, default `false`).
- Histórico anual de usuario 7 no suma USD a ARS (RF-6b).
- Movimiento 1043 vinculado a depósito 88 — cascada en edit/delete (RF-10).

**RF cubiertos:** RF-1, RF-4, RF-5, RF-6, RF-6b, RF-7, RF-8, RF-9, RF-10, RF-11, RF-13, RF-14

---

### 2.4 Esquema relacional (MySQL vía Sequelize)

| Tabla | Campos clave | Tenancy | RF |
|-------|-------------|---------|-----|
| `Currencies` | `code` PK/unique, `name`, `symbol`, `status` | Compartido | RF-8 |
| `Movements` | + `currencyCode` FK → `Currencies.code` | `idUser` | RF-1, RF-14 |
| `WalletPresets` | `name`, `status` | Compartido | RF-11 |
| `UserWallets` | `idUser`, `name`, `idWalletPreset?` | `idUser` | RF-9, RF-11 |
| `WalletInitialBalances` | `idUserWallet`, `currencyCode`, `amount` | vía wallet | RF-9 |
| `WalletTransactions` | `type`, `amount`, `currencyCode`, `linkedMovementId?`, `transferGroupId?` | `idUser` | RF-9, RF-10, RF-12 |
| `Users` | + `showSavingsTotalOnDashboard` boolean default false | por fila | RF-13 |

> Saldo por moneda = `WalletInitialBalances.amount` + Σ depósitos − Σ retiros. No se persiste saldo denormalizado; se calcula en lectura (DT-4).

**RF:** RNF-2, RF-9

---

## 3. Decisiones técnicas

### DT-1 — Conversión en lectura, no en escritura

| | |
|---|---|
| **Decisión** | Persistir `amount` + `currencyCode` originales; convertir a ARS solo en agregados del flujo mensual y totales de ahorro |
| **Justificación** | Preserva fidelidad del registro (RF-1); cotización al momento de consulta con cache (RF-4); edición de moneda no convierte monto (RF-3) |
| **Alternativa descartada** | **Normalizar a ARS al guardar** — pierde moneda original; **tasa fija por movimiento** — fuera de alcance explícito |
| **RF** | RF-1, RF-3, RF-4, RF-5 |

---

### DT-2 — Cache global de cotización TTL 15 minutos

| | |
|---|---|
| **Decisión** | Módulo en memoria (o singleton en proceso) compartido por todos los usuarios; TTL 15 min; misma ventana para todos los agregados de una petición |
| **Justificación** | RNF-8; coherencia dashboard + presupuestos + total ahorrado en pantalla; reduce llamadas a APIs externas |
| **Alternativa descartada** | **Cache por usuario** — incoherencia entre usuarios y sin beneficio de producto; **Sin cache (cada consulta)** — rechazado en QA (divergencia vs phase-1-design); **Cache persistente en DB** — complejidad innecesaria en Fase 1 |
| **RF** | RF-4, RNF-8 |

---

### DT-3 — Histórico anual por moneda sin agregado ARS

| | |
|---|---|
| **Decisión** | Refactorizar `getTotalAmountForMonth` (o equivalente) para devolver `{ ARS, USD, EUR }` por mes; no invocar `exchangeRateService` |
| **Justificación** | RF-6b; evita distorsión temporal por tipo de cambio; decisión QA híbrida MVP |
| **Alternativa descartada** | **Histórico convertido a ARS** — comportamiento previo en phase-1-design, superseded; **Una sola serie ARS** — contradice RF-6b |
| **RF** | RF-6b |

---

### DT-4 — Saldo de wallet derivado, no columna denormalizada

| | |
|---|---|
| **Decisión** | Saldo = saldo inicial (`WalletInitialBalances`) + depósitos − retiros por `currencyCode`; cálculo en `savingsService` |
| **Justificación** | Fuente única de verdad; evita desincronización; transferencias atómicas solo insertan transacciones |
| **Alternativa descartada** | **Columna `balance` actualizada en cada operación** — riesgo de inconsistencia ante fallos parciales; **Vista materializada** — over-engineering Fase 1 |
| **RF** | RF-9, RF-12 |

---

### DT-5 — Transferencias atómicas con transacción Sequelize

| | |
|---|---|
| **Decisión** | `sequelize.transaction()`: insertar retiro + depósito (+ movimientos mensuales vinculados si aplica) en una sola transacción DB; `transferGroupId` común |
| **Justificación** | RF-12 exige todo-o-nada; rollback automático si falla vínculo mensual |
| **Alternativa descartada** | **Dos requests HTTP separados** — riesgo de estado parcial; **Compensación manual (Saga)** — innecesario en monolito con una DB |
| **RF** | RF-12 |

---

### DT-6 — Movimientos vinculados editables con cascada

| | |
|---|---|
| **Decisión** | `linkedMovementSync.js`: al confirmar edición de monto/moneda en cualquier lado, propagar al pareado; delete en cascada |
| **Justificación** | RF-10; decisión producto QA (flexibilidad con sincronización); diverge de phase-1-design (bloqueo) |
| **Alternativa descartada** | **Bloquear edición de monto/moneda en vinculados** — phase-1-design, superseded; **Desvincular automáticamente al editar** — pierde trazabilidad |
| **RF** | RF-10 |

---

### DT-7 — Vinculación en transferencia: egreso + ingreso mensuales

| | |
|---|---|
| **Decisión** | Si el usuario acepta vincular al confirmar transferencia, crear **dos** `Movement`: egreso (retiro) + ingreso (depósito), ambos vinculados a sus `WalletTransaction` |
| **Justificación** | RF-12; refleja flujo real (sale de una wallet, entra a otra); QA decisión C |
| **Alternativa descartada** | **Un solo movimiento neto** — no representa retiro+depósito; **Sin opción de vincular en transferencias** — contradice RF-12 |
| **RF** | RF-12, RF-10 |

---

### DT-8 — Catálogos compartidos como tablas + seeders

| | |
|---|---|
| **Decisión** | Tablas `Currencies` y `WalletPresets` con seeders; FK desde `Movement.currencyCode` y `UserWallet.idWalletPreset` |
| **Justificación** | RF-8, RF-11; extensible por mantenedor sin deploy de código; un origen de verdad |
| **Alternativa descartada** | **Enums en código** — no extensible; **Catálogo duplicado por usuario** — contradice spec |
| **RF** | RF-8, RF-11 |

---

### DT-9 — Cliente HTTP: `fetch` nativo de Node 18+

| | |
|---|---|
| **Decisión** | Usar `fetch` global en `exchangeRateService`; sin dependencia npm adicional si runtime ≥ Node 18 |
| **Justificación** | RNF-9; principio 1 constitución — mínima superficie de deps; APIs externas son GET JSON |
| **Alternativa descartada** | **axios / node-fetch** — dependencia extra si `fetch` nativo disponible; **Scraping HTML** — frágil e innecesario con APIs documentadas |
| **RF** | RF-4, RNF-9 |

---

### DT-10 — Redondeo por movimiento antes de agregar

| | |
|---|---|
| **Decisión** | `currencyConversion.js`: `round(amount * rate, 2)` por movimiento; luego sumar totales |
| **Justificación** | RNF-3; evita sesgo de redondeo solo al final |
| **Alternativa descartada** | **Redondear solo el total** — viola RNF-3; **Más de 2 decimales internos sin redondear** — inconsistente con UI ARS |
| **RF** | RF-4, RNF-3 |

---

### DT-11 — Tenancy: `idUser` exclusivamente desde JWT

| | |
|---|---|
| **Decisión** | Heredar patrón Fase 0 (`tenant.js`, `movementOwnership.js`) en savings, transfers y preferencias; rechazar acceso cross-tenant con 403/404 |
| **Justificación** | RF-14; ya implementado en movimientos Fase 0 |
| **Alternativa descartada** | **`?user=` en query** — inseguro; **Confiar en `idUser` del body** — suplantación de identidad |
| **RF** | RF-14 |

---

### DT-12 — Preferencia dashboard en tabla `Users`

| | |
|---|---|
| **Decisión** | Columna `showSavingsTotalOnDashboard` BOOLEAN NOT NULL DEFAULT false; endpoint PATCH en módulo users o preferences |
| **Justificación** | RF-13; una preferencia simple no justifica tabla nueva |
| **Alternativa descartada** | **localStorage solo** — no persiste entre dispositivos; **Tabla UserPreferences genérica** — YAGNI en Fase 1 |
| **RF** | RF-13 |

---

### DT-13 — Fallo de conversión: degradación graceful

| | |
|---|---|
| **Decisión** | Si ambas APIs fallan o falta cotización de una moneda del catálogo: `conversionStatus: "unavailable"`, movimientos en moneda original, sin totales convertidos ni % presupuesto |
| **Justificación** | RF-4, RF-7, RNF-1 — registro y consulta individual no bloqueados |
| **Alternativa descartada** | **Total parcial con monedas disponibles** — rechazado en spec; **Cache stale indefinido** — oculta fallo actual |
| **RF** | RF-4, RF-6, RF-7, RF-13, RNF-1 |

---

### DT-14 — Dependencias nuevas Fase 1

| Paquete | Ubicación | Propósito | RF |
|---------|-----------|-----------|-----|
| _(ninguna obligatoria si Node ≥ 18)_ | — | `fetch` nativo para cotizaciones | RF-4, RNF-9 |

> Cualquier dependencia adicional requiere actualizar `spec.md` antes de modificar `package.json` (constitución principio 1).

---

## 4. Estrategia de tests

### 4.1 Pirámide Fase 1

```
        ┌──────────────────┐
        │  Front unit      │  hooks validación moneda, confirmación edición
        ├──────────────────┤
        │  Back unit       │  exchangeRate, currencyConversion, savings,
        │                  │  linkedMovementSync, validations
        ├──────────────────┤
        │  Back integration│  tenancy savings/movements (mocks Sequelize)
        └──────────────────┘
```

| Capa | Ubicación | Qué testear | RF / RNF |
|------|-----------|-------------|----------|
| **Conversión pura** | `back/__tests__/currencyConversion.test.js` | Redondeo 2 dec por movimiento; suma agregada; ARS sin conversión | RF-4, RNF-3 |
| **Exchange rate** | `back/__tests__/exchangeRate.test.js` | Mock `fetch`: DolarAPI ok; fallback Bluelytics; fallo total; cache hit/expired/TTL 15 min | RF-4, RNF-8 |
| **Validaciones** | `back/__tests__/validations.movement.test.js` | Monto ≤ 0 rechazado; `currencyCode` inválido | RF-2, RF-1 |
| **Histórico anual** | `back/__tests__/movements.history.test.js` | Mes con USD+ARS → totales separados; mes vacío → 0 por moneda; sin llamada a exchangeRate | RF-6b |
| **Agregados mensuales** | `back/__tests__/movements.aggregates.test.js` | Balance/stats con mock de tasas; fallo → sin total convertido | RF-6, RF-7 |
| **Savings** | `back/__tests__/savings.test.js` | Saldo por moneda; retiro > saldo; delete wallet con saldo; nombre duplicado | RF-9, RF-11 |
| **Vinculación** | `back/__tests__/linkedMovementSync.test.js` | Cascada monto/moneda; delete pareado; campos no monetarios no propagan | RF-10 |
| **Transferencias** | `back/__tests__/savings.transfer.test.js` | Atómica ok; saldo insuficiente rollback; misma wallet rechazada; cross-moneda rechazada; vínculo dual opcional | RF-12 |
| **Tenancy** | `back/__tests__/tenancy.savings.test.js` | Usuario A no lee/modifica wallet de B | RF-14 |
| **Preferencia** | `back/__tests__/userPreferences.test.js` | Default false; PATCH persiste; total 0 sin wallets | RF-13 |
| **Front** | `front/__tests__/` | Validación formulario moneda; mensaje confirmación RF-3 | RF-3 |
| **Agregador** | `package.json` raíz | `pnpm test` back + front secuencial | RNF-6 |

**Regla:** sin merge si fallan tests o falta cobertura del comportamiento tocado (constitución principio 4, RNF-6).

---

### 4.2 Casos de prueba de referencia — Entrega 1

**`convertAmountToArs`**

| Caso | amount | code | rate USD | esperado |
|------|--------|------|----------|----------|
| ARS sin conversión | 1000 | ARS | — | 1000 |
| USD redondeo | 10.333 | USD | 1345.5 | 13904.47 |
| Suma agregada | 10 USD + 100 ARS | mix | 1345.5 | 13545.5 + 100 |

**`exchangeRateService`**

| Caso | DolarAPI | Bluelytics | cache | esperado |
|------|----------|------------|-------|----------|
| Primera llamada | ok | — | miss | rates + cachedAt |
| Dentro TTL | — | — | hit | sin fetch |
| DolarAPI falla | error | ok | miss | rates desde Bluelytics |
| Ambas fallan | error | error | — | throw / status unavailable |

**Histórico anual (RF-6b)**

| Caso | movimientos mes | esperado |
|------|-----------------|----------|
| Solo ARS | 1 ingreso ARS 1000 | `{ ARS: { income: 1000, expense: 0 }, USD: 0, EUR: 0 }` |
| Mix | 1 egreso USD 50 | USD expense 50; ARS income/expense según datos |

**RF:** RF-4, RF-6b, RNF-3

---

### 4.3 Casos de prueba de referencia — Entrega 2

**Saldo wallet**

| Caso | inicial | depósitos | retiros | esperado USD |
|------|---------|-----------|---------|--------------|
| Normal | 100 | +50 | −30 | 120 |
| Retiro excesivo | 50 | 0 | −60 | error saldo insuficiente |

**Transferencia atómica**

| Caso | origen saldo | monto | moneda distinta | esperado |
|------|--------------|-------|-----------------|----------|
| Ok | 200 USD | 100 USD | no | origen 100, destino +100 |
| Insuficiente | 50 USD | 100 USD | no | rollback, sin cambios |
| Cross-moneda | 100 USD | 100 ARS | sí | rechazado |
| Misma wallet | — | — | — | rechazado |

**Vinculación cascada**

| Caso | acción | esperado |
|------|--------|----------|
| Editar monto depósito vinculado | 100 → 150 confirmado | movement egreso también 150 |
| Eliminar retiro vinculado | delete | movement ingreso eliminado |

**RF:** RF-9, RF-10, RF-12

---

### 4.4 Mocks y aislamiento

| Recurso | Estrategia |
|---------|------------|
| APIs DolarAPI / Bluelytics | `vi.stubGlobal('fetch', …)` en tests de `exchangeRateService` |
| Sequelize / MySQL | Mocks de modelos en tests de `savingsService`; sin Docker MySQL en CI Fase 1 |
| JWT / tenancy | Helper de test con `idUser` fijo; assert que queries incluyen filtro tenant |
| Tiempo (cache TTL) | `vi.useFakeTimers()` para expiración 15 min |

**RF:** RNF-6

---

### 4.5 CI recomendado

- Ejecutar `pnpm test` en cada PR que toque Fase 1.
- Spike manual previo a Entrega 1: verificar que Bluelytics expone EUR blue (riesgo documentado en plan 001 §7).

**RF:** RNF-6

---

## 5. Plan de implementación por entregas

### 5.1 Entrega 1 — Multi-moneda (#1)

| Paso | Tarea | RF |
|------|-------|-----|
| 1 | Migraciones `Currencies`, `currencyCode` en `Movements`, backfill ARS | RF-1, RF-8, RNF-2, RNF-7 |
| 2 | Seeder monedas; modelo + `GET /v1/currencies` | RF-8 |
| 3 | Validación monto > 0 y `currencyCode` en validations + movements | RF-1, RF-2 |
| 4 | `exchangeRateService` + `currencyConversion.js` + tests | RF-4, RF-5, RNF-3, RNF-8 |
| 5 | Integrar conversión en balance, stats, categorías, presupuestos, widgets | RF-6, RF-7 |
| 6 | Refactor histórico anual RF-6b + tests | RF-6b |
| 7 | UI: selector moneda, confirmación edición, listados, dashboard, histórico | RF-1, RF-3, RF-5, RF-6, RF-6b |
| 8 | Actualizar `movements.md`, `API_DOCUMENTATION.md`; cerrar #1 | RF-1, RNF-5 |

---

### 5.2 Entrega 2 — Ahorros (#3)

| Paso | Tarea | RF |
|------|-------|-----|
| 1 | Migraciones `WalletPresets`, `UserWallets`, `WalletInitialBalances`, `WalletTransactions`, preferencia usuario | RF-9, RF-11, RF-13, RNF-2 |
| 2 | Seeders wallet presets; `GET /v1/wallet-presets` | RF-11 |
| 3 | `savingsService` CRUD, depósitos/retiros, saldos derivados | RF-9 |
| 4 | Vinculación opcional + `linkedMovementSync` + tests cascada | RF-10 |
| 5 | Transferencias atómicas + vínculo dual opcional + tests | RF-12 |
| 6 | UI `Savings.tsx`, formularios, transferencias, toggle dashboard | RF-9–RF-13 |
| 7 | Crear `savings.md`, actualizar API doc; cerrar #3 | RF-9–RF-12, RNF-5 |

---

## 6. Matriz de cobertura RF / RNF

| ID | Descripción | Sección del plan |
|----|-------------|------------------|
| **RF-1** | Moneda en movimientos | §1.2 Movements, §2.2 Movement, DT-1, §5.1 paso 3 |
| **RF-2** | Validación montos > 0 | §1.2 Validations, §4.2, §5.1 paso 3 |
| **RF-3** | Edición moneda no vinculada | §1.3 Currency selector, §4.1 Front |
| **RF-4** | Conversión en consulta + cache | §1.2 exchangeRate, DT-2, DT-9, DT-10, DT-13, §4.2 |
| **RF-5** | Moneda base ARS | §2.2 monthlyAggregate, DT-1 |
| **RF-6** | Vistas agregadas flujo mensual | §1.2 movements/budgets, §4.2 aggregates |
| **RF-6b** | Histórico anual por moneda | §2.2 annualHistory, DT-3, §4.2 history |
| **RF-7** | Presupuestos en ARS | §1.2 budgets, DT-13, §4.2 |
| **RF-8** | Catálogo monedas | §1.2 Currencies, §2.1, DT-8 |
| **RF-9** | Wallet multi-moneda | §1.2 Savings, §2.2 UserWallet, DT-4, §4.3 |
| **RF-10** | Vinculación opcional + cascada | §1.2 linkedMovementSync, DT-6, §4.3 |
| **RF-11** | Catálogo wallets híbrido | §1.2 WalletPreset, §2.2, §4.3 nombres |
| **RF-12** | Transferencia atómica | §1.2 Transfers, DT-5, DT-7, §4.3 |
| **RF-13** | Total ahorrado opcional dashboard | §1.2 User preferences, DT-12, §4.1 preferences |
| **RF-14** | Aislamiento multi-tenant | §2.1, DT-11, §4.1 tenancy |
| **RNF-1** | Resiliencia cotizaciones | DT-13 |
| **RNF-2** | Migraciones versionadas | §2.4, §5 |
| **RNF-3** | Precisión conversión | DT-10, §4.2 |
| **RNF-4** | Trazabilidad | Encabezado, issues #1/#3 |
| **RNF-5** | Idioma y tipado | §1.3 Types, §1.4 |
| **RNF-6** | Verificabilidad | §4 completa |
| **RNF-7** | Incrementalidad | §5.1 paso 1 backfill ARS |
| **RNF-8** | Cache global | DT-2, §2.3 exchangeRateCache |
| **RNF-9** | Dependencias | DT-9, DT-14 |

---

## 7. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación | RF |
|--------|---------|------------|-----|
| Bluelytics sin cotización EUR blue | Fallo total dashboard con movimientos EUR | Spike manual antes de Entrega 1; mismo fallback que USD; test con mock | RF-4 |
| APIs externas caídas en producción | Sin totales convertidos ni % presupuesto | DT-13 degradación graceful; registro individual sigue funcionando | RNF-1 |
| Cascada vinculados mal implementada | Desincronización wallet ↔ flujo mensual | Tests dedicados `linkedMovementSync`; transacción DB en escrituras pareadas | RF-10 |
| Transferencia parcial por error | Saldos inconsistentes | DT-5 transacción Sequelize; tests rollback | RF-12 |
| Regresión tenancy en módulos nuevos | Filtración de datos | Reutilizar `tenant.js`; tests `tenancy.savings` | RF-14 |
| Validación monto por longitud de string (legacy) | Acepta "0" hoy | Corregir en Entrega 1 paso 3 (RF-2) | RF-2 |

---

## 8. Conformidad constitucional

| Principio | Aplicación Fase 1 | Verificación |
|-----------|-------------------|--------------|
| **1. Stack fijo** | Sin nuevas deps salvo necesidad documentada (DT-14) | Revisión PR + spec actualizada |
| **2. Spec primero** | spec 002 activa; dominio/API antes o en mismo PR | `movements.md`, `savings.md`, API doc |
| **3. Lógica separada de UI** | Conversión, saldos, cascada en services/helpers | §1.2, §4 tests unitarios |
| **4. Tests donde importa** | §4 — sin merge si fallan tests del comportamiento tocado | `pnpm test` verde |
| **5. Persistencia por migraciones** | §2.4 — solo migraciones versionadas | Archivos en `back/migrations/` |
| **6. Idioma y tipado** | APIs en inglés; UI español; `.tsx` + `src/types/` | Convención + tipos nuevos |

---

## 9. Criterios de done del plan

### Entrega 1
- [ ] Migraciones y seeders de monedas aplicados; históricos con ARS.
- [ ] RF-1–RF-8, RF-6b, RF-14 cumplidos con tests en §4.2–4.3 Entrega 1.
- [ ] `movements.md` y API doc actualizados.
- [ ] Issue #1 cerrable.

### Entrega 2
- [ ] Migraciones savings y preferencia aplicadas.
- [ ] RF-9–RF-13 cumplidos con tests en §4.3.
- [ ] `savings.md` y API doc actualizados.
- [ ] Issue #3 cerrable.

### Fase 1 completa
- [ ] `pnpm test` verde sin regresiones Fase 0.
- [ ] Matriz §6 cubre todos los RF y RNF de spec 002.
