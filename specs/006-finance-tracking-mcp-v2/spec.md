# Spec 006 — Finance Tracking: MCP v2 (consultas, confirmación y conexión)

> **Estado:** `ACTIVA` — spec activa para el arreglo del MCP y las tools de consulta que faltan
> **Gobernanza:** [specs/README.md](../README.md)
> **Base:** [spec 003](../003-finance-tracking-mcp/spec.md) (canal MCP, propose/confirm, tenancy) · [spec 002](../002-finance-tracking-multimoney/spec.md) (monedas, ahorros, conversión ARS)
> **No reemplaza** el contrato ya implementado de la spec 003. Retoma ítems que esa spec dejó fuera del MVP y corrige dos fallos vistos en producción.

## Documentos de esta spec

| Documento | Contenido |
|-----------|-----------|
| [plan.md](./plan.md) | Causas, módulos, contratos JSON y tests |
| [tasks.md](./tasks.md) | Tareas en orden de dependencia, para implementar con Grok build |

## Contexto y objetivo

El servidor MCP de la spec 003 deja consultar el mes en curso, los últimos 20 movimientos y el total ahorrado, y registrar operaciones en dos pasos. En uso real fallan tres cosas:

1. Confirmar un gasto en producción responde que `amount`, `detail`, `date` e `idWayToPay` están vacíos, aunque la propuesta los tenía.
2. Pedir el gasto total de un mes que no es el actual (por ejemplo noviembre) no se puede: `getMonthlySummary` rechaza `month` y `year`.
3. En Conexiones de IA, el select de cliente no muestra el nombre, y el botón de OAuth no conecta al asistente. No hay Auth0 en el proyecto: ese select elige un cliente MCP (`Cursor`, `ChatGPT`, `Claude Desktop`, `OpenCode`).

**Objetivo:** que un asistente conectado con el token personal pueda consultar cualquier mes, filtrar movimientos, conocer categorías, medios de pago y wallets, y confirmar un gasto con los datos de la propuesta. Y que la pantalla de conexión muestre los nombres y no diga que un cliente quedó conectado cuando no recibió ninguna credencial.

**Principio rector:** se reutilizan los servicios de movimientos, ahorros, presupuestos y conversión. No se agregan dependencias. El aislamiento por usuario de la spec 003 se mantiene en cada tool nueva.

## Alcance

| Incluido | Fuera de alcance |
|----------|------------------|
| Parsear JSON guardado como texto (MariaDB con dialecto `mysql`) | Cambiar el dialecto de Sequelize a `mariadb` |
| Validar el movimiento al proponer, no al confirmar | Editar o borrar movimientos, wallets o presupuestos por MCP |
| `getMonthlySummary` de cualquier mes pasado | Meses futuros |
| `listMovements` con fechas, tipo, categoría y página | Exportar CSV o adjuntar comprobantes |
| `status`, `reference` y `notes` al proponer un movimiento, y verlos al listar | Cambiar el estado de un movimiento ya guardado (`updateMovement`) |
| `listCategories`, `listWaysToPay`, `listWallets` | Crear categorías, medios de pago o wallets por MCP |
| `listWalletTransactions` de las wallets del usuario | Transferencias y vínculo al flujo mensual |
| `getYearSummary` y `getBudgetStatus` de un mes | Proyecciones y alertas push |
| Label visible en el select de clientes | Integración con Auth0 u otro IdP |
| OAuth iniciado por el cliente: código persistido, `refresh_token`, registro dinámico, `redirect_uri` controlado | Que el botón de la web entregue un token dentro de ChatGPT, Claude o Grok |
| Sacar el JWT de la URL de autorización | Consentimiento embebido dentro del chat |

## Historias de usuario

- **HU-1:** Como usuario, quiero que al confirmar un gasto el asistente use el monto, el detalle, la fecha y el medio de pago de la propuesta.
- **HU-2:** Como usuario, quiero preguntar cuánto gasté en un mes pasado y recibir el total en pesos.
- **HU-3:** Como usuario, quiero que el asistente liste mis categorías, medios de pago y wallets antes de proponer una carga, en vez de adivinar el nombre.
- **HU-4:** Como usuario, quiero ver en Conexiones de IA el nombre de cada cliente, y que «conectado» signifique que el cliente tiene una credencial usable.
- **HU-5:** Como usuario de Grok o Cursor, quiero seguir conectando con el token personal, que es el camino que esos clientes pueden usar hoy.

## Requisitos funcionales

### RF-1 — Payload JSON legible en MariaDB `ENTREGABLE`

Producción usa MariaDB y `back/config/config.js` declara `dialect: 'mysql'` en todos los entornos. MariaDB guarda `JSON` como texto. El dialecto `mysql` de Sequelize no lo parsea; el dialecto `mariadb` sí. En local (MySQL) `pending.payload` es objeto y la confirmación funciona. En producción llega un string, y `payload.amount` es `undefined`.

