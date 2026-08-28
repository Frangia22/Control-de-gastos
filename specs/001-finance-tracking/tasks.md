# Tareas — Spec 001 Fase 0 (Fundación)

> **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md) · **Issue:** #4, #5, #6
>
> Tareas de **20–30 min** en orden de dependencia. Marcar `[x]` al completar.

---

## Pre-requisitos documentales (completados)

- [x] **T-00a** Gobernanza de specs (`specs/README.md`)
  - **RF:** RF-1
  - **Hecho cuando:** existe flujo spec → código → API con estados por requisito.

- [x] **T-00b** Spec de dominio movimientos (`movements.md`)
  - **RF:** RF-2
  - **Hecho cuando:** entidad, validaciones, operaciones y moneda `PREVISTO` documentados.

- [x] **T-00c** Referencia API → movements.md
  - **RF:** RF-3
  - **Hecho cuando:** `back/API_DOCUMENTATION.md` enlaza a `movements.md` como fuente de verdad.

- [x] **T-00d** Plan técnico (`plan.md`)
  - **RF:** RF-14, RF-15
  - **Hecho cuando:** módulos, modelo JSON, decisiones y estrategia de tests definidos.

---

## Bloque 1 — TypeScript incremental

- [ ] **T-01** Instalar dependencias TypeScript en `/front`
  - **RF:** RF-15
  - **Depende de:** T-00d
  - **Hecho cuando:** `typescript`, `@types/react` y `@types/react-dom` están en `front/package.json` y `pnpm install` termina sin errores.

- [ ] **T-02** Crear `front/tsconfig.json` con `allowJs: true`
  - **RF:** RF-4
  - **Depende de:** T-01
  - **Hecho cuando:** el archivo existe, incluye `src/types/` y no exige migrar `.jsx` existentes.

- [ ] **T-03** Crear `front/src/types/movement.ts`
  - **RF:** RF-5
  - **Depende de:** T-02
  - **Hecho cuando:** exporta interfaz `Movement` con campos `IMPLEMENTADO` + `currencyCode?` marcado opcional (`PREVISTO`).

- [ ] **T-04** Crear `front/src/types/category.ts`
  - **RF:** RF-5
  - **Depende de:** T-02
  - **Hecho cuando:** exporta interfaz `Category` alineada con la API vigente.

- [ ] **T-05** Crear `front/src/types/user.ts`
  - **RF:** RF-5
  - **Depende de:** T-02
  - **Hecho cuando:** exporta interfaz `User` con campos usados por el front.

- [ ] **T-06** Crear `front/src/types/budget.ts`
  - **RF:** RF-5
  - **Depende de:** T-02
  - **Hecho cuando:** exporta interfaz `Budget` con `idCategory` y `amount`.

- [ ] **T-07** Crear `front/src/types/index.ts` (barrel export)
  - **RF:** RF-5
  - **Depende de:** T-03, T-04, T-05, T-06
  - **Hecho cuando:** reexporta Movement, Category, User y Budget desde un único punto de entrada.

- [ ] **T-08** Crear `front/src/components/FoundationSmoke.tsx`
  - **RF:** RF-4, RF-5
  - **Depende de:** T-07
  - **Hecho cuando:** componente `.tsx` importa un tipo de `src/types/` y compila sin errores.

- [ ] **T-09** Verificar build y dev con convivencia JS + TS
  - **RF:** RF-4
  - **Depende de:** T-08
  - **Hecho cuando:** `pnpm dev` y `pnpm build` en `/front` terminan sin errores con `.jsx` y `.tsx` coexistiendo.

---

## Bloque 2 — Tests backend

- [ ] **T-10** Instalar Vitest en `/back`
  - **RF:** RF-15
  - **Depende de:** T-00d
  - **Hecho cuando:** `vitest` está en `back/package.json` devDependencies.

- [ ] **T-11** Configurar script `test` en `/back`
  - **RF:** RF-12
  - **Depende de:** T-10
  - **Hecho cuando:** `pnpm test` en `/back` ejecuta Vitest (aunque aún sin tests).

