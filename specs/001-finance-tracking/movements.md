# Movimientos — Spec de dominio

> **Estado:** `ACTIVA`
> **Spec padre:** [spec.md](./spec.md)
> **Diseño multi-moneda (Fase 1):** [phase-1-design.md](./phase-1-design.md)
> **Documentación de API:** [back/API_DOCUMENTATION.md](../../back/API_DOCUMENTATION.md) (referencia operativa; esta spec es fuente de verdad del dominio)

## Contexto

Un **movimiento** representa un registro financiero de ingreso o egreso de un usuario. Es la entidad central del sistema: alimenta listados, balance mensual, histórico anual, estadísticas y gráficas por categoría.

**Por qué importa:** todo cálculo de flujo de caja (balance, ahorro mensual, comparación con mes anterior) deriva de movimientos. Cualquier cambio en su contrato impacta dashboard, reportes y presupuestos.

## Ámbito y tenancy `IMPLEMENTADO`

| Aspecto | Regla |
|---------|-------|
| Propietario | Cada movimiento pertenece a un único usuario (`idUser`) |
| Aislamiento | Un usuario solo puede consultar y modificar sus propios movimientos |
| Autenticación | `idUser` se obtiene del JWT (`req.user.idUser`); el query `?user=` ya no determina el filtro |
| Moneda (vigente) | `currencyCode` en catálogo compartido ARS/USD/EUR — ver [Moneda multi-moneda](#moneda-multi-moneda-implementado) |

## Tipos de movimiento

| idMovementType | Nombre | Uso |
|----------------|--------|-----|
| 1 | Ingreso | Entrada de dinero |
| 2 | Egreso | Salida de dinero |

## Entidad Movement `IMPLEMENTADO`

### Atributos

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `id` | integer | auto | Identificador único |
| `date` | datetime | sí | Fecha del movimiento |
| `detail` | string | sí | Descripción (3–120 caracteres) |
| `amount` | float | sí | Monto (validación actual por longitud de string ≥ 3) |
| `idUser` | integer | sí | Usuario propietario |
| `idMovementType` | integer | sí | 1 = Ingreso, 2 = Egreso |
| `idWayToPay` | integer | sí | Método de pago (catálogo WayToPay) |
| `idCategory` | integer | no | Categoría asociada |
| `status` | boolean | no | Estado del movimiento |
| `reference` | string | no | Referencia externa (3–120 caracteres si se envía) |
| `notes` | string | no | Notas adicionales (3–120 caracteres si se envía) |
| `currencyCode` | string(3) | sí | Código de moneda del catálogo compartido (ARS, USD, EUR); default ARS |

### Relaciones

- **User** — propietario del movimiento
- **MovementType** — ingreso o egreso
- **WayToPay** — método de pago
- **Category** — categoría opcional

### Reglas de validación al crear `IMPLEMENTADO`

| Campo | Regla | Mensaje de error (es) |
|-------|-------|----------------------|
| `amount` | Requerido; numérico; mayor a cero | "El monto no puede estar vacío." / "El monto debe ser un número." / "El monto debe ser mayor a cero." |
| `detail` | Requerido; 3–120 caracteres | "El detalle no puede estar vacío." / longitud |
| `date` | Requerido | "Fecha no puede estar vacío." |
| `idWayToPay` | Requerido | "Metodo de pago no puede estar vacío." |
| `reference` | Opcional; si se envía, 3–120 caracteres | "La referencia debe tener entre 3 y 120 caracteres" |
| `notes` | Opcional; si se envía, 3–120 caracteres | "Las notas deben tener entre 3 y 120 caracteres" |

> **Nota:** la validación de monto cero o negativo está `IMPLEMENTADO` (spec 002 RF-2).

## Moneda multi-moneda `IMPLEMENTADO`

| Aspecto | Regla |
|---------|-------|
| Campo | `currencyCode` — FK al catálogo compartido (ARS, USD, EUR) |
| Almacenamiento | Monto en moneda original; no se normaliza al registrar |
| Migración histórica | Movimientos sin moneda → ARS implícito |
| Default al crear | ARS preseleccionado |
| Validación | Solo códigos del catálogo; rechazo con mensaje en español |
| Consulta individual / listados | Monto en moneda original |
| Agregados flujo mensual | Conversión a ARS con cotización blue cacheada 15 min |
| Histórico anual | Totales por moneda por mes (RF-6b); sin total ARS unificado |

## Contrato previsto — moneda (Fase 1) `IMPLEMENTADO`

## Operaciones `IMPLEMENTADO`

Base: `/v1/movements`

### Crear movimiento

- **Método:** `POST /`
- **Cuerpo:** `date`, `detail`, `amount`, `idUser`, `idMovementType`, `idWayToPay`, `idCategory` (opcional), `status` (opcional), `reference` (opcional), `notes` (opcional)
- **Éxito:** `200` — `{ message: "Movement created" }`
- **Error:** `500` — `{ error: "Movement creation error" }`

### Listar movimientos

- **Método:** `GET /`
- **Auth:** sí (`viewMovements`)
- **Query:** `page`, `size`, `search` (fecha o detalle), `type` (idMovementType)
- **Tenancy:** filtra por `idUser` del token JWT; ignora `?user=` si se envía
- **Comportamiento:** paginado; orden por fecha descendente; por defecto filtra `idMovementType = 1` si no se envía `type`
- **Éxito:** `201` con datos paginados, o `200` — `{ message: "there are no movements", dataRow: [] }`
- **Incluye:** User (id, username), MovementType, WayToPay, Category

### Obtener un movimiento

- **Método:** `GET /:id`
- **Auth:** sí (`viewMovements`)
- **Tenancy:** retorna `403` si el movimiento pertenece a otro usuario; `404` si no existe
- **Éxito:** `200` — movimiento con relaciones

### Actualizar movimiento

- **Método:** `PUT /:id`
- **Cuerpo:** campos a actualizar
- **Éxito:** `200` — `{ message: "Movement updated" }`
- **No encontrado:** `404` — `{ error: "Movement not found" }`

### Eliminar movimiento(s)

- **Método:** `DELETE /:id`
- **Comportamiento:** acepta IDs separados por coma para eliminación múltiple
- **Éxito:** `200` — `{ message: "Movement/s deleted", count }`
- **No encontrado:** `404`

### Consultas agregadas

| Endpoint | Auth | Descripción |
|----------|------|-------------|
| `GET /balance` | sí | Balance del mes actual: ingresos − egresos + % cambio vs mes anterior |
| `GET /monthly-stats` | sí | Top categoría, día con más gasto, % ahorro, ranking top 5 categorías |
| `GET /movements-total-and-quantity` | sí | Total y cantidad del mes actual + % cambio vs mes anterior |
| `GET /history-movements` | sí | Histórico mensual del año (ingresos y egresos por mes); filtra por `idUser` del token |
| `GET /last-income` | sí | Últimos 5 ingresos del usuario |
| `GET /last-expense` | sí | Últimos 5 egresos del usuario |
| `GET /expenses-by-category` | sí | Gastos agrupados por categoría (query: `month`, `year`) |

### Cálculos derivados `IMPLEMENTADO`

| Métrica | Fórmula / comportamiento |
|---------|--------------------------|
| Balance mensual | `SUM(ingresos) − SUM(egresos)` del mes calendario actual |
| % ahorro mensual | `((ingresos − egresos) / ingresos) × 100`; si ingresos = 0 → 0% |
| % cambio vs mes anterior | `((actual − anterior) / anterior) × 100`; si anterior = 0 y actual ≠ 0 → 100% |
| Histórico anual | Por cada mes del año: total ingresos y egresos del usuario |

Todos los cálculos operan sobre montos en la moneda implícita vigente (ARS).

## Contrato previsto — moneda (Fase 1) `PREVISTO`

Definido en [phase-1-design.md](./phase-1-design.md) (RF-6 a RF-8). Resumen:

| Aspecto | Contrato previsto |
|---------|-------------------|
| Nuevo campo | `currencyCode` — referencia al catálogo compartido (ARS, USD, EUR) |
| Almacenamiento | Monto en moneda original; no se normaliza al registrar |
| Migración histórica | Movimientos sin moneda → ARS implícito |
| Validación de monto | Rechazar monto ≤ 0 (cero y negativos) |
| Totales convertidos | Conversión a ARS al consultar, usando cotización blue (DolarAPI → Bluelytics) |
| Consulta individual | Siempre muestra monto en moneda original |

Al implementar Fase 1, actualizar el estado de esta sección y de los atributos afectados de `PREVISTO` a `IMPLEMENTADO` sin reescribir este documento.

## Casos límite

| Caso | Comportamiento vigente (`IMPLEMENTADO`) | Previsto Fase 1 (`PREVISTO`) |
|------|----------------------------------------|------------------------------|
| Monto cero o negativo | Rechazar con mensaje en español | `IMPLEMENTADO` |
| Totales con múltiples monedas | Conversión ARS en agregados; histórico por moneda | `IMPLEMENTADO` |

## Fuera de alcance de este documento

- Presupuestos (dominio Budget — spec futura)
- Wallets de ahorro (dominio Savings — [phase-1-design.md](./phase-1-design.md))
- Categorías y métodos de pago (dominios relacionados; specs futuras)

## Criterios de verificación

- [ ] Atributos y operaciones coinciden con el código vigente marcado `IMPLEMENTADO`
- [ ] `back/API_DOCUMENTATION.md` referencia este documento como fuente de verdad
- [x] Sección de moneda marcada `IMPLEMENTADO` (Entrega 1 spec 002)
- [ ] Tests de referencia cubren al menos un cálculo derivado (ej. `savingsPercentage`)