- **Criterio EARS:** Cuando `confirmWrite` cargue una fila cuyo `payload` o `resultRef` esté guardado como texto JSON, el sistema debe exponer un objeto antes de persistir el movimiento.
- **Criterio EARS:** Cuando el texto no sea JSON válido, el sistema debe responder un error en español y no el listado de campos vacíos de `validateMovementData`.
- **Criterio EARS:** Cuando el valor ya sea objeto, el sistema debe dejarlo igual.
- **Criterio EARS:** `McpOAuthAuthorization.scopes` debe seguir la misma regla.
- El arreglo cubre filas ya guardadas. No hace falta migración ni reescritura de datos.

### RF-2 — Validar el movimiento al proponer `ENTREGABLE`

`validateMovementData` exige `detail` de 3 a 120 caracteres. `proposeExpense` guarda `detail: null` si el usuario no lo dice, y el rechazo aparece recién en `confirmWrite`.

- **Criterio EARS:** Cuando falte el detalle o tenga menos de 3 caracteres, `proposeIncome` y `proposeExpense` deben usar el nombre de la categoría como detalle, si ese nombre cumple el largo.
- **Criterio EARS:** Cuando el monto, la fecha, el medio de pago o el detalle resultante sean inválidos, la tool debe devolver el mensaje en español en la propuesta y no debe crear una operación pendiente.
- **Criterio EARS:** El monto se valida como número mayor a cero. Un monto numérico como `163358` no se rechaza por cantidad de caracteres.
- **Criterio EARS:** Cuando `createMovement` rechace datos que pasaron la propuesta, `confirmWrite` debe devolver ese mensaje en español y dejar la operación `pending`.

### RF-3 — Resumen de cualquier mes `ENTREGABLE`

Hoy `getMonthlySummary` con `month` o `year` responde `OUT_OF_SCOPE`.

- **Criterio EARS:** Cuando se invoque sin `month` ni `year`, el sistema debe responder el mes calendario UTC en curso, igual que ahora.
- **Criterio EARS:** Cuando se invoque con `month` (1–12) y `year` (cuatro dígitos, no posterior al año UTC actual), el sistema debe agregar ingresos, egresos, balance y egresos por categoría de ese mes, en ARS, con la misma conversión que el mes en curso.
- **Criterio EARS:** Cuando el mes sea futuro respecto del calendario UTC, o `month` esté fuera de 1–12, el sistema debe devolver un error en español y no debe consultar movimientos.
- **Criterio EARS:** Cuando falte solo uno de los dos parámetros, el sistema debe tomar el otro del mes UTC en curso.
- La llamada sin parámetros conserva las claves `period`, `totalsArs`, `expensesByCategory` y `message`.

### RF-4 — Movimientos filtrados `ENTREGABLE`

- **Criterio EARS:** Cuando se invoque `listMovements` sin filtros, el sistema debe devolver los últimos 20 movimientos del usuario, con `truncated` y los mensajes actuales.
- **Criterio EARS:** Cuando se indiquen `from`, `to`, `type` (`income` o `expense`) o `categoryName`, el sistema debe aplicar esos filtros solo sobre movimientos de ese usuario.
- **Criterio EARS:** `limit` por defecto es 20 y no puede pasar de 100. `offset` por defecto es 0.
- **Criterio EARS:** La respuesta debe incluir `totalCount` del filtro completo y `totalsArs` (`income`, `expense`) de ese filtro, no solo de la página.
- **Criterio EARS:** Una categoría inexistente devuelve lista vacía y totales en cero, con un mensaje en español. No devuelve movimientos de otro usuario.

### RF-5 — Catálogos para no adivinar nombres `ENTREGABLE`

- **Criterio EARS:** `listCategories` acepta `type` opcional (`income` o `expense`) y devuelve `{ id, name, type }` de las categorías activas de ese tipo. Sin `type`, devuelve ambas.
- **Criterio EARS:** `listWaysToPay` devuelve `{ id, name }` de los medios de pago con `status` verdadero.
- **Criterio EARS:** `listWallets` devuelve solo las wallets del usuario autenticado, con `id`, `name` y saldos por moneda. No incluye wallets de otro usuario.
- Estas tres tools son de lectura y no crean operaciones pendientes.

### RF-6 — Año, presupuestos y movimientos de ahorro `ENTREGABLE`

