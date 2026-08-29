# Spec 001 — Diseño Fase 1 (Multi-moneda y Ahorros)

> **Estado:** `SUPERSEDED` en alcance Fase 1 — ver [spec 002](../002-finance-tracking-multimoney/spec.md)
> **Gobernanza:** [specs/README.md](../README.md)
> **Spec de fundación:** [spec.md](./spec.md) (`FASE 0 COMPLETA`)

## Contexto

Este documento consolida las decisiones de dominio para las funcionalidades de multi-moneda y ahorros/wallets. Fue derivado de la issue #7 y cerrado mediante revisión QA + Paso 3 de decisiones. No es entregable de Fase 0; es la base para el plan e implementación de Fase 1.

## Historias de usuario

- **HU-5:** Como usuario, quiero registrar movimientos en distintas monedas conservando el monto original, para reflejar fielmente cada transacción.
- **HU-6:** Como usuario, quiero ver totales y reportes convertidos a mi moneda base, para comparar períodos sin calcular manualmente.
- **HU-7:** Como usuario, quiero gestionar ahorros en wallets con saldo inicial y movimientos de depósito/retiro, para saber cuánto tengo guardado y en dónde.
- **HU-8:** Como usuario, quiero elegir si un movimiento de ahorro impacta mi flujo mensual de ingresos/egresos, para mantener flexibilidad según cómo registro mis finanzas.
- **HU-9:** Como usuario, quiero elegir wallets sugeridas o crear las mías, para adaptar el sistema a mis hábitos reales de ahorro.

## Requisitos funcionales

### Multi-moneda

**RF-6 — Almacenamiento en moneda original** `PREVISTO`
- **Criterio EARS:** Cuando un usuario registre un movimiento, el sistema debe persistir el monto en la moneda original de la transacción junto con su código de moneda, referenciando el catálogo compartido de monedas.
- **Criterio EARS:** Cuando un usuario registre un movimiento, el sistema debe aceptar únicamente monedas del catálogo compartido soportado: ARS, USD y EUR; el diseño del catálogo debe permitir agregar monedas adicionales en el futuro sin alterar datos existentes.
- **Criterio EARS:** Cuando se consulte un movimiento individual, el sistema debe mostrar el monto en su moneda original, sin alterar el valor registrado.
- **Criterio EARS:** Cuando se migren movimientos históricos sin atributo de moneda, el sistema debe asignarles ARS de forma implícita.
- **Criterio EARS:** Cuando un usuario intente registrar un movimiento (ingreso, egreso, depósito o retiro) con monto igual a cero o negativo, el sistema debe rechazarlo y mostrar un mensaje de validación en español.

**RF-7 — Conversión en consulta vía API externa** `PREVISTO`
- **Criterio EARS:** Cuando el usuario consulte totales, reportes o dashboard que agreguen movimientos en distintas monedas, el sistema debe convertir cada monto a la moneda base de visualización usando la cotización blue de DolarAPI al momento de la consulta.
- **Criterio EARS:** Cuando se convierta cada movimiento a ARS, el sistema debe redondear el resultado a 2 decimales antes de sumarlo al total agregado.
- **Criterio EARS:** Cuando DolarAPI no esté disponible, el sistema debe intentar obtener la cotización blue desde Bluelytics antes de declarar fallo.
- **Criterio EARS:** Cuando ambas APIs (DolarAPI y Bluelytics) no estén disponibles, el sistema debe informar al usuario que no se pudieron calcular los totales convertidos, mostrar cada movimiento en su moneda original y no mostrar ningún total agregado convertido.
- **Criterio EARS:** Cuando existan movimientos en monedas fuera del catálogo soportado (ARS, USD, EUR), el sistema debe sumar en el total convertido solo las monedas del catálogo y mostrar aparte una línea "sin convertir" con el monto en moneda original de las restantes.
- **Criterio EARS:** Cuando una moneda del catálogo soportado no tenga cotización disponible en la respuesta de la API (aunque la API responda parcialmente), el sistema debe aplicar el mismo comportamiento que ante fallo total: aviso al usuario, montos en moneda original y sin total agregado convertido.

**RF-8 — Moneda base de visualización** `PREVISTO`
- **Criterio EARS:** Cuando el usuario consulte valores agregados, el sistema debe expresarlos en ARS (pesos argentinos) como moneda base por defecto.
- **Criterio EARS:** Mientras la funcionalidad de configuración de moneda base no esté implementada, el sistema debe usar ARS sin ofrecer alternativa al usuario.