- [ ] **T-12** Extraer `calculateSavingsPercentage(income, expense)` como función pura
  - **RF:** RF-14
  - **Depende de:** T-11
  - **Hecho cuando:** la función vive en módulo importable (ej. `back/helpers/movementCalculations.js`) y `getMonthlyStats` la usa sin cambiar resultado.

- [ ] **T-13** Extraer `calculatePercentageChange(current, previous)` como función pura
  - **RF:** RF-14
  - **Depende de:** T-11
  - **Hecho cuando:** la función vive en el mismo módulo de cálculos y `getBalance` / `getMovementTotalAndQuantity` la usan sin cambiar resultado.

- [ ] **T-14** Escribir `back/__tests__/movements.calculations.test.js`
  - **RF:** RF-13, RF-14
  - **Depende de:** T-12, T-13
  - **Hecho cuando:** tests pasan para casos: ahorro normal, ingreso 0, gasto > ingreso, crecimiento %, anterior 0, sin cambio.

- [ ] **T-15** Escribir `back/__tests__/validations.movement.test.js`
  - **RF:** RF-13, RF-14
  - **Depende de:** T-11
  - **Hecho cuando:** tests pasan para `detail` vacío, `amount` no numérico y `idWayToPay` faltante; mensajes en español verificados.

---

## Bloque 3 — Tests frontend

- [ ] **T-16** Instalar Vitest + Testing Library + jsdom en `/front`
  - **RF:** RF-15
  - **Depende de:** T-00d
  - **Hecho cuando:** `vitest`, `@testing-library/react` y `jsdom` están en `front/package.json`.

- [ ] **T-17** Configurar Vitest en `/front` (`vitest.config.ts`)
  - **RF:** RF-12
  - **Depende de:** T-16, T-02
  - **Hecho cuando:** `pnpm test` en `/front` ejecuta Vitest con entorno jsdom.

- [ ] **T-18** Escribir `front/__tests__/validations.test.js`
  - **RF:** RF-13, RF-14
  - **Depende de:** T-17
  - **Hecho cuando:** al menos un test pasa validando un campo (ej. `detail` vacío devuelve error en español).

---

## Bloque 4 — Agregador de tests (monorepo)

- [ ] **T-19** Crear `package.json` en raíz con workspaces
  - **RF:** RF-12, RF-15
  - **Depende de:** T-11, T-17
  - **Hecho cuando:** raíz declara workspaces `back` y `front`.

- [ ] **T-20** Agregar script `pnpm test` unificado en raíz
  - **RF:** RF-12
  - **Depende de:** T-19, T-14, T-15, T-18
  - **Hecho cuando:** `pnpm test` desde la raíz ejecuta back + front secuencialmente y falla si cualquiera falla.

---

## Bloque 5 — Multi-tenant (endurecimiento)

- [ ] **T-21** Crear helper `getAuthenticatedUserId(req)` desde JWT
  - **RF:** RF-17
  - **Depende de:** —
  - **Hecho cuando:** helper extrae `idUser` del token decodificado y lanza/retorna 401 si no hay token válido.

- [ ] **T-22** Aplicar `idUser` del token en `getAllMovements`
  - **RF:** RF-17
  - **Depende de:** T-21
  - **Hecho cuando:** el listado filtra por usuario autenticado sin depender de `?user=` del query.

- [ ] **T-23** Aplicar `idUser` del token en consultas agregadas
  - **RF:** RF-17
  - **Depende de:** T-21
  - **Hecho cuando:** `getBalance`, `getMonthlyStats`, `getMovementTotalAndQuantity`, `getLastIncome`, `getLastExpense` y `getExpensesByCategory` usan `idUser` del token.

- [ ] **T-24** Proteger `GET /history-movements` con `checkToken`
  - **RF:** RF-17
  - **Depende de:** T-21
  - **Hecho cuando:** la ruta exige autenticación y filtra por usuario del token.

