# Tareas — Spec 002 Fase 1 (Multi-moneda y Ahorros)

> **Spec:** [spec.md](./spec.md) · **Plan:** [plan.md](./plan.md) · **Issues:** [#1](https://github.com/Frangia22/Control-de-gastos/issues/1), [#3](https://github.com/Frangia22/Control-de-gastos/issues/3)
>
> Tareas de **20–30 min** en orden de dependencia. Marcar `[x]` al completar.

---

## Pre-requisitos

- [x] **T-00** Fase 0 completada (spec 001, tests bootstrap, tenancy JWT)
  - **RF:** RF-14
  - **Hecho cuando:** `pnpm test` pasa en raíz; spec 001 marcada `FASE 0 COMPLETA`.

---

## Entrega 1 — Bloque A: Esquema y catálogo de monedas

- [x] **T-01** Migración tabla `Currencies` + seeder ARS/USD/EUR
  - **RF:** RF-8, RNF-2
  - **Depende de:** T-00
  - **Hecho cuando:** migración `up`/`down` reversible existe; seeder inserta 3 monedas; `pnpm sequelize db:migrate` termina sin error en entorno local.

- [x] **T-02** Migración `currencyCode` FK en `Movements` + backfill ARS en históricos
  - **RF:** RF-1, RNF-2, RNF-7
  - **Depende de:** T-01
  - **Hecho cuando:** columna `currencyCode` NOT NULL con default `ARS`; registros existentes quedan con `ARS`; migración reversible.

- [x] **T-03** Modelo Sequelize `Currency` y asociación en `Movement`
  - **RF:** RF-1, RF-8
  - **Depende de:** T-02
  - **Hecho cuando:** `Movement` expone `currencyCode`; modelo `Currency` consultable desde `services/currencies.js`.

- [x] **T-04** `services/currencies.js` + endpoint `GET /v1/currencies`
  - **RF:** RF-8, RF-14
  - **Depende de:** T-03
  - **Hecho cuando:** respuesta JSON lista ARS, USD, EUR; requiere autenticación; controller delgado sin lógica de negocio.

---

## Entrega 1 — Bloque B: Movimientos con moneda

- [x] **T-05** Validar monto > 0 en `helpers/validations.js`
  - **RF:** RF-2
  - **Depende de:** T-00
  - **Hecho cuando:** monto `0` o negativo devuelve error en español; test en `validations.movement.test.js` pasa.

- [x] **T-06** Persistir `currencyCode` en create/update de movimientos
  - **RF:** RF-1, RF-14
  - **Depende de:** T-02, T-03
  - **Hecho cuando:** POST/PUT aceptan `currencyCode` del catálogo; rechazan códigos inválidos; `idUser` desde JWT.

- [x] **T-07** Tests create/update movimiento con moneda
  - **RF:** RF-1, RNF-6
  - **Depende de:** T-06
  - **Hecho cuando:** tests cubren ARS/USD/EUR válidos y código inválido rechazado.

- [x] **T-08** Crear `front/src/types/currency.ts` y actualizar `movement.ts`
  - **RF:** RF-1, RNF-5
  - **Depende de:** T-02
  - **Hecho cuando:** `CurrencyCode` exportado; `Movement.currencyCode` obligatorio; barrel `types/index.ts` actualizado; compila.

- [x] **T-09** Cliente `front/src/services/currencies.js` + hook selector
  - **RF:** RF-1, RF-8
  - **Depende de:** T-04, T-08
  - **Hecho cuando:** hook carga catálogo; formulario abre con ARS preseleccionado; envía `currencyCode` al API.

- [x] **T-10** Diálogo confirmación al editar moneda (movimiento no vinculado)
  - **RF:** RF-3
  - **Depende de:** T-09
  - **Hecho cuando:** cambiar moneda muestra advertencia en español; cancelar no persiste; confirmar guarda misma cifra numérica.

---

## Entrega 1 — Bloque C: Servicio de cotización

- [x] **T-11** Spike manual: verificar cotización EUR blue en DolarAPI y Bluelytics
  - **RF:** RF-4
  - **Depende de:** T-00
  - **Hecho cuando:** resultado documentado en comentario del servicio o nota en PR; si EUR no disponible, decisión de fallback registrada antes de implementar.

- [x] **T-12** Implementar `services/exchangeRate.js` (DolarAPI → Bluelytics, `fetch` nativo)
  - **RF:** RF-4, RNF-9
  - **Depende de:** T-11
  - **Hecho cuando:** servicio obtiene cotización blue USD→ARS y EUR→ARS; sin llamadas desde controllers; sin dependencia npm nueva (DT-9).

- [x] **T-13** Cache global TTL 15 minutos en `exchangeRateService`
  - **RF:** RF-4, RNF-8
  - **Depende de:** T-12
  - **Hecho cuando:** segunda llamada dentro de 15 min no invoca API externa; expiración refresca en siguiente consulta; misma ventana para todos los usuarios.

- [x] **T-14** Helper `helpers/currencyConversion.js` — `convertAmountToArs` + redondeo 2 decimales
  - **RF:** RF-4, RF-5, RNF-3
  - **Depende de:** T-12
  - **Hecho cuando:** función pura redondea por movimiento antes de devolver; ARS devuelve monto sin conversión.

- [x] **T-15** Tests `exchangeRate.test.js` (mock fetch, fallback, fallo total, cache TTL)
  - **RF:** RF-4, RNF-6
  - **Depende de:** T-13
  - **Hecho cuando:** `pnpm test` en `/back` pasa: DolarAPI ok, fallback Bluelytics, ambas caídas, cache hit/expired con `vi.useFakeTimers`.

- [x] **T-16** Tests `currencyConversion.test.js` (redondeo y suma agregada)
  - **RF:** RF-4, RNF-3, RNF-6
  - **Depende de:** T-14
  - **Hecho cuando:** casos de plan §4.2 pasan: ARS sin conversión, USD redondeado, suma mixta ARS+USD.

---

## Entrega 1 — Bloque D: Agregados del flujo mensual (conversión ARS)

- [x] **T-17** Integrar conversión en `getBalance` y `getMovementTotalAndQuantity`
  - **RF:** RF-4, RF-5, RF-6
  - **Depende de:** T-14, T-15
  - **Hecho cuando:** totales y % cambio del mes usan ARS convertido; `conversionStatus: "unavailable"` sin total convertido si APIs caen (DT-13).

- [x] **T-18** Integrar conversión en `getMonthlyStats` y `getExpensesByCategory`
  - **RF:** RF-4, RF-6
  - **Depende de:** T-14
  - **Hecho cuando:** estadísticas mensuales y gastos por categoría expresan montos en ARS convertido con misma ventana de cotización.

- [x] **T-19** Integrar conversión en consumo de presupuestos (`services/budgets.js`)
  - **RF:** RF-4, RF-7
  - **Depende de:** T-14
  - **Hecho cuando:** comparación tope ARS vs egresos convertidos; sin % consumo si falla conversión total.

- [x] **T-20** Integrar conversión en widgets últimos ingresos/egresos (si agregan montos)
  - **RF:** RF-6
  - **Depende de:** T-14
  - **Hecho cuando:** montos mostrados en ARS convertido o aviso si API caída.

- [x] **T-21** Tests `movements.aggregates.test.js` (balance, stats, presupuestos con mock de tasas)
  - **RF:** RF-6, RF-7, RNF-6
  - **Depende de:** T-17, T-18, T-19
  - **Hecho cuando:** tests verifican totales convertidos y degradación graceful ante fallo de APIs.

- [x] **T-22** Refactor histórico anual → totales por moneda (RF-6b, sin `exchangeRateService`)
  - **RF:** RF-6b
  - **Depende de:** T-02
  - **Hecho cuando:** respuesta mensual incluye `{ ARS, USD, EUR }` por mes; mes sin movimientos = 0 por moneda.

- [x] **T-23** Tests `movements.history.test.js` (histórico por moneda)
  - **RF:** RF-6b, RNF-6
  - **Depende de:** T-22
  - **Hecho cuando:** test verifica mes con USD+ARS devuelve totales separados; no invoca `exchangeRateService`.

---

## Entrega 1 — Bloque E: UI reportes y documentación

- [x] **T-24** Dashboard y balance: totales ARS + aviso fallo conversión
  - **RF:** RF-5, RF-6, HU-3
  - **Depende de:** T-17
  - **Hecho cuando:** dashboard refleja API convertida; mensaje en español si APIs caídas; sin total parcial.

- [x] **T-25** UI histórico anual multi-moneda (gráfico/tabla por moneda)
  - **RF:** RF-6b, HU-3b
  - **Depende de:** T-22
  - **Hecho cuando:** pantalla muestra series o columnas por moneda; sin total ARS único.

- [x] **T-26** Listados de movimientos: mostrar moneda original por ítem
  - **RF:** RF-1, RF-6
  - **Depende de:** T-09
  - **Hecho cuando:** cada fila muestra monto + código moneda; sin subtotal convertido en paginación.

- [x] **T-27** Actualizar `movements.md` — moneda y monto > 0 `IMPLEMENTADO`
  - **RF:** RF-1, RF-2
  - **Depende de:** T-06, T-05
  - **Hecho cuando:** `currencyCode` y validación monto > 0 marcados `IMPLEMENTADO`; tenancy JWT vigente.

- [x] **T-28** Actualizar `back/API_DOCUMENTATION.md` (moneda + histórico RF-6b)
  - **RF:** RF-1, RNF-5 (principio 2)
  - **Depende de:** T-04, T-22
  - **Hecho cuando:** endpoints documentados referencian `movements.md`; JSON incluye `currencyCode` y formato histórico por moneda.

- [x] **T-29** Verificar criterios de finalización Entrega 1 y cerrar issue #1
  - **RF:** RF-1–RF-8, RF-14
  - **Depende de:** T-05–T-28
  - **Hecho cuando:** checklist `spec.md` §Entrega 1 cumplido; `pnpm test` verde; issue #1 cerrada.

---

## Entrega 2 — Bloque F: Esquema y catálogo de wallets

- [x] **T-30** Migración `WalletPresets` + seeder (8 sugerencias)
  - **RF:** RF-11, RNF-2
  - **Depende de:** T-29
  - **Hecho cuando:** tabla y seeder con Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá.

- [x] **T-31** Migración `UserWallets` + `WalletInitialBalances`
  - **RF:** RF-9, RNF-2
  - **Depende de:** T-30
  - **Hecho cuando:** tablas con `idUser`, nombre único por usuario, saldo inicial por moneda; migración reversible.

- [x] **T-32** Migración `WalletTransactions` (`linkedMovementId`, `transferGroupId`)
  - **RF:** RF-9, RF-10, RF-12, RNF-2
  - **Depende de:** T-31
  - **Hecho cuando:** tabla con `type` deposit/withdrawal, `currencyCode`, vínculos nullable; `idUser` en cada fila.

- [x] **T-33** Migración `showSavingsTotalOnDashboard` en `Users` (default `false`)
  - **RF:** RF-13, RNF-2
  - **Depende de:** T-31
  - **Hecho cuando:** columna BOOLEAN NOT NULL DEFAULT false; registros existentes quedan desactivados.

- [x] **T-34** Endpoint `GET /v1/wallet-presets`
  - **RF:** RF-11
  - **Depende de:** T-30
  - **Hecho cuando:** lista sugerencias compartidas; autenticado.

---

## Entrega 2 — Bloque G: Servicio de ahorros (back)

- [x] **T-35** `services/savings.js` — CRUD wallet (crear, listar, renombrar, eliminar)
  - **RF:** RF-9, RF-11, RF-14
  - **Depende de:** T-31
  - **Hecho cuando:** nombres únicos por usuario; rechaza delete con saldo ≠ 0; tenancy por JWT.

- [x] **T-36** `savingsService` — depósito y retiro; saldo derivado (DT-4)
  - **RF:** RF-9, RF-2
  - **Depende de:** T-35, T-32
  - **Hecho cuando:** saldo = inicial + depósitos − retiros por moneda; rechaza monto ≤ 0 y retiro > saldo.

- [x] **T-37** Vinculación opcional depósito/retiro ↔ movimiento mensual
  - **RF:** RF-10
  - **Depende de:** T-36, T-06
  - **Hecho cuando:** opción crea movimiento vinculado con categoría obligatoria; declinar solo afecta wallet.

- [x] **T-38** `helpers/linkedMovementSync.js` — cascada monto/moneda/delete
  - **RF:** RF-10
  - **Depende de:** T-37
  - **Hecho cuando:** editar monto/moneda propaga al pareado tras confirmación; eliminar cascada; campos no monetarios no propagan.

- [x] **T-39** Transferencia atómica (`sequelize.transaction`) + vínculo opcional egreso+ingreso
  - **RF:** RF-12, RF-10
  - **Depende de:** T-36, T-37
  - **Hecho cuando:** misma moneda atómica con `transferGroupId`; rechaza origen=destino y cross-moneda; rollback si falla vínculo mensual (DT-5, DT-7).

- [x] **T-40** Endpoint PATCH preferencia `showSavingsTotalOnDashboard`
  - **RF:** RF-13, RF-14
  - **Depende de:** T-33
  - **Hecho cuando:** usuario autenticado persiste preferencia; solo modifica su propia fila.

- [x] **T-41** Tests `savings.test.js` (saldo, nombres duplicados, delete con saldo)
  - **RF:** RF-9, RF-11, RNF-6
  - **Depende de:** T-36
  - **Hecho cuando:** casos de plan §4.3 saldo pasan; nombre duplicado rechazado.

- [x] **T-42** Tests `linkedMovementSync.test.js` y `savings.transfer.test.js`
  - **RF:** RF-10, RF-12, RNF-6
  - **Depende de:** T-38, T-39
  - **Hecho cuando:** cascada edit/delete y transferencia atómica (ok, insuficiente, rollback, cross-moneda) pasan.

- [x] **T-43** Tests `tenancy.savings.test.js` y `userPreferences.test.js`
  - **RF:** RF-14, RF-13, RNF-6
  - **Depende de:** T-35, T-40
  - **Hecho cuando:** usuario B no accede wallet de A; preferencia default false y PATCH persiste.

---

## Entrega 2 — Bloque H: UI ahorros y dashboard

- [x] **T-44** Tipos TS: `wallet.ts`, `userPreferences.ts` + barrel
  - **RF:** RF-9, RF-11, RF-13, RNF-5
  - **Depende de:** T-31
  - **Hecho cuando:** `UserWallet`, `WalletTransaction`, `WalletPreset`, preferencia dashboard exportados; compilan.

- [x] **T-45** Cliente `front/src/services/savings.js`
  - **RF:** RF-9, RF-12
  - **Depende de:** T-35, T-44
  - **Hecho cuando:** funciones HTTP para wallets, transacciones y transferencias; sin lógica de negocio.

- [x] **T-46** Página `Savings.tsx` — listado y detalle de wallets
  - **RF:** RF-9, RF-11, HU-6, HU-7
  - **Depende de:** T-45
  - **Hecho cuando:** usuario crea wallet (sugerida o custom), ve saldos por moneda e historial.

- [x] **T-47** Formularios depósito/retiro con opción vincular flujo mensual
  - **RF:** RF-10, HU-8
  - **Depende de:** T-37, T-46
  - **Hecho cuando:** checkbox vincular; categoría obligatoria si acepta; botón deshabilitado tras primer envío.

- [x] **T-48** UI transferencia entre wallets (misma moneda + vinculación opcional)
  - **RF:** RF-12, HU-9
  - **Depende de:** T-39, T-46
  - **Hecho cuando:** flujo único confirma retiro+depósito; vincular genera egreso+ingreso mensuales.

- [x] **T-49** Hook `useDashboardPreferences` + toggle total ahorrado
  - **RF:** RF-13, HU-10
  - **Depende de:** T-40, T-36
  - **Hecho cuando:** default oculto; activar muestra total ARS (o 0 sin wallets); persiste entre sesiones.

- [x] **T-50** Total convertido ARS en detalle de wallet
  - **RF:** RF-9, RF-4
  - **Depende de:** T-36, T-14
  - **Hecho cuando:** vista wallet muestra `totalConvertedArs` cuando cotización disponible; aviso si falla.

---

## Entrega 2 — Bloque I: Documentación y cierre

- [x] **T-51** Crear `specs/002-finance-tracking-multimoney/savings.md`
  - **RF:** RF-9–RF-12
  - **Depende de:** T-39
  - **Hecho cuando:** entidad, operaciones, vínculos y transferencias documentados con estados `IMPLEMENTADO`.

- [x] **T-52** Actualizar `back/API_DOCUMENTATION.md` — endpoints savings y preferencia
  - **RF:** RF-9–RF-13 (principio 2)
  - **Depende de:** T-39, T-40
  - **Hecho cuando:** rutas wallets/transfers/preferences documentadas; referencia a `savings.md`.

- [x] **T-53** Verificar criterios de finalización Entrega 2 y cerrar issue #3
  - **RF:** RF-9–RF-14
  - **Depende de:** T-30–T-52
  - **Hecho cuando:** checklist `spec.md` §Entrega 2 cumplido; `pnpm test` verde; issue #3 cerrada.

- [x] **T-54** Verificar criterios de finalización Fase 1 completa
  - **RF:** RF-1–RF-14, RNF-1–RNF-9
  - **Depende de:** T-29, T-53
  - **Hecho cuando:** ambas entregas completas; sin regresiones Fase 0; matriz RF del plan §6 cubierta.

---

## Resumen de dependencias

```
T-00 (Fase 0)
  │
  ├─► Entrega 1
  │     T-01→T-02→T-03→T-04
  │     T-05 (paralelo tras T-00)
  │     T-06→T-07
  │     T-08→T-09→T-10
  │     T-11→T-12→T-13→T-14→T-15→T-16
  │     T-17..T-20 (tras T-14) → T-21
  │     T-22→T-23 (paralelo a C tras T-02)
  │     T-24..T-28 → T-29
  │
  └─► Entrega 2 (tras T-29)
        T-30→T-31→T-32, T-33
        T-34 (tras T-30)
        T-35→T-36→T-37→T-38→T-39
        T-40 (tras T-33)
        T-41..T-43 (tests tras servicios)
        T-44 (tras T-31) → T-45→T-46→T-47→T-48
        T-49 (tras T-40, T-36)
        T-50 (tras T-36, T-14)
        T-51→T-52 → T-53 → T-54
```

**Paralelizable:** T-05 y T-11 con Bloque A; T-22 con Bloque C (tras T-02); T-44 con Bloque G (tras T-31); T-40 con Bloque G (tras T-33).

---

## Cobertura RF / RNF — Fase 1

| ID | Tareas |
|----|--------|
| RF-1 | T-02, T-03, T-06–T-10, T-26, T-27 |
| RF-2 | T-05, T-36 |
| RF-3 | T-10, T-38 |
| RF-4 | T-11–T-20, T-24, T-50 |
| RF-5 | T-14, T-17, T-24 |
| RF-6 | T-17–T-20, T-24, T-26 |
| RF-6b | T-22, T-23, T-25 |
| RF-7 | T-19, T-21, T-24 |
| RF-8 | T-01, T-03, T-04, T-09 |
| RF-9 | T-31, T-32, T-35, T-36, T-44, T-46, T-50 |
| RF-10 | T-32, T-37, T-38, T-39, T-47 |
| RF-11 | T-30, T-34, T-35, T-41, T-46 |
| RF-12 | T-39, T-42, T-48 |
| RF-13 | T-33, T-40, T-43, T-49 |
| RF-14 | T-06, T-35, T-40, T-43 |
| RNF-2 | T-01, T-02, T-30, T-31, T-32, T-33 |
| RNF-3 | T-14, T-16 |
| RNF-5 | T-08, T-27, T-28, T-44, T-51, T-52 |
| RNF-6 | T-07, T-15, T-16, T-21, T-23, T-41–T-43 |
| RNF-8 | T-13 |
| RNF-9 | T-12 |
