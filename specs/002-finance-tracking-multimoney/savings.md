# Ahorros — Spec de dominio

> **Estado:** `ACTIVA`
> **Spec padre:** [spec.md](./spec.md)
> **Plan Fase 1:** [plan.md](./plan.md)
> **Documentación de API:** [back/API_DOCUMENTATION.md](../../back/API_DOCUMENTATION.md) (referencia operativa; esta spec es fuente de verdad del dominio)

## Contexto

Una **wallet de ahorro** representa un contenedor privado del usuario (Takenos, Ripio, efectivo, etc.) donde guarda dinero **aparte** del flujo mensual de ingresos/egresos. Cada wallet puede tener saldo en ARS, USD y/o EUR.

**Por qué importa:** el flujo mensual no refleja dinero apartado en cuentas externas. Los ahorros permiten saber cuánto hay guardado, en qué moneda y dónde, con opción de reflejar depósitos/retiros en el balance mensual.

## Ámbito y tenancy `IMPLEMENTADO`

| Aspecto | Regla |
|---------|-------|
| Propietario | Cada wallet y transacción pertenece a un único usuario (`idUser`) |
| Aislamiento | Un usuario solo puede consultar y modificar sus propias wallets |
| Autenticación | `idUser` se obtiene del JWT (`req.user.idUser`) |
| Nombres | Únicos **por usuario**; distintos usuarios pueden repetir el mismo nombre |

## Catálogo compartido — WalletPreset `IMPLEMENTADO`

Presets sugeridos (seed): Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | integer | Identificador |
| `name` | string | Nombre sugerido |
| `status` | boolean | Activo en catálogo |

El usuario puede elegir un preset al crear o usar nombre personalizado (`idWalletPreset` opcional).

## Entidad UserWallet `IMPLEMENTADO`

### Atributos

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `id` | integer | auto | Identificador |
| `idUser` | integer | sí | Propietario |
| `name` | string | sí | Nombre visible (único por usuario) |
| `idWalletPreset` | integer | no | Preset de origen, si aplica |

### Saldo derivado (DT-4) `IMPLEMENTADO`

Por cada `currencyCode` del catálogo (ARS, USD, EUR):

```
saldo = saldo_inicial + depósitos − retiros
```

- **Saldo inicial:** filas en `WalletInitialBalances` al crear la wallet.
- **Movimientos:** filas en `WalletTransactions` (`deposit` suma, `withdrawal` resta).
- El saldo **no se persiste** como columna; se calcula en `savingsService`.

### Total convertido a ARS `IMPLEMENTADO`

Al consultar wallet(s), si hay cotización disponible (misma cache 15 min que RF-4):

- `totalConvertedArs`: suma de saldos convertidos a ARS.
- `conversionAvailable: true`.

Si las APIs de cotización fallan:

- `totalConvertedArs: null`
- `conversionAvailable: false` (vista muestra aviso en español).

## Entidad WalletTransaction `IMPLEMENTADO`

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `id` | integer | auto | Identificador |
| `idUser` | integer | sí | Propietario |
| `idUserWallet` | integer | sí | Wallet afectada |
| `type` | enum | sí | `deposit` \| `withdrawal` |
| `amount` | float | sí | Monto > 0 |
| `currencyCode` | string(3) | sí | ARS, USD o EUR |
| `date` | datetime | sí | Fecha del movimiento |
| `linkedMovementId` | integer | no | Movimiento mensual vinculado (RF-10) |
| `transferGroupId` | uuid | no | Agrupa retiro+depósito en transferencias (RF-12) |
| `notes` | string | no | Notas opcionales |

### Reglas de validación `IMPLEMENTADO`

| Regla | Mensaje (es) |
|-------|----------------|
| Monto > 0 | "El monto debe ser mayor a cero." |
| Nombre wallet no vacío | "El nombre de la wallet no puede estar vacío." |
| Nombre duplicado en cuenta | "Ya existe una wallet con ese nombre en tu cuenta." |
| Retiro > saldo en moneda | "Saldo insuficiente en {moneda}. Disponible: {saldo}." |
| Eliminar wallet con saldo ≠ 0 | "No se puede eliminar una wallet con saldo. Vaciala antes de eliminarla." |
| Tipo inválido | "El tipo de movimiento de ahorro no es válido." |

## Vinculación con flujo mensual (RF-10) `IMPLEMENTADO`

Al registrar depósito o retiro, el usuario puede activar `linkMonthlyFlow: true`.