- [ ] **T-25** Validar ownership en `getOneMovement`, `updateMovement` y `deleteMovement`
  - **RF:** RF-17
  - **Depende de:** T-21
  - **Hecho cuando:** operaciones sobre movimiento de otro usuario retornan 403 o 404.

- [ ] **T-26** Escribir test de tenancy para movimientos
  - **RF:** RF-13, RF-17
  - **Depende de:** T-22, T-25
  - **Hecho cuando:** test verifica que usuario A no accede movimiento de usuario B (mock o integración ligera).

---

## Bloque 6 — Cierre Fase 0

- [ ] **T-27** Actualizar `movements.md` — tenancy reforzado
  - **RF:** RF-2, RF-17
  - **Depende de:** T-22–T-25
  - **Hecho cuando:** sección tenancy refleja `idUser` desde JWT; caso límite "movimiento ajeno" marcado `IMPLEMENTADO`.

- [ ] **T-28** Verificar checklist de criterios de finalización en `spec.md`
  - **RF:** RF-1–RF-5, RF-12–RF-15, RF-17
  - **Depende de:** T-09, T-20, T-26, T-27
  - **Hecho cuando:** los 7 criterios de finalización de `spec.md` están cumplidos y marcados.

- [ ] **T-29** Cerrar issues #4, #5 y #6 en GitHub
  - **RF:** RF-1–RF-5, RF-12–RF-15, RF-17
  - **Depende de:** T-28
  - **Hecho cuando:** las tres issues tienen checklist completo y están cerradas con referencia al commit de Fase 0.

---

## Resumen de dependencias

```
T-00 (docs) ─┬─► Bloque 1 (TS): T-01→T-02→T-03..07→T-08→T-09
             ├─► Bloque 2 (back tests): T-10→T-11→T-12,13→T-14,15
             ├─► Bloque 3 (front tests): T-16→T-17→T-18
             │
             ├─► T-19,20 (agregador) ← Bloque 2 + 3
             │
             └─► Bloque 5 (tenancy): T-21→T-22..26
                                    └─► T-27→T-28→T-29
```

**Paralelizable:** Bloques 1, 2 y 3 pueden avanzar en paralelo tras T-00. Bloque 5 es independiente de tests pero conviene después de T-21.

---

## Cobertura RF — Fase 0

| RF | Tareas |
|----|--------|
| RF-1 | T-00a, T-28 |
| RF-2 | T-00b, T-27 |
| RF-3 | T-00c |
| RF-4 | T-02, T-08, T-09 |
| RF-5 | T-03–T-08 |
| RF-12 | T-11, T-17, T-19, T-20 |
| RF-13 | T-14, T-15, T-18, T-26 |
| RF-14 | T-12, T-13, T-14, T-15, T-18 |
| RF-15 | T-01, T-10, T-16, T-19 |
| RF-17 | T-21–T-27 |

> RF-6 a RF-11 y RF-18: Fase 1 — ver [phase-1-design.md](./phase-1-design.md) y §5 de [plan.md](./plan.md).  
> RF-16: migraciones — solo Fase 1.

---

## Backlog Fase 1 (referencia, no ejecutar en Fase 0)

| Tarea | RF | Hecho cuando |
|-------|-----|--------------|
| Migración `Currencies` + seeder ARS/USD/EUR | RF-16, RF-18 | tabla existe con 3 monedas seed |
| Migración `currencyCode` en Movement + backfill ARS | RF-6 | históricos tienen ARS; nuevos movimientos exigen moneda |
| `exchangeRateService` DolarAPI → Bluelytics | RF-7, RF-8 | conversión blue con fallback testeada |
| Migraciones savings (UserWallet, WalletTransaction, WalletPreset) | RF-9, RF-11, RF-16, RF-18 | tablas creadas vía migración reversible |
| Módulo `savingsService` | RF-9, RF-10, RF-11 | CRUD wallets, depósitos, vínculos opcionales |
| UI `.tsx` moneda y ahorros | RF-4, RF-5, RF-6–RF-11 | pantallas nuevas compilan y consumen types |
| Tests Fase 1 (plan §4.3) | RF-13 | cobertura de conversión, savings y tenancy |