- **Criterio EARS:** `getYearSummary({ year })` devuelve los 12 meses UTC de ese año con `income`, `expense` y `balance` en ARS, más el total del año. Un año futuro es error. Un año sin datos devuelve 12 meses en cero.
- **Criterio EARS:** `getBudgetStatus({ month, year })` compara cada presupuesto del usuario con lo gastado en esa categoría durante ese mes UTC, en ARS. Devuelve `budgetArs`, `spentArs`, `remainingArs` y `percentage`. Sin parámetros, usa el mes UTC en curso.
- **Criterio EARS:** `getBudgetStatus` no reutiliza el corte de `getBudgetsStatus`, que usa el mes local de `moment`. El mes es el mismo criterio UTC que RF-3.
- **Criterio EARS:** `listWalletTransactions({ walletName, limit })` devuelve como máximo 50 movimientos de una wallet del usuario (`type`, `amount`, `currencyCode`, `date`, `notes`). Sin `walletName`, devuelve los últimos de todas sus wallets, con el nombre de cada una. `limit` por defecto 20, máximo 50.
- **Criterio EARS:** Si la conversión a ARS no está disponible, los totales en ARS van en `null` con el mensaje ya usado por `CONVERSION_UNAVAILABLE`. Los montos en moneda original sí se devuelven.

### RF-7 — Select de cliente con nombre visible `ENTREGABLE`

El select de `front/src/pages/AiConnections.tsx` no tiene `text-ft-text` ni `dark:text-ft-text-dark`. Pico pinta `select` con `color: var(--form-element-color)`, atado a `prefers-color-scheme` y a `data-theme`. La app cambia el tema con la clase `dark` de Tailwind. El texto del select queda del color opuesto al fondo y el nombre no se lee. El `Dropdown` de `Input.tsx` no falla porque su clase sí fija el color del texto.

Además, el valor inicial es `'cursor-desktop'` antes de que carguen las opciones. Si ese id no está entre los clientes, el control se muestra vacío.

- **Criterio EARS:** Cada opción del select debe mostrar `client.label` con un color de texto que se lea en tema claro y oscuro.
- **Criterio EARS:** El valor seleccionado debe ser el `clientId` de un cliente ya cargado. Si no hay clientes, el select no se renderiza y se muestra un texto en español pidiendo correr el seeder de clientes OAuth.
- **Criterio EARS:** El botón dice «Conectar» seguido del label visible, no de un id técnico.

### RF-8 — OAuth que no miente y que el cliente puede terminar `ENTREGABLE`

No existe Auth0. El botón actual abre `/v1/mcp/oauth/authorize` con `redirect_uri` fijo en `http://localhost:8787/callback`, `code_challenge` igual a `web-flow-placeholder` y el JWT de la sesión en `access_token`. Con `source=web`, el approve solo inserta `McpOAuthAuthorization` y redirige a «conectado». No emite un token que ChatGPT, Claude, Cursor o Grok puedan usar. Por eso la conexión «no funciona».

El flujo que sí puede funcionar es el que empieza en el cliente: discovery, PKCE, consentimiento y canje del código. Hoy ese flujo también falla: solo existen cuatro `client_id` sembrados, el código vive en un `Map` en memoria y el endpoint de token rechaza `refresh_token` aunque lo haya emitido. El access token OAuth dura una hora.

- **Criterio EARS:** El botón de la pestaña OAuth no debe abrir `authorize` con un PKCE falso ni con `redirect_uri` de localhost. La pestaña explica que el cliente inicia la conexión y muestra la URL del servidor MCP. La pestaña por defecto de la pantalla pasa a ser el token personal.
- **Criterio EARS:** «Conectado» en el listado OAuth solo aparece si existe una autorización `active` creada por un consentimiento real del cliente. El flujo `source=web` deja de crear autorizaciones.
- **Criterio EARS:** El JWT de la app no viaja en la query string. Si el cliente abre `authorize` sin sesión, el front pide ingreso y vuelve al consentimiento llamando al API con el header `Authorization`.
- **Criterio EARS:** `redirect_uri` se acepta solo si es una de las URIs registradas del cliente. Una URI de loopback (`http://127.0.0.1` o `http://localhost`) registrada permite otro puerto, según RFC 8252. Cualquier otro host se rechaza.
- **Criterio EARS:** El código de autorización se guarda en base, vence a los 10 minutos y se puede canjear una sola vez. Un reinicio del proceso no lo borra.
- **Criterio EARS:** `POST /v1/mcp/oauth/register` crea un cliente con `client_name` y `redirect_uris`, sin autenticación de usuario, y devuelve el `client_id`. No requiere dependencia nueva.
- **Criterio EARS:** El endpoint de token acepta `grant_type=refresh_token`, rota el refresh token y rechaza uno revocado o ya usado.
- **Criterio EARS:** Los cuatro clientes sembrados siguen pudiendo iniciar OAuth. Un `client_id` desconocido sigue siendo error, con mensaje en español.
- Grok y Cursor local siguen documentados con el token personal. Esta spec no promete que el botón de la web inyecte la credencial dentro de esos productos.

