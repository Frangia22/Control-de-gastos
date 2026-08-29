# Spec 002 — Finance Tracking: Fase 1 (Multi-moneda y Ahorros)

> **Estado:** `ACTIVA` — spec activa para toda implementación de Fase 1
> **Gobernanza:** [specs/README.md](../README.md)
> **Fundación (referencia):** [spec 001](../001-finance-tracking/spec.md) (`FASE 0 COMPLETA` — no destino de nuevos RF de producto)
> **Diseño previo:** [phase-1-design.md](../001-finance-tracking/phase-1-design.md) (`SUPERSEDED` en alcance Fase 1 — ver [Divergencias resueltas](#divergencias-resueltas-respecto-a-phase-1-designmd))
> **Issues:** [#1](https://github.com/Frangia22/Control-de-gastos/issues/1) multi-moneda · [#3](https://github.com/Frangia22/Control-de-gastos/issues/3) ahorros

## Contexto y objetivo

El sistema ya permite registrar ingresos y egresos en pesos argentinos (ARS implícito), consultar balance mensual, histórico anual, estadísticas y presupuestos. La Fase 0 estableció gobernanza de specs, contratos tipados, tests de referencia y aislamiento multi-tenant por usuario.

**Objetivo de esta spec:** implementar soporte multi-moneda en movimientos y reportes, y una sección de ahorros con wallets multi-moneda, de forma que el usuario refleje transacciones reales, compare períodos en una moneda base común y controle dónde tiene guardado su dinero.

**Por qué ahora:** sin multi-moneda, los montos en USD o EUR distorsionan totales y presupuestos; sin ahorros, el flujo mensual no representa el dinero apartado en wallets externas. Las decisiones de dominio ya están cerradas en Fase 0; esta spec las convierte en entregables verificables.

**Modelo de entrega:** dos entregas dentro de la misma Fase 1, documentadas en un solo documento pero con criterios de finalización independientes:

| Entrega | Alcance | Issue |
|---------|---------|-------|
| **Entrega 1** | Multi-moneda en movimientos + conversión a ARS en flujo mensual vigente; histórico anual por moneda sin agregado ARS | #1 |
| **Entrega 2** | Wallets de ahorro, depósitos/retiros, vinculación opcional con flujo mensual, transferencias atómicas entre wallets | #3 |

La Entrega 2 depende de la Entrega 1 (comparte catálogo de monedas, conversión y validación de montos).

### Gobernanza de specs

| Documento | Rol en Fase 1 |
|-----------|---------------|
| **002 (este archivo)** | Fuente de verdad para implementar Entrega 1 y Entrega 2 |
| **001 `spec.md`** | Referencia de Fase 0 completada; no recibe nuevos RF de producto |
| **`phase-1-design.md`** | Referencia histórica; decisiones vigentes están en 002 o en [Divergencias resueltas](#divergencias-resueltas-respecto-a-phase-1-designmd) |
| **`001/movements.md`** | Dominio de movimientos; se actualiza al implementar moneda (`PREVISTO` → `IMPLEMENTADO`) |

## Usuarios

| Rol | Descripción |
|-----|-------------|
| **Usuario registrado** | Persona con cuenta propia. Registra movimientos en distintas monedas, consulta reportes convertidos a ARS, gestiona wallets de ahorro y decide si un movimiento de ahorro impacta su flujo mensual. Solo accede a sus datos. |
| **Mantenedor** | Extiende catálogos compartidos (monedas, wallets sugeridas) y despliega cambios de esquema. No administra datos financieros de usuarios finales. |

### Aislamiento y catálogos compartidos

Heredado de la spec 001 y vigente en Fase 1:

- Movimientos, wallets (instancias), presupuestos y categorías: **por usuario**.
- Catálogo de monedas (ARS, USD, EUR) y sugerencias de wallets: **compartidos** para toda la aplicación.
- Cotizaciones para conversión: **misma fuente y misma cache global** (TTL 15 min) para todos los usuarios al consultar totales agregados convertidos.

## Historias de usuario

### Entrega 1 — Multi-moneda

- **HU-1:** Como usuario, quiero registrar ingresos y egresos en ARS, USD o EUR conservando el monto original, para reflejar fielmente cada transacción.
- **HU-2:** Como usuario, quiero que al crear un movimiento ARS esté preseleccionado, para agilizar el caso más frecuente sin impedirme elegir otra moneda.
- **HU-3:** Como usuario, quiero ver dashboard, balance, estadísticas del mes, gastos por categoría y presupuestos con totales convertidos a ARS, para comparar mi flujo mensual sin calcular manualmente.
- **HU-3b:** Como usuario, quiero ver el histórico anual con totales **por moneda y por mes** (sin sumar USD/EUR a ARS), para entender la evolución sin distorsión por tipo de cambio.
- **HU-4:** Como usuario, quiero poder corregir la moneda de un movimiento ya creado, recibiendo una advertencia clara de que el monto no se convierte, para no perder flexibilidad ante errores de carga.
- **HU-5:** Como usuario, quiero definir presupuestos en ARS y ver el consumo real convirtiendo egresos de cualquier moneda, para saber si me pasé del tope sin importar en qué moneda gasté.

### Entrega 2 — Ahorros

- **HU-6:** Como usuario, quiero gestionar wallets de ahorro con saldo inicial y movimientos de depósito/retiro en ARS, USD o EUR, para saber cuánto tengo guardado y en dónde.
- **HU-7:** Como usuario, quiero elegir wallets sugeridas o crear las mías con nombre propio, para adaptar el sistema a mis hábitos reales de ahorro.
- **HU-8:** Como usuario, quiero decidir si un depósito o retiro impacta mi flujo mensual de ingresos/egresos, para mantener flexibilidad según cómo registro mis finanzas.
- **HU-9:** Como usuario, quiero transferir dinero entre dos wallets en una sola acción (retiro + depósito en la misma moneda) y, si lo deseo, vincular esa operación con mi flujo mensual, para no duplicar pasos ni desincronizar saldos.
- **HU-10:** Como usuario, quiero activar o desactivar la visualización del total ahorrado en el dashboard principal, para ver el resumen solo cuando me resulte útil.

## Requisitos funcionales

### Entrega 1 — Multi-moneda

**RF-1 — Moneda en movimientos** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando un usuario registre un ingreso o egreso, el sistema debe persistir el monto en la moneda original de la transacción junto con su código de moneda, referenciando el catálogo compartido de monedas.
- **Criterio EARS:** Cuando un usuario registre un movimiento, el sistema debe aceptar únicamente monedas del catálogo compartido soportado: ARS, USD y EUR.
- **Criterio EARS:** Cuando se consulte un movimiento individual, el sistema debe mostrar el monto en su moneda original, sin alterar el valor registrado.
- **Criterio EARS:** Cuando se abra el formulario de creación de un movimiento, el sistema debe preseleccionar ARS como moneda por defecto, permitiendo al usuario cambiarla antes de guardar.
- **Criterio EARS:** Cuando se migren movimientos históricos sin atributo de moneda, el sistema debe asignarles ARS de forma implícita.

**RF-2 — Validación de montos** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando un usuario intente registrar o editar un ingreso o egreso con monto igual a cero o negativo, el sistema debe rechazarlo y mostrar un mensaje de validación en español.

**RF-3 — Edición de moneda y montos (movimientos no vinculados)** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando un usuario edite un movimiento mensual **sin vínculo activo** con ahorros y modifique su moneda, el sistema debe mostrar una advertencia en español indicando que el monto numérico no se convertirá automáticamente a la nueva moneda.
- **Criterio EARS:** Cuando el usuario confirme explícitamente el cambio de moneda en un movimiento no vinculado, el sistema debe persistir la nueva moneda manteniendo el mismo valor numérico del monto.
- **Criterio EARS:** Si el usuario cancela tras la advertencia, el sistema debe conservar la moneda y el monto originales sin aplicar cambios.

**RF-4 — Conversión en consulta (flujo mensual vigente)** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando el usuario consulte totales o reportes del **flujo mensual vigente** que agreguen movimientos en distintas monedas (dashboard, balance del mes, estadísticas mensuales, gastos por categoría, presupuestos, totales/cantidad del mes, últimos ingresos/egresos si muestran sumas), el sistema debe convertir cada monto a ARS usando la cotización blue vigente según la política de cache de este requisito.
- **Criterio EARS:** Cuando el sistema convierta USD o EUR a ARS, debe usar el mismo mecanismo de cotización blue (DolarAPI con fallback Bluelytics) para ambas monedas, aplicando el campo de cotización correspondiente en la respuesta de la API.
- **Criterio EARS:** Cuando el sistema obtenga cotizaciones exitosas, debe almacenarlas en **cache global** (compartida por todos los usuarios) y reutilizarlas durante **15 minutos** antes de solicitar nuevas cotizaciones automáticamente.
- **Criterio EARS:** Cuando expire el período de cache de 15 minutos, el sistema debe refrescar las cotizaciones en la siguiente consulta agregada que requiera conversión.
- **Criterio EARS:** Cuando una misma pantalla solicite varios totales convertidos, todos deben usar la misma ventana de cotización obtenida en esa consulta.
- **Criterio EARS:** La conversión usa la **tasa al momento de la consulta** (con cache); no se aplican tasas históricas por fecha del movimiento.
- **Criterio EARS:** Cuando se convierta cada movimiento a ARS, el sistema debe redondear el resultado a 2 decimales antes de sumarlo al total agregado.
- **Criterio EARS:** Cuando DolarAPI no esté disponible, el sistema debe intentar obtener la cotización blue desde Bluelytics antes de declarar fallo.
- **Criterio EARS:** Cuando ambas APIs no estén disponibles, el sistema debe informar al usuario que no se pudieron calcular los totales convertidos, mostrar cada movimiento en su moneda original y no mostrar ningún total agregado convertido.
- **Criterio EARS:** Cuando una moneda del catálogo (ARS, USD o EUR) no tenga cotización disponible en la respuesta de la API, el sistema debe aplicar el mismo comportamiento que ante fallo total.

**RF-5 — Moneda base de visualización** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando el usuario consulte valores agregados, el sistema debe expresarlos en ARS (pesos argentinos) como moneda base.
- **Criterio EARS:** Mientras la funcionalidad de configuración de moneda base por usuario no esté implementada, el sistema debe usar ARS sin ofrecer alternativa al usuario.

**RF-6 — Vistas agregadas del flujo mensual** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando el usuario consulte el dashboard (excepto el bloque opcional de total ahorrado de RF-13), el sistema debe aplicar RF-4 a todos los totales y comparaciones que agreguen montos de movimientos del flujo mensual.
- **Criterio EARS:** Cuando el usuario consulte el balance mensual y su variación respecto al mes anterior, el sistema debe expresar ambos valores y el porcentaje de cambio sobre montos convertidos a ARS según RF-4.
- **Criterio EARS:** Cuando el usuario consulte estadísticas mensuales (tasa de balance del mes, categoría principal, día con más gasto, ranking de categorías), el sistema debe basar los cálculos en montos convertidos a ARS según RF-4.
- **Criterio EARS:** Cuando el usuario consulte gastos agrupados por categoría, totales/cantidad del mes o widgets de últimos ingresos/egresos que sumen montos, el sistema debe expresar cada total en ARS convertido según RF-4.
- **Criterio EARS:** Cuando el usuario consulte el estado de sus presupuestos, el sistema debe comparar el tope en ARS con el consumo real calculado convirtiendo egresos según RF-4.
- **Criterio EARS:** Cuando el usuario consulte listados paginados de movimientos, el sistema debe mostrar cada ítem en su moneda original sin subtotales convertidos por página.

**RF-6b — Histórico anual por moneda (sin agregado ARS)** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando el usuario consulte el histórico anual de ingresos y egresos, el sistema debe mostrar, para cada mes, totales **desglosados por moneda** (ARS, USD, EUR) sin sumar monedas distintas en un único total ARS.
- **Criterio EARS:** Cuando un mes no tenga movimientos en una moneda, el sistema debe mostrar 0 para esa moneda en ese mes.
- **Criterio EARS:** El histórico anual no debe invocar conversión ni cache de RF-4 para producir un total unificado en ARS.

**RF-7 — Presupuestos en ARS** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando un usuario defina o edite un presupuesto por categoría, el sistema debe almacenar y mostrar el monto del tope únicamente en ARS.
- **Criterio EARS:** Cuando el sistema calcule el consumo de un presupuesto, debe sumar los egresos de la categoría convertidos a ARS con la misma lógica de cotización que RF-4, independientemente de la moneda original de cada egreso.
- **Criterio EARS:** Cuando exista fallo total de conversión según RF-4, el sistema debe informar al usuario y no mostrar porcentaje de consumo del presupuesto basado en un total parcial o estimado.

**RF-8 — Catálogo compartido de monedas** `ENTREGABLE ENTREGA 1`
- **Criterio EARS:** Cuando el sistema necesite listar monedas disponibles para movimientos, debe obtenerlas de un catálogo compartido único con ARS, USD y EUR como mínimo.
- **Criterio EARS:** Cuando se agregue una moneda al catálogo compartido mediante mantenimiento del sistema, todos los usuarios deben poder seleccionarla sin duplicar definiciones por cuenta.

### Entrega 2 — Ahorros

**RF-9 — Modelo híbrido de wallet multi-moneda** `ENTREGABLE ENTREGA 2`
- **Criterio EARS:** Cuando un usuario cree una wallet de ahorro, el sistema debe crear una instancia privada asociada a su cuenta, permitiendo definir un saldo inicial por moneda del catálogo compartido (ARS, USD, EUR).
- **Criterio EARS:** Cuando un usuario registre un depósito o retiro en una wallet, el sistema debe actualizar el saldo de la moneda correspondiente como: saldo inicial de esa moneda + depósitos − retiros.
- **Criterio EARS:** Cuando un usuario intente retirar un monto mayor al saldo disponible en una moneda concreta, el sistema debe rechazar el retiro y mostrar un mensaje de saldo insuficiente en esa moneda.
- **Criterio EARS:** Cuando un usuario consulte una wallet, el sistema debe mostrar el saldo desglosado por moneda, el historial de movimientos de esa wallet y un total convertido a ARS cuando las cotizaciones estén disponibles según RF-4.
- **Criterio EARS:** Cuando un usuario intente eliminar una wallet con saldo distinto de cero en cualquier moneda, el sistema debe rechazar la eliminación e informar que debe vaciar la wallet primero.
- **Criterio EARS:** Cuando un usuario intente registrar un depósito o retiro con monto igual a cero o negativo, el sistema debe rechazarlo y mostrar un mensaje de validación en español.

**RF-10 — Vinculación opcional con flujo mensual** `ENTREGABLE ENTREGA 2`
- **Criterio EARS:** Cuando un usuario registre un depósito en una wallet, el sistema debe ofrecer la opción de registrar también un egreso equivalente en el flujo mensual de ingresos/egresos.
- **Criterio EARS:** Cuando un usuario registre un retiro de una wallet, el sistema debe ofrecer la opción de registrar también un ingreso equivalente en el flujo mensual.
- **Criterio EARS:** Si el usuario acepta la vinculación, el sistema debe exigir la selección de una categoría para el movimiento mensual antes de confirmar.
- **Criterio EARS:** Si el usuario acepta la vinculación, el monto y la moneda del movimiento mensual deben ser idénticos al del movimiento de ahorro al momento de la confirmación.
- **Criterio EARS:** Si el usuario declina la vinculación, el sistema debe registrar solo el movimiento de ahorro sin afectar ingresos ni egresos mensuales.
- **Criterio EARS:** Cuando el usuario edite el monto o la moneda de un movimiento vinculado (de ahorro o mensual), el sistema debe mostrar una advertencia en español y, al confirmar, **propagar el cambio en cascada** al movimiento pareado manteniendo monto y moneda sincronizados.
- **Criterio EARS:** Cuando el usuario edite campos no monetarios (detalle, notas) de un movimiento vinculado, el sistema no debe alterar el movimiento pareado salvo que el usuario edite explícitamente ese otro lado.
- **Criterio EARS:** Cuando el usuario elimine un movimiento de ahorro vinculado a un movimiento mensual (o viceversa), el sistema debe aplicar la eliminación en cascada al movimiento vinculado.
- **Criterio EARS:** Cuando el usuario confirme un depósito o retiro vinculado, el sistema debe deshabilitar el botón de confirmación tras el primer envío para evitar registros duplicados.

**RF-11 — Catálogo híbrido de wallets** `ENTREGABLE ENTREGA 2`
- **Criterio EARS:** Cuando un usuario cree una wallet, el sistema debe ofrecer sugerencias desde el catálogo compartido de wallets predefinidas (Takenos, Ripio, Lemon, Binance, Mercado Pago, Efectivo, Brubank, Ualá) y la opción de ingresar un nombre personalizado como instancia privada.
- **Criterio EARS:** Cuando el usuario intente crear una wallet con un nombre que ya existe en su cuenta, el sistema debe rechazarla y mostrar un mensaje de validación en español.
- **Criterio EARS:** Cuando el usuario elija una sugerencia del catálogo compartido, el sistema debe permitir renombrarla o usar el nombre sugerido tal cual en su instancia privada.
- **Criterio EARS:** Cuando el usuario intente renombrar una wallet a un nombre que ya existe en su cuenta, el sistema debe rechazar el cambio y mostrar un mensaje de validación en español.

**RF-12 — Transferencia atómica entre wallets** `ENTREGABLE ENTREGA 2`
- **Criterio EARS:** Cuando un usuario inicie una transferencia entre dos wallets propias distintas, el sistema debe registrar en una sola operación confirmada un retiro en la wallet origen y un depósito en la wallet destino.
- **Criterio EARS:** Cuando se confirme una transferencia, el monto y la moneda deben ser idénticos en origen y destino; el sistema no debe convertir el valor numérico entre monedas distintas.
- **Criterio EARS:** Cuando un usuario intente una transferencia con origen y destino en la misma wallet, el sistema debe rechazarla con mensaje en español.
- **Criterio EARS:** Cuando un usuario intente una transferencia entre monedas distintas, el sistema debe rechazarla y mostrar un mensaje en español indicando que solo se permiten transferencias en la misma moneda.
- **Criterio EARS:** Cuando un usuario necesite mover valor entre monedas distintas, el sistema debe permitir únicamente registrar un retiro y un depósito manual por separado, sin conversión automática.
- **Criterio EARS:** Al confirmar una transferencia, el sistema debe ofrecer **opcionalmente** vincular con el flujo mensual; si el usuario acepta, debe crear **dos movimientos mensuales**: un **egreso** vinculado al retiro y un **ingreso** vinculado al depósito, ambos con el mismo monto y moneda de la transferencia, sujetos a las reglas de cascada de RF-10.
- **Criterio EARS:** Si el usuario declina la vinculación en la transferencia, el sistema no debe crear movimientos en el flujo mensual.
- **Criterio EARS:** Si el saldo en la moneda seleccionada de la wallet origen es insuficiente, el sistema debe rechazar la transferencia completa sin modificar ningún saldo.
- **Criterio EARS:** Si falla cualquier parte de la operación atómica (incluida la creación de movimientos mensuales vinculados), el sistema no debe dejar saldos ni vínculos parcialmente actualizados.

**RF-13 — Total ahorrado opcional en dashboard** `ENTREGABLE ENTREGA 2`
- **Criterio EARS:** Cuando el usuario acceda al dashboard tras completar la Entrega 2, el sistema debe ofrecer una preferencia **persistente por usuario** para activar o desactivar la visualización del total ahorrado convertido a ARS.
- **Criterio EARS:** Mientras la preferencia esté desactivada (valor por defecto), el dashboard no debe mostrar el bloque de total ahorrado y debe continuar mostrando el flujo mensual según RF-6.
- **Criterio EARS:** Cuando el usuario active la preferencia, el sistema debe mostrar el total ahorrado sumando los saldos de todas sus wallets convertidos a ARS según RF-4.
- **Criterio EARS:** Cuando el usuario no tenga wallets o todas estén vacías, el sistema debe mostrar total ahorrado **0 ARS** si la preferencia está activada.
- **Criterio EARS:** Cuando exista fallo total de conversión según RF-4, el sistema debe informar al usuario y no mostrar un total ahorrado convertido, aunque la preferencia esté activada.
- **Criterio EARS:** El bloque de total ahorrado es **complementario** al balance mensual; no debe sumarse al flujo de ingresos/egresos del mes (ver nota de producto en casos límite).

**RF-14 — Aislamiento multi-tenant en Fase 1** `ENTREGABLE ENTREGA 1 Y 2`
- **Criterio EARS:** Cuando un usuario autenticado consulte o modifique movimientos, wallets, presupuestos o transferencias, el sistema debe operar únicamente sobre datos de su cuenta.
- **Criterio EARS:** Cuando un usuario intente acceder o modificar un movimiento, wallet o presupuesto de otro usuario, el sistema debe denegar el acceso.

## Requisitos no funcionales

**RNF-1 — Resiliencia de cotizaciones:** La dependencia de API externa no debe bloquear el registro ni la consulta individual de movimientos o wallets; solo afecta totales agregados convertidos y comparaciones de presupuestos.

**RNF-2 — Persistencia versionada:** Todo cambio de esquema en Fase 1 (moneda en movimientos, entidades de wallet, transferencias) debe realizarse exclusivamente mediante migraciones versionadas y reversibles; nunca modificar esquema a mano en producción (constitución, principio 5).

**RNF-3 — Precisión de conversión:** Cada movimiento se convierte y redondea a 2 decimales antes de agregarse al total; no se redondea solo al final.

**RNF-4 — Trazabilidad:** Toda decisión de esta spec debe ser rastreable a issues #1, #3, #7 o a las respuestas documentadas en la elaboración de esta spec.

**RNF-5 — Idioma:** Mensajes visibles al usuario en español; identificadores técnicos y contratos de API en inglés (constitución, principio 6).

**RNF-6 — Verificabilidad:** Cada requisito `ENTREGABLE` debe poder verificarse mediante tests automatizados de lógica de negocio, validaciones o cálculos — sin depender de conocimiento tribal del código (constitución, principios 3 y 4).

**RNF-7 — Incrementalidad:** Los cambios deben ser compatibles con el sistema en producción; movimientos históricos sin moneda quedan con ARS implícito sin pérdida de datos.

**RNF-8 — Cache de cotizaciones:** La cotización blue cacheada debe ser **global** (compartida por todos los usuarios) durante el TTL de 15 minutos, garantizando coherencia entre dashboard, presupuestos y total ahorrado opcional en la misma ventana temporal.

**RNF-9 — Dependencias:** Toda dependencia nueva (ej. cliente HTTP para cotizaciones) debe registrarse en esta spec activa antes de modificarse `package.json` (constitución, principio 1).

## Casos límite

### Conversión de totales — Entrega 1

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| Ambas APIs caídas (DolarAPI y Bluelytics) | Aviso al usuario; movimientos en moneda original; sin total agregado convertido ni consumo de presupuesto calculado |
| Moneda del catálogo sin cotización en la respuesta parcial de la API | Igual que fallo total |
| Período con movimientos solo en ARS | Total en ARS sin invocar conversión de otras monedas |
| Todas las cotizaciones disponibles | Totales y presupuestos en ARS usando cotización blue cacheada |
| Cotización dentro del TTL de 15 min | Misma cotización reutilizada en dashboard, presupuestos y reportes sin nueva llamada a API |
| Cotización expirada (> 15 min) | Refresco automático en la siguiente consulta agregada |
| Usuario edita moneda y cancela en el diálogo de confirmación | Sin cambios persistidos |
| Usuario edita moneda y confirma (movimiento no vinculado) | Nueva moneda con mismo valor numérico; reportes del mes recalculan conversión |
| Histórico anual con movimientos en USD y ARS en el mismo mes | Totales separados por moneda; sin total ARS unificado |

### Presupuestos — Entrega 1

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| Presupuesto 50.000 ARS; egresos 100 USD + 20.000 ARS | Consumo = 20.000 ARS + (100 USD convertidos a ARS); comparación contra 50.000 ARS |
| Fallo de APIs al consultar presupuestos | Aviso; sin porcentaje de consumo |

### Ahorros — Entrega 2

| Escenario | Comportamiento esperado |
|-----------|------------------------|
| Retiro mayor al saldo en una moneda concreta | Rechazar; informar saldo insuficiente en esa moneda |
| Wallet con saldo inicial cero y sin movimientos | Saldo = 0 por moneda; historial vacío |
| Depósito vinculado sin categoría seleccionada | Rechazar confirmación |
| Edición de monto o moneda en movimiento vinculado | Advertencia; propagación en cascada al pareado (RF-10) |
| Editar o eliminar movimiento vinculado | Cascada obligatoria al movimiento pareado |
| Eliminar wallet con saldo ≠ 0 | Rechazar |
| Nombre de wallet duplicado en la misma cuenta | Rechazar al crear o renombrar |
| Usuario A y Usuario B con wallet "Lemon" | Permitir; instancias independientes |
| Doble clic en confirmar depósito/retiro vinculado | Deshabilitar botón; sin duplicados |
| Transferencia con saldo insuficiente en origen | Rechazar; ningún saldo modificado |
| Transferencia exitosa misma moneda sin vincular | Retiro + depósito atómicos; sin movimientos mensuales |
| Transferencia vinculada al flujo mensual | Egreso (retiro) + ingreso (depósito) mensuales; cascada según RF-10 |
| Transferencia origen = destino | Rechazar |
| Transferencia entre monedas distintas | Rechazar; indicar que solo se permite misma moneda; usuario debe usar retiro + depósito manual |
| Total ahorrado en dashboard desactivado (default) | Dashboard muestra solo flujo mensual |
| Total ahorrado en dashboard activado | Bloque con suma de wallets convertida a ARS según RF-4 |
| Usuario sin wallets con preferencia activada | Mostrar 0 ARS |
| Flujo mensual + total ahorrado visibles | Vistas complementarias; no deben interpretarse como una sola cifra sumable |

## Fuera de alcance

- Configuración de moneda base por usuario (ARS fijo en Fase 1).
- Cotización manual ingresada por el usuario.
- Conversión histórica por fecha del movimiento (tasas del mes de cada transacción).
- Total unificado en ARS en el histórico anual (ver RF-6b).
- Transferencia atómica entre wallets en monedas distintas con conversión automática.
- Integración MCP con LLMs (Fase 2, issue #2).
- Administración de catálogos compartidos por usuarios finales (extensión vía mantenedor).
- Rediseño del modelo de permisos/roles existente.

## Criterios de finalización

### Entrega 1 — Multi-moneda

La Entrega 1 se considera completa cuando:

1. Todo movimiento nuevo persiste moneda original; históricos migrados tienen ARS implícito.
2. Monto ≤ 0 es rechazado en ingresos y egresos.
3. Formulario de creación preselecciona ARS; edición de moneda exige advertencia y confirmación explícita.
4. Dashboard, balance, estadísticas mensuales, gastos por categoría, presupuestos y demás agregados del flujo mensual usan conversión RF-4/RF-6; histórico anual cumple RF-6b (por moneda, sin ARS unificado).
5. Presupuestos se definen y comparan en ARS según RF-7.
6. Catálogo compartido ARS/USD/EUR disponible para selección.
7. Tests automatizados pasan para conversión, fallback de API, validación de montos, edición de moneda y comparación de presupuestos.
8. Spec de dominio de movimientos y documentación de API actualizadas para reflejar moneda como `IMPLEMENTADO`.
9. Issue #1 puede cerrarse con checklist de criterios de aceptación cumplido.

### Entrega 2 — Ahorros

La Entrega 2 se considera completa cuando:

1. Usuario puede crear wallets (sugeridas o custom), registrar depósitos/retiros multi-moneda y consultar saldos por moneda.
2. Vinculación opcional con flujo mensual funciona según RF-10, incluyendo cascada en edición/eliminación.
3. Transferencia atómica y vinculación opcional (egreso + ingreso) funcionan según RF-12.
4. Preferencia persistente de total ahorrado en dashboard funciona según RF-13.
5. Reglas de rechazo operan con mensajes en español.
6. Tests automatizados pasan para saldos, vinculación, cascada, transferencias, preferencia de dashboard y tenancy.
7. Spec de dominio de ahorros y documentación de API actualizadas para Entrega 2.
8. Issue #3 puede cerrarse con checklist cumplido.

### Fase 1 completa

La Fase 1 se considera completa cuando ambas entregas cumplen sus criterios de finalización y `pnpm test` pasa sin regresiones en back y front.

## Divergencias resueltas respecto a `phase-1-design.md`

| Tema en phase-1-design | Comportamiento en 002 | Motivo |
|------------------------|----------------------|--------|
| Conversión “al momento de cada consulta” sin cache | Cache global TTL 15 min (RF-4) | Decisión QA — rendimiento y coherencia en pantalla |
| Monto mensual vinculado bloqueado | Editable con cascada y advertencia (RF-10) | Decisión producto — flexibilidad con sincronización |
| Histórico anual convertido a ARS | Desglose por moneda por mes (RF-6b) | Híbrido MVP — evita distorsión temporal |
| Moneda fuera de catálogo → total parcial | No aplica en Fase 1 (solo ARS/USD/EUR en catálogo) | Catálogo cerrado para usuarios finales |

## Decisiones resueltas (registro)

| Tema | Decisión | Fuente |
|------|----------|--------|
| Gobernanza specs | 002 activa para Fase 1; 001 = Fase 0 completada (referencia) | QA — A |
| EUR→ARS | Mismo mecanismo que USD (API blue + cache) | QA — A |
| Transferencia + flujo mensual | Vinculación opcional al confirmar | QA — B |
| Vinculación en transferencia | Egreso (retiro) + ingreso (depósito) mensuales | QA — C |
| Movimientos vinculados | Edición de monto/moneda con cascada y advertencia | QA — C |
| Flujo mensual / presupuestos | Conversión ARS con tasa de consulta (cache 15 min) | QA — híbrido |
| Histórico anual | Totales por moneda por mes; sin ARS unificado | QA — 5b A |
| Cache de cotización | Global; TTL 15 minutos | QA + RNF-8 |
| Total ahorrado en dashboard | Opcional persistente; desactivado por defecto | Duda 3 — C |
| Modelo de entrega | Dos entregas; criterios separados | Elaboración — B |
| Vistas con conversión (Entrega 1) | Flujo mensual agregado; histórico exceptuado (RF-6b) | Elaboración — A + QA |
| Edición de moneda (no vinculado) | Advertencia + confirmación; monto no se convierte | Elaboración — C |
| Presupuestos | Siempre en ARS; egresos convertidos al comparar | Elaboración — A |
| Moneda por defecto al crear | ARS preseleccionado | Elaboración — A |
| Transferencia entre wallets | Atómica; misma moneda; cross-moneda prohibida | Elaboración + QA |
| Almacenamiento | Monto en moneda original + código de moneda | phase-1-design |
| Monedas soportadas (usuarios) | ARS, USD, EUR | phase-1-design |
| Cotización | Blue; DolarAPI → Bluelytics | phase-1-design |
| Modelo ahorros | Saldo inicial + depósitos/retiros por moneda | phase-1-design |
| Wallets sugeridas | Catálogo híbrido con 8 presets | phase-1-design |

## Dudas abiertas

_Ninguna. Las dudas de la elaboración inicial y la revisión QA (gobernanza, EUR, transferencias, cascada, histórico híbrido) fueron resueltas en RF-4, RF-6b, RF-10, RF-12, RF-13 y la tabla Decisiones resueltas._

## Documentos de esta spec

| Documento | Estado | Contenido |
|-----------|--------|-----------|
| `spec.md` (este archivo) | `ACTIVA` | Requisitos Fase 1 — Entrega 1 y Entrega 2 |
| `plan.md` | `ACTIVA` | Plan técnico Fase 1 (módulos, datos, decisiones, tests) |
| `tasks.md` | `ACTIVA` | Tareas de implementación Fase 1 (Entrega 1 y 2) |

## Conformidad constitucional

| Principio | Aplicación en Fase 1 | Verificación |
|-----------|---------------------|--------------|
| **1. Stack fijo** | Nueva dependencia (cliente HTTP para cotizaciones, etc.) solo tras actualizar esta spec | Revisión de PR |
| **2. Spec primero** | Esta spec activa antes de implementar Entrega 1 o 2 | Existencia de `spec.md` aprobado |
| **3. Lógica separada de UI** | Conversión, saldos y validaciones testeables fuera de componentes | Tests en capa de lógica |
| **4. Tests donde importa** | Sin merge si fallan tests del comportamiento tocado | `pnpm test` verde |
| **5. Persistencia por migraciones** | Moneda, wallets y transferencias solo vía migraciones versionadas | Migraciones en repo |
| **6. Idioma y tipado** | UI nueva en `.tsx`; tipos actualizados en `front/src/types/` | Convención + tipos |