### Ahorros

**RF-9 — Modelo híbrido de wallet multi-moneda** `PREVISTO`
- **Criterio EARS:** Cuando un usuario cree una wallet de ahorro, el sistema debe crear una instancia privada asociada a su cuenta, permitiendo definir un saldo inicial por moneda del catálogo compartido (ARS, USD, EUR).
- **Criterio EARS:** Cuando un usuario registre un depósito o retiro en una wallet, el sistema debe actualizar el saldo de la moneda correspondiente como: saldo inicial de esa moneda + depósitos − retiros.
- **Criterio EARS:** Cuando un usuario intente retirar un monto mayor al saldo disponible en una moneda concreta, el sistema debe rechazar el retiro y mostrar un mensaje de saldo insuficiente en esa moneda.
- **Criterio EARS:** Cuando un usuario consulte una wallet, el sistema debe mostrar el saldo desglosado por moneda, el historial de movimientos de esa wallet y un total convertido a ARS cuando las cotizaciones estén disponibles.
- **Criterio EARS:** Cuando un usuario intente eliminar una wallet con saldo distinto de cero en cualquier moneda, el sistema debe rechazar la eliminación e informar que debe vaciar la wallet primero.

**RF-10 — Vinculación opcional con flujo mensual** `PREVISTO`
- **Criterio EARS:** Cuando un usuario registre un depósito en una wallet, el sistema debe ofrecer la opción de registrar también un egreso equivalente en el flujo mensual de ingresos/egresos.
- **Criterio EARS:** Cuando un usuario registre un retiro de una wallet, el sistema debe ofrecer la opción de registrar también un ingreso equivalente en el flujo mensual.
- **Criterio EARS:** Si el usuario acepta la vinculación, el sistema debe exigir la selección de una categoría para el movimiento mensual antes de confirmar.
- **Criterio EARS:** Si el usuario acepta la vinculación, el monto del movimiento mensual debe ser idéntico al del movimiento de ahorro y no debe ser editable.
- **Criterio EARS:** Si el usuario declina la vinculación, el sistema debe registrar solo el movimiento de ahorro sin afectar ingresos ni egresos mensuales.
- **Criterio EARS:** Cuando el usuario edite o elimine un movimiento de ahorro vinculado a un movimiento mensual (o viceversa), el sistema debe aplicar la misma operación en cascada al movimiento vinculado.
- **Criterio EARS:** Cuando el usuario confirme un depósito o retiro vinculado, el sistema debe deshabilitar el botón de confirmación tras el primer envío para evitar registros duplicados.

**RF-11 — Catálogo híbrido de wallets** `PREVISTO`
- **Criterio EARS:** Cuando un usuario cree una wallet, el sistema debe ofrecer sugerencias desde el catálogo compartido de wallets predefinidas (Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá) y la opción de ingresar un nombre personalizado como instancia privada.
- **Criterio EARS:** Cuando el usuario intente crear una wallet con un nombre que ya existe en su cuenta, el sistema debe rechazarla y mostrar un mensaje de validación en español.
- **Criterio EARS:** Cuando el usuario elija una sugerencia del catálogo compartido, el sistema debe permitir renombrarla o usar el nombre sugerido tal cual en su instancia privada.
- **Criterio EARS:** Cuando el usuario intente renombrar una wallet a un nombre que ya existe en su cuenta, el sistema debe rechazar el cambio y mostrar un mensaje de validación en español.

## Requisitos no funcionales

**RNF-P1 — Resiliencia de cotizaciones:** La dependencia de API externa para tipos de cambio no debe bloquear el registro ni la consulta individual de movimientos; solo afecta la agregación convertida.

**RNF-P2 — Persistencia por migraciones:** Todo cambio de esquema en Fase 1 (campo moneda en movimientos, entidades de wallet) debe realizarse exclusivamente mediante migraciones Sequelize versionadas y reversibles; nunca modificar esquema a mano en producción (constitución, principio 5).

**RNF-P3 — Precisión de conversión:** Cada movimiento se convierte y redondea a 2 decimales antes de agregarse al total; no se redondea solo al final.

## Casos límite