| Movimiento ahorro | Movimiento mensual generado |
|-------------------|----------------------------|
| `deposit` | **Egreso** (sale dinero del flujo hacia la wallet) |
| `withdrawal` | **Ingreso** (entra dinero del ahorro al flujo) |

**Si vincula:**

- `idCategory` y `idWayToPay` son **obligatorios**.
- Monto y moneda del movimiento mensual son **idénticos** al de ahorro al confirmar.
- `linkedMovementId` enlaza ambos registros.

**Cascada (edición / eliminación):**

- Editar monto/moneda de transacción vinculada con `syncLinkedMovement: true` propaga al movimiento mensual pareado.
- Eliminar transacción de ahorro vinculada elimina en cascada el movimiento mensual (y viceversa vía `linkedMovementSync`).

**Si no vincula:** solo se registra el movimiento de ahorro; el flujo mensual no cambia.

## Transferencias entre wallets (RF-12) `IMPLEMENTADO`

- **Atómica:** retiro en origen + depósito en destino en una transacción DB.
- **Misma moneda:** `currencyCode` debe coincidir; no hay conversión cross-moneda.
- **Misma wallet:** rechazada — "No se puede transferir a la misma wallet."
- **Saldo insuficiente:** rechazada con mensaje por moneda.
- **Vinculación opcional:** `linkMonthlyFlow: true` genera **egreso** (retiro) + **ingreso** (depósito) mensuales con categorías distintas (`idCategoryExpense`, `idCategoryIncome`).

Ambas transacciones comparten `transferGroupId`.

## Preferencia de dashboard (RF-13) `IMPLEMENTADO`

Columna `Users.showSavingsTotalOnDashboard` (boolean, default `false`).

- `GET /v1/users/preferences/dashboard` — lee preferencia.
- `PATCH /v1/users/preferences/dashboard` — persiste `{ showSavingsTotalOnDashboard: boolean }`.
- Si está activa, el dashboard muestra suma de `totalConvertedArs` de todas las wallets (o aviso si cotización no disponible).

## Operaciones API `IMPLEMENTADO`

Base: `/v1/savings`

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/wallets` | Lista wallets del usuario con saldos y total ARS |
| `POST` | `/wallets` | Crea wallet (nombre, preset opcional, saldos iniciales opcionales) |
| `GET` | `/wallets/:id` | Detalle + historial de transacciones |
| `PATCH` | `/wallets/:id` | Renombra wallet |
| `DELETE` | `/wallets/:id` | Elimina wallet vacía |
| `POST` | `/wallets/:id/transactions` | Depósito o retiro |
| `PATCH` | `/transactions/:transactionId` | Edita transacción (opción `syncLinkedMovement`) |
| `DELETE` | `/transactions/:transactionId` | Elimina transacción (cascada si vinculada) |
| `POST` | `/transfers` | Transferencia atómica entre wallets |
| `GET` | `/total` | Total ahorrado convertido a ARS |

### Presets

- `GET /v1/wallet-presets` — catálogo de sugerencias (auth requerida).

## UI `IMPLEMENTADO`

| Pantalla | Ruta | Comportamiento |
|----------|------|----------------|
| Ahorros | `/savings` | Listado, detalle, crear wallet, depósito/retiro, transferencia |
| Dashboard | `/dashboard` | Toggle opcional "Mostrar total ahorrado" persistente |

- Botón de envío deshabilitado tras primer click (evita duplicados — RF-10).
- Mensajes de usuario en español.

## Tests `IMPLEMENTADO`

| Archivo | Cubre |
|---------|-------|
| `back/__tests__/walletBalances.test.js` | Cálculo de saldo por moneda |
| `back/__tests__/savings.test.js` | CRUD, nombre duplicado, delete con saldo |
| `back/__tests__/savings.transfer.test.js` | Transferencia atómica, misma wallet, saldo |
| `back/__tests__/linkedMovementSync.test.js` | Cascada eliminación vinculada |
| `back/__tests__/tenancy.savings.test.js` | Aislamiento cross-tenant |
| `back/__tests__/userPreferences.test.js` | Preferencia dashboard default y PATCH |

## RF cubiertos

| RF | Descripción |
|----|-------------|
| RF-9 | Wallets multi-moneda con saldo derivado |
| RF-10 | Vinculación opcional con flujo mensual + cascada |
| RF-11 | Presets + nombres únicos por usuario |
| RF-12 | Transferencias atómicas + vínculo dual opcional |
| RF-13 | Total ahorrado opcional en dashboard |
| RF-14 | Tenancy en wallets y transacciones |