### RF-9 — Catálogo y documentación `ENTREGABLE`

- **Criterio EARS:** Cada tool nueva o modificada se registra en `back/mcp/server.js` con descripción en español, `inputSchema` zod y entrada en `MCP_CATALOG_TOOL_NAMES`.
- **Criterio EARS:** `back/API_DOCUMENTATION.md` describe parámetros, respuestas y errores de esas tools y de los endpoints OAuth tocados.
- **Criterio EARS:** La sección «Probar conexión» de Conexiones de IA menciona que se puede pedir el total de un mes pasado.
- **Criterio EARS:** Las descripciones de `proposeIncome`, `proposeExpense` y `listMovements` mencionan `status`, `reference` y `notes`.

### RF-10 — Estado, referencia y notas al cargar un movimiento `ENTREGABLE`

`Movement` tiene `status` (boolean, la web lo muestra como «Pagado»), `reference` y `notes`. Hoy `proposeIncome` y `proposeExpense` no los aceptan y `persistPendingOperation` fija `status: true`. Un asistente no puede cargar un gasto pendiente de pago, ni dejar una referencia.

- **Criterio EARS:** `proposeIncome` y `proposeExpense` aceptan `status` opcional (boolean). Cuando falte, el sistema debe usar `true`, igual que hoy.
- **Criterio EARS:** Ambas tools aceptan `reference` y `notes` opcionales (texto, hasta 255 caracteres). El sistema debe recortar espacios y tratar el texto vacío como ausente.
- **Criterio EARS:** Cuando `status` sea `false`, el resumen de la propuesta (`summaryEs`) debe indicar que el movimiento queda pendiente. Con `status` verdadero el texto no cambia.
- **Criterio EARS:** Cuando `status` no sea boolean, o `reference` o `notes` superen 255 caracteres, la tool debe devolver un error en español y no debe crear una operación pendiente.
- **Criterio EARS:** `confirmWrite` debe persistir `status`, `reference` y `notes` del payload. Una operación pendiente creada antes de este cambio, sin `status` en el payload, debe persistir con `status: true`.
- **Criterio EARS:** `listMovements` debe incluir `status`, `reference` y `notes` en cada ítem, sin quitar ni renombrar los campos actuales.
- Las tools de ahorro no cambian. No hace falta migración: las columnas ya existen.

### RNF-1 — Tenancy, idioma y pruebas

- Toda tool filtra por el usuario del token MCP. Un test de tenancy cubre cada tool nueva.
- Identificadores en inglés. Mensajes al usuario en español.
- Sin dependencias nuevas.
- Test primero en la lógica de negocio: un test rojo por regla, después la implementación.
- La llamada sin argumentos de `getMonthlySummary` y de `listMovements` conserva el comportamiento actual. Eso se fija con un test de regresión.

## Criterios de finalización

1. En producción, proponer y confirmar un gasto persiste monto, detalle, fecha, categoría y medio de pago.
2. «¿Cuánto gasté en noviembre?» obtiene `totalsArs.expense` de ese mes.
3. El select de Conexiones de IA muestra «Cursor», «ChatGPT», «Claude Desktop» y «OpenCode» en claro y en oscuro.
4. El botón OAuth no redirige a `localhost:8787` ni marca un cliente como conectado sin token.
5. Un cliente que registra, autoriza con PKCE y canjea el código recibe `access_token`. Después de una hora puede renovarlo.
6. Suites de back enfocadas al MCP y el test de `AiConnections` en verde.
7. Proponer y confirmar un gasto con `status: false` lo guarda pendiente, y `listMovements` lo devuelve con `status: false`. Sin `status`, queda pagado como hoy.

## Decisiones resueltas

| Decisión | Elección | Motivo |
|----------|----------|--------|
| Dialecto Sequelize | Se mantiene `mysql`. Se parsea el JSON en el modelo | Cambiar a `mariadb` mueve el comportamiento de todo el ORM |
| Detalle vacío | Se completa con el nombre de la categoría | El usuario suele no dictar un detalle, y la validación lo exige |
| Mes de presupuestos MCP | Mes calendario UTC, no el mes local de `getBudgetsStatus` | Tiene que coincidir con `getMonthlySummary` |
| Botón «Conectar» OAuth | Deja de simular la conexión | El servidor no puede entregar un token dentro de Grok, ChatGPT o Claude |
| Camino de Grok y Cursor | Token personal, pestaña por defecto | Es el único flujo que esos clientes completan con la configuración actual |
| Registro de clientes | Endpoint propio, sin librería OAuth | La constitución pide no sumar dependencias si alcanza el código del repo |
