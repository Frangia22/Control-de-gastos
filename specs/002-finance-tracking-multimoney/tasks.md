# Tareas — Spec 002 Fase 1 (Multi-moneda y Ahorros)

> **Spec:** [spec.md](./spec.md) · **Plan:** pendiente (`plan.md`); referencia técnica [plan 001 §Fase 1](../001-finance-tracking/plan.md) · **Issues:** [#1](https://github.com/Frangia22/Control-de-gastos/issues/1), [#3](https://github.com/Frangia22/Control-de-gastos/issues/3)
>
> Tareas de **20–30 min** en orden de dependencia. Marcar `[x]` al completar.

---

## Pre-requisitos

- [x] **T-00** Fase 0 completada (spec 001, tests bootstrap, tenancy JWT)
  - **RF:** —
  - **Hecho cuando:** `pnpm test` pasa en raíz; spec 001 marcada `FASE 0 COMPLETA`.

---

## Entrega 1 — Bloque A: Esquema y catálogo de monedas

- [ ] **T-01** Migración tabla `Currencies` + seeder ARS/USD/EUR
  - **RF:** RF-8, RNF-2
  - **Depende de:** T-00
  - **Hecho cuando:** migración `up`/`down` reversible existe; seeder inserta 3 monedas; `pnpm sequelize db:migrate` termina sin error en entorno local.

- [ ] **T-02** Migración `currencyCode` en `Movement` + backfill ARS en históricos
  - **RF:** RF-1, RNF-2, RNF-7
  - **Depende de:** T-01
  - **Hecho cuando:** columna `currencyCode` NOT NULL con default `ARS`; registros existentes quedan con `ARS`; migración reversible documentada.

- [ ] **T-03** Modelo Sequelize `Currency` y asociación en `Movement`
  - **RF:** RF-1, RF-8
  - **Depende de:** T-02
  - **Hecho cuando:** `Movement` expone `currencyCode`; modelo `Currency` consultable desde servicios.

- [ ] **T-04** Endpoint `GET /v1/currencies` (catálogo compartido)
  - **RF:** RF-8
  - **Depende de:** T-03
  - **Hecho cuando:** respuesta JSON lista ARS, USD, EUR; requiere autenticación; documentado en API.

---

## Entrega 1 — Bloque B: Movimientos con moneda

- [ ] **T-05** Validar monto > 0 en `validateMovementData` (back)
  - **RF:** RF-2
  - **Depende de:** T-00
  - **Hecho cuando:** monto `0` o negativo devuelve error en español; test en `back/__tests__/` pasa.

- [ ] **T-06** Persistir `currencyCode` en create/update de movimientos
  - **RF:** RF-1, RF-14
  - **Depende de:** T-02, T-03
  - **Hecho cuando:** POST/PUT aceptan `currencyCode` del catálogo; rechazan códigos inválidos; `idUser` sigue desde JWT.

- [ ] **T-07** Tests unitarios create movimiento con moneda
  - **RF:** RF-1, RNF-6
  - **Depende de:** T-06
  - **Hecho cuando:** tests cubren ARS/USD/EUR válidos y código inválido rechazado.

- [ ] **T-08** Actualizar `front/src/types/movement.ts` (`currencyCode` obligatorio)
  - **RF:** RF-1, RNF-6 (principio 6)
  - **Depende de:** T-02
  - **Hecho cuando:** tipo `Movement` incluye `currencyCode: 'ARS' | 'USD' | 'EUR'`; compila sin errores.

- [ ] **T-09** Selector de moneda en formularios ingreso/egreso (ARS preseleccionado)
  - **RF:** RF-1, HU-2
  - **Depende de:** T-04, T-08
  - **Hecho cuando:** formulario abre con ARS; usuario puede cambiar antes de guardar; envía `currencyCode` al API.

- [ ] **T-10** Diálogo confirmación al editar moneda (movimiento no vinculado)
  - **RF:** RF-3
  - **Depende de:** T-09
  - **Hecho cuando:** cambiar moneda muestra advertencia; cancelar no persiste; confirmar guarda misma cifra numérica.

---

## Entrega 1 — Bloque C: Servicio de cotización

- [ ] **T-11** Registrar dependencia HTTP en spec (verificar RNF-9) e implementar `exchangeRateService`
  - **RF:** RF-4, RNF-9
  - **Depende de:** T-00
  - **Hecho cuando:** servicio obtiene cotización blue USD→ARS y EUR→ARS vía DolarAPI con fallback Bluelytics; sin llamadas desde controllers.

- [ ] **T-12** Cache global TTL 15 minutos en `exchangeRateService`
  - **RF:** RF-4, RNF-8
  - **Depende de:** T-11
  - **Hecho cuando:** segunda llamada dentro de 15 min no invoca API externa; expiración refresca en siguiente consulta.

- [ ] **T-13** Helper `convertAmountToArs(amount, currencyCode, rates)` con redondeo 2 decimales
  - **RF:** RF-4, RF-5, RNF-3
  - **Depende de:** T-11
  - **Hecho cuando:** función pura redondea antes de devolver; ARS devuelve monto sin conversión.

- [ ] **T-14** Tests `exchangeRateService` (mock fetch, fallback, fallo total, cache TTL)
  - **RF:** RF-4, RNF-6
  - **Depende de:** T-12, T-13
  - **Hecho cuando:** `pnpm test` en `/back` pasa casos: DolarAPI ok, fallback Bluelytics, ambas caídas, cache hit/expired.

---

## Entrega 1 — Bloque D: Agregados del flujo mensual (conversión ARS)

- [ ] **T-15** Integrar conversión en `getBalance` y `getMovementTotalAndQuantity`
  - **RF:** RF-4, RF-5, RF-6
  - **Depende de:** T-13, T-14
  - **Hecho cuando:** totales y % cambio del mes usan ARS convertido; fallo API devuelve aviso sin total convertido.

- [ ] **T-16** Integrar conversión en `getMonthlyStats` y `getExpensesByCategory`
  - **RF:** RF-4, RF-6
  - **Depende de:** T-13
  - **Hecho cuando:** estadísticas mensuales y gastos por categoría expresan montos en ARS convertido.

- [ ] **T-17** Integrar conversión en consumo de presupuestos
  - **RF:** RF-4, RF-7
  - **Depende de:** T-13
  - **Hecho cuando:** comparación tope ARS vs egresos convertidos; sin % consumo si falla API.

- [ ] **T-18** Integrar conversión en widgets últimos ingresos/egresos (si agregan montos)
  - **RF:** RF-6
  - **Depende de:** T-13
  - **Hecho cuando:** montos mostrados en ARS convertido o aviso si API caída.

- [ ] **T-19** Refactor `getTotalAmountForMonth` → histórico por moneda (RF-6b)
  - **RF:** RF-6b
  - **Depende de:** T-02
  - **Hecho cuando:** respuesta mensual incluye totales separados ARS/USD/EUR; no invoca `exchangeRateService`.

- [ ] **T-20** Tests histórico anual por moneda
  - **RF:** RF-6b, RNF-6
  - **Depende de:** T-19
  - **Hecho cuando:** test verifica mes con USD+ARS devuelve dos totales sin ARS unificado; mes vacío = 0 por moneda.

---

## Entrega 1 — Bloque E: UI reportes y documentación

- [ ] **T-21** Dashboard y balance: mostrar totales ARS + aviso fallo conversión
  - **RF:** RF-5, RF-6, HU-3
  - **Depende de:** T-15
  - **Hecho cuando:** dashboard refleja API convertida; mensaje en español si APIs caídas.

- [ ] **T-22** UI histórico anual multi-moneda (gráfico/tabla)
  - **RF:** RF-6b, HU-3b
  - **Depende de:** T-19
  - **Hecho cuando:** pantalla muestra series o columnas por moneda; sin total ARS único.

- [ ] **T-23** Listados de movimientos: mostrar moneda original por ítem
  - **RF:** RF-1, RF-6
  - **Depende de:** T-09
  - **Hecho cuando:** cada fila muestra monto + código moneda; sin subtotal convertido en paginación.

- [ ] **T-24** Actualizar `movements.md` — moneda `IMPLEMENTADO`
  - **RF:** RF-1
  - **Depende de:** T-06
  - **Hecho cuando:** atributo `currencyCode` y validaciones marcados `IMPLEMENTADO`; tenancy JWT vigente.

- [ ] **T-25** Actualizar `back/API_DOCUMENTATION.md` (moneda + histórico RF-6b)
  - **RF:** RF-1, RNF-9 (principio 2)
  - **Depende de:** T-04, T-19
  - **Hecho cuando:** endpoints documentados referencian `movements.md`; formato JSON incluye `currencyCode`.

- [ ] **T-26** Verificar criterios de finalización Entrega 1 y cerrar issue #1
  - **RF:** RF-1–RF-8, RF-14
  - **Depende de:** T-05–T-25
  - **Hecho cuando:** checklist de `spec.md` §Entrega 1 cumplido; `pnpm test` verde; issue #1 cerrada.

---

## Entrega 2 — Bloque F: Esquema y catálogo de wallets

- [ ] **T-27** Migración `WalletPresets` + seeder (8 sugerencias)
  - **RF:** RF-11, RNF-2
  - **Depende de:** T-26
  - **Hecho cuando:** tabla y seeder con Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá.

- [ ] **T-28** Migraciones `UserWallet`, `WalletTransaction`, vínculo opcional con `Movement`
  - **RF:** RF-9, RF-10, RNF-2
  - **Depende de:** T-27
  - **Hecho cuando:** tablas creadas con `idUser`, saldos por moneda, `linkedMovementId` nullable; migraciones reversibles.

- [ ] **T-29** Migración preferencia usuario `showSavingsTotalOnDashboard` (default `false`)
  - **RF:** RF-13, RNF-2
  - **Depende de:** T-28
  - **Hecho cuando:** campo persistente por usuario; default desactivado en registros nuevos.

- [ ] **T-30** Endpoint `GET /v1/wallet-presets`
  - **RF:** RF-11
  - **Depende de:** T-27
  - **Hecho cuando:** lista sugerencias compartidas; autenticado.

---

## Entrega 2 — Bloque G: Servicio de ahorros (back)

- [ ] **T-31** `savingsService` — crear/listar/renombrar/eliminar wallet
  - **RF:** RF-9, RF-11, RF-14
  - **Depende de:** T-28
  - **Hecho cuando:** CRUD respeta nombres únicos por usuario; rechaza delete con saldo ≠ 0; tenancy por JWT.

- [ ] **T-32** `savingsService` — depósito y retiro multi-moneda + saldo
  - **RF:** RF-9, RF-2
  - **Depende de:** T-31
  - **Hecho cuando:** saldo = inicial + depósitos − retiros por moneda; rechaza monto ≤ 0 y retiro > saldo.

- [ ] **T-33** Vinculación opcional depósito/retiro ↔ movimiento mensual
  - **RF:** RF-10
  - **Depende de:** T-32, T-06
  - **Hecho cuando:** opción crea movimiento vinculado con categoría obligatoria; declinar solo afecta wallet.

- [ ] **T-34** Cascada editar/eliminar movimientos vinculados (monto/moneda con advertencia)
  - **RF:** RF-10, RF-3 (excepción vinculados)
  - **Depende de:** T-33
  - **Hecho cuando:** editar monto/moneda en un lado propaga al pareado tras confirmación; eliminar cascada en ambos.

- [ ] **T-35** Transferencia atómica entre wallets + vinculación opcional (egreso + ingreso)
  - **RF:** RF-12, RF-10
  - **Depende de:** T-32, T-33
  - **Hecho cuando:** transferencia misma moneda es atómica; rechaza origen=destino y cross-moneda; vinculación opcional crea egreso+ingreso.

- [ ] **T-36** Tests `savingsService` (saldo, vínculo, cascada, transferencia, tenancy)
  - **RF:** RF-9, RF-10, RF-12, RF-14, RNF-6
  - **Depende de:** T-35
  - **Hecho cuando:** `pnpm test` cubre casos límite de spec §Ahorros; usuario B no accede wallet de A.

---

## Entrega 2 — Bloque H: UI ahorros y dashboard

- [ ] **T-37** Tipos TS: `Wallet`, `WalletTransaction`, `WalletPreset`, preferencia dashboard
  - **RF:** RF-9, RF-11, RF-13, RNF-6 (principio 6)
  - **Depende de:** T-28
  - **Hecho cuando:** archivos en `front/src/types/` exportados desde barrel; compilan.

- [ ] **T-38** Página `Savings.tsx` — listado y detalle de wallets
  - **RF:** RF-9, RF-11, HU-6, HU-7
  - **Depende de:** T-31, T-37
  - **Hecho cuando:** usuario crea wallet (sugerida o custom), ve saldos por moneda e historial.

- [ ] **T-39** Formularios depósito/retiro con opción vincular flujo mensual
  - **RF:** RF-10, HU-8
  - **Depende de:** T-33, T-38
  - **Hecho cuando:** UI ofrece checkbox vincular; exige categoría si acepta; botón deshabilitado tras envío.

- [ ] **T-40** UI transferencia entre wallets (misma moneda + vinculación opcional)
  - **RF:** RF-12, HU-9
  - **Depende de:** T-35, T-38
  - **Hecho cuando:** flujo único confirma retiro+depósito; opción vincular genera egreso+ingreso.

- [ ] **T-41** Preferencia dashboard — toggle total ahorrado persistente
  - **RF:** RF-13, HU-10
  - **Depende de:** T-29, T-32
  - **Hecho cuando:** default oculto; activar muestra total ARS (o 0 sin wallets); desactivar oculta bloque; persiste entre sesiones.

- [ ] **T-42** Total convertido en detalle de wallet (usa RF-4)
  - **RF:** RF-9, RF-4
  - **Depende de:** T-32, T-13
  - **Hecho cuando:** vista wallet muestra total ARS cuando cotización disponible; aviso si falla.

---

## Entrega 2 — Bloque I: Documentación y cierre

- [ ] **T-43** Crear `savings.md` (dominio ahorros) en spec 002 o 001
  - **RF:** RF-9–RF-12
  - **Depende de:** T-35
  - **Hecho cuando:** entidad, operaciones, vínculos y transferencias documentados con estados `IMPLEMENTADO`.

- [ ] **T-44** Actualizar `back/API_DOCUMENTATION.md` — endpoints savings y preferencia
  - **RF:** RF-9–RF-13 (principio 2)
  - **Depende de:** T-35, T-41
  - **Hecho cuando:** rutas wallets/transfers/preferences documentadas; referencia a `savings.md`.

- [ ] **T-45** Verificar criterios de finalización Entrega 2 y cerrar issue #3
  - **RF:** RF-9–RF-14
  - **Depende de:** T-27–T-44
  - **Hecho cuando:** checklist §Entrega 2 cumplido; `pnpm test` verde; issue #3 cerrada.

- [ ] **T-46** Verificar criterios de finalización Fase 1 completa
  - **RF:** RF-1–RF-14, RNF-1–RNF-9
  - **Depende de:** T-26, T-45
  - **Hecho cuando:** ambas entregas completas; sin regresiones en tests Fase 0; spec 002 lista para archivo/post-mortem.

---

## Resumen de dependencias

```
T-00 (Fase 0)
  │
  ├─► Entrega 1
  │     T-01→T-02→T-03→T-04
  │     T-05 (paralelo tras T-00)
  │     T-06→T-07 ─┐
  │     T-08→T-09→T-10
  │     T-11→T-12→T-13→T-14
  │     T-15..T-18 (tras T-13)
  │     T-19→T-20 (paralelo a C tras T-02)
  │     T-21..T-25 → T-26
  │
  └─► Entrega 2 (tras T-26)
        T-27→T-28→T-29
        T-30 (tras T-27)
        T-31→T-32→T-33→T-34→T-35→T-36
        T-37 (tras T-28) → T-38→T-39→T-40
        T-41 (tras T-29, T-32)
        T-42 (tras T-32, T-13)
        T-43→T-44 → T-45 → T-46
```

**Paralelizable:** T-05 con Bloque A; T-11 con Bloque B (tras T-00); T-19 con Bloque C (tras T-02); T-37 con Bloque G (tras T-28).

---

## Cobertura RF — Fase 1

| RF | Tareas |
|----|--------|
| RF-1 | T-02, T-03, T-06–T-10, T-23, T-24 |
| RF-2 | T-05, T-32 |
| RF-3 | T-10, T-34 |
| RF-4 | T-11–T-18, T-21, T-42 |
| RF-5 | T-13, T-15, T-21 |
| RF-6 | T-15–T-18, T-21, T-23 |
| RF-6b | T-19, T-20, T-22 |
| RF-7 | T-17, T-21 |
| RF-8 | T-01, T-03, T-04 |
| RF-9 | T-28, T-31, T-32, T-37, T-38, T-42 |
| RF-10 | T-28, T-33, T-34, T-39 |
| RF-11 | T-27, T-30, T-31, T-38 |
| RF-12 | T-35, T-40 |
| RF-13 | T-29, T-41 |
| RF-14 | T-06, T-31, T-36 |
| RNF-2 | T-01, T-02, T-27, T-28, T-29 |
| RNF-3 | T-13 |
| RNF-6 | T-07, T-14, T-20, T-36 |
| RNF-8 | T-12 |
| RNF-9 | T-11, T-25 |