### Conversión de totales — tabla de verdad

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| Ambas APIs caídas (DolarAPI y Bluelytics) | Aviso al usuario; movimientos en moneda original; sin total agregado convertido |
| Moneda fuera del catálogo soportado (≠ ARS, USD, EUR) | Total parcial convertido para monedas del catálogo; línea "sin convertir" para el resto |
| Moneda del catálogo sin cotización en la respuesta de la API (ej. EUR falla, USD OK) | Igual que fallo total: aviso; movimientos en moneda original; sin total agregado convertido |
| Período con movimientos solo en ARS | Total en ARS sin invocar conversión de otras monedas |
| Todas las cotizaciones disponibles | Total convertido a ARS usando cotización blue |

### Otros casos límite

| Caso | Comportamiento esperado |
|------|------------------------|
| Movimientos históricos sin atributo de moneda al migrar | Asignar ARS de forma implícita |
| Retiro mayor al saldo en una moneda concreta | Rechazar; informar saldo insuficiente en esa moneda |
| Wallet con saldo inicial cero y sin movimientos | Saldo = 0 por moneda; historial vacío |
| Depósito en wallet con vinculación a egreso sin categoría seleccionada | Rechazar confirmación; exigir categoría obligatoria |
| Vinculación aceptada con intento de modificar el monto mensual | Monto bloqueado; idéntico al movimiento de ahorro |
| Usuario crea wallet con nombre duplicado en su cuenta | Rechazar; informar que el nombre ya existe para su cuenta |
| Usuario A crea wallet "Lemon"; Usuario B crea wallet "Lemon" | Permitir; son instancias independientes en cuentas distintas |
| Movimiento con monto cero o negativo | Rechazar en ingresos, egresos, depósitos y retiros |
| Editar o eliminar movimiento vinculado (ahorro ↔ flujo mensual) | Cascada obligatoria: la misma operación se aplica al movimiento vinculado |
| Eliminar wallet con saldo ≠ 0 en cualquier moneda | Rechazar; informar que debe vaciar la wallet primero |
| Renombrar wallet a nombre ya existente en la cuenta | Rechazar; misma regla que al crear |
| Doble clic en confirmar depósito/retiro vinculado | Deshabilitar botón tras primer envío; no crear duplicados |

## Fuera de alcance (Fase 1)

- Configuración de moneda base por usuario (fase posterior; ARS fijo en Fase 1).
- Integración MCP con LLMs (Fase 2, issue #2).

## Decisiones resueltas (registro)

| Tema | Decisión |
|------|----------|
| Modelo de tenancy | Multi-tenant; aislamiento estricto de datos por usuario |
| Catálogo de monedas | Compartido: ARS, USD, EUR (cerrado); extensible vía mantenedor |
| Catálogo de wallets sugeridas | Compartido; instancias de wallet privadas por usuario |
| Nombres de wallet | Únicos por usuario (distintos usuarios pueden usar el mismo nombre) |
| Almacenamiento multi-moneda | Monto en moneda original con código de moneda |
| Moneda histórica sin atributo | ARS implícito en migración |
| Proveedor de cotizaciones | DolarAPI primario → Bluelytics como fallback |
| Tipo de cotización | Blue (cotización informal) |
| Fallo total de APIs | Aviso al usuario; montos en moneda original; sin total agregado convertido |
| Moneda fuera del catálogo | Total parcial convertido + línea "sin convertir" |
| Moneda del catálogo sin cotización en API | Igual que fallo total: sin total agregado convertido |
| Moneda base de visualización | ARS por defecto; configurable en fase posterior |
| Modelo de ahorros | Saldo inicial por moneda + movimientos de depósito/retiro |
| Moneda de wallets | Multi-moneda: depósitos/retiros en ARS, USD o EUR; saldo desglosado por moneda |
| Retiro mayor al saldo | Rechazar por moneda individual |
| Relación ahorro ↔ flujo mensual | Vinculación opcional al registrar depósito/retiro |
| Monto al vincular | Idéntico al movimiento de ahorro y bloqueado (no editable) |
| Categoría al vincular con flujo mensual | Obligatoria si el usuario acepta la vinculación |
| Wallets predefinidas (catálogo compartido) | Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá |
| Monto cero o negativo | Rechazado en ingresos, egresos, depósitos y retiros |
| Edición/eliminación vinculada | Cascada obligatoria al movimiento pareado |
| Eliminar wallet con saldo | Rechazar si saldo ≠ 0 en cualquier moneda |
| Renombrar wallet | Nombres únicos por usuario (igual que al crear) |
| Doble envío en confirmación | Deshabilitar botón; prevenir duplicados |
| Redondeo en conversiones | Convertir cada movimiento, redondear a 2 decimales, luego sumar |
