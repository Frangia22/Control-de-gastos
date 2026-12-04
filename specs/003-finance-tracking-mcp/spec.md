# Spec 003 — Finance Tracking: Fase 2 (Integración MCP con asistentes de IA)

> **Estado:** `FASE 2 COMPLETA` — contrato vigente del MVP. Las consultas históricas, el catálogo y el arreglo de confirmación y OAuth están en [spec 006](../006-finance-tracking-mcp-v2/spec.md)
> **Gobernanza:** [specs/README.md](../README.md)
> **Fundación:** [spec 001](../001-finance-tracking/spec.md) (Fase 0) · [spec 002](../002-finance-tracking-multimoney/spec.md) (Fase 1 — referencia)
> **Issues:** [#2](https://github.com/Frangia22/Control-de-gastos/issues/2) — integración MCP con asistentes de IA

## Contexto y objetivo

Finance Tracking permite a usuarios registrados gestionar ingresos, egresos y ahorros en múltiples monedas, con reportes del flujo mensual convertidos a ARS y wallets de ahorro con depósitos y retiros. Hoy toda interacción ocurre exclusivamente a través de la interfaz web de la aplicación.

**Objetivo de esta spec:** permitir que usuarios conecten **clientes externos de IA** compatibles con MCP a su cuenta de Finance Tracking, de modo que puedan **consultar** su situación financiera y **registrar** operaciones mediante herramientas (tools) expuestas por un servidor MCP, sin abandonar la conversación con su asistente preferido.

**Por qué ahora:** muchos usuarios ya centralizan tareas cotidianas en asistentes de IA. Registrar un gasto o pedir un resumen del mes desde el chat reduce fricción frente a abrir la app, copiar datos y navegar formularios. La Fase 1 cerró el modelo de dominio (monedas, ahorros, conversión); la Fase 2 extiende el **canal de acceso** manteniendo las mismas reglas de negocio, aislamiento por usuario y mensajes en español.

**Principio rector:** el servidor MCP es un **canal de acceso alternativo** a capacidades ya definidas en Fase 0–1. No altera reglas financieras salvo extensiones de **trazabilidad** (`sourceChannel`) y las salvaguardas propias del canal IA (autenticación MCP, flujo en dos pasos, límites del MVP).

**Clientes de IA:** ChatGPT, Claude Desktop, Cursor y OpenCode son los clientes con **soporte oficial en QA** del MVP. Otros clientes compatibles con MCP (p. ej. Gemini) se consideran **best effort**.

### Entrega 2.1 — Conexión accesible (ampliación de producto)

> **Motivación:** QA local y feedback de uso muestran que el flujo OAuth **solo desde el cliente externo** es demasiado complejo para usuarios básicos (config `mcp.json`, discovery OAuth, sesión web desincronizada). La Entrega 2.1 **no cambia** reglas financieras ni tools; **sí** amplía RF-2 y RF-10 para ofrecer caminos de conexión más simples desde la web.

| Entrega | Alcance autenticación / UI | Estado |
|---------|---------------------------|--------|
| **2.0 (MVP técnico)** | OAuth desde cliente externo; Conexiones de IA (solo listar/revocar) | Implementado |
| **2.1 (accesibilidad)** | Asistente de conexión web + OAuth iniciado desde la web + **token de acceso personal** (Bearer) | **Implementado** — ver RF-2 (ampliado), RF-10 (ampliado), RF-12 |

### Alcance del MVP de Fase 2

| Incluido | Excluido del MVP (ver [Fuera de alcance](#fuera-de-alcance)) |
|----------|----------------------------------------------------------------|
| Conexión desde clientes externos de IA vía MCP | Chat integrado dentro de la app web |
| Autenticación MCP: OAuth **y/o** token de acceso personal (Bearer) | Acceso anónimo al servidor MCP |
| **Entrega 2.1:** asistente de conexión en web + OAuth iniciado desde la web | Gestión avanzada de permisos OAuth (scopes granulares) |
| Escritura en **dos pasos**: `propose*` + `confirmWrite` | Persistencia directa sin `confirmWrite` |
| Registrar ingresos y egresos (categoría **obligatoria** vía MCP) | Editar o eliminar movimientos vía MCP |
| Registrar depósitos y retiros en wallets **existentes** | Crear wallets, transferencias, vinculación al flujo mensual vía MCP |
| Consultar **últimos 20 movimientos del flujo mensual** | Consulta de transacciones de ahorro; filtros por fecha/tipo/categoría |
| Resumen del **mes calendario en curso (UTC)** en ARS | Resumen de meses distintos al calendario en curso |
| Total ahorrado **bajo demanda** | Total ahorrado en resumen por defecto |
| Pantalla web **Conexiones de IA** (gestión + asistente de conexión) | — |

### Catálogo de herramientas MCP (MVP)

| Tool | Tipo | Requisito |
|------|------|-----------|
| `proposeIncome` | Escritura (paso 1) | RF-3, RF-4 |
| `proposeExpense` | Escritura (paso 1) | RF-3, RF-4 |
| `proposeSavingsDeposit` | Escritura (paso 1) | RF-5, RF-4 |
| `proposeSavingsWithdrawal` | Escritura (paso 1) | RF-5, RF-4 |
| `confirmWrite` | Escritura (paso 2) | RF-4 |
| `listMovements` | Lectura | RF-6 |
| `getMonthlySummary` | Lectura | RF-7 |
| `getSavingsTotal` | Lectura | RF-9 |

Los nombres técnicos son referencia de contrato; el detalle de parámetros y respuestas se documentará en `plan.md` y API.

## Usuarios

| Rol | Descripción |
|-----|-------------|
| **Usuario registrado** | Persona con cuenta en Finance Tracking. Conecta un cliente de IA externo vía **asistente web**, **OAuth** o **token de acceso personal**; consulta datos de **su** cuenta y confirma escrituras con `confirmWrite`. Revoca accesos desde **Conexiones de IA**. |
| **Mantenedor** | Despliega y opera el servidor MCP y el flujo OAuth. No accede a datos financieros de usuarios finales salvo mecanismos de soporte existentes. |

### Aislamiento, herencia y autenticación

- Toda operación vía MCP se ejecuta en el contexto de **un único usuario autenticado** (RF-17 spec 001 / RF-14 spec 002).
- Monedas, montos, conversión ARS y reglas de wallets se heredan de la spec 002.
- **JWT (app web)**, **tokens OAuth (MCP)** y **tokens de acceso personal (MCP)** son mecanismos **independientes** entre sí: una sesión web activa no autoriza MCP por sí sola, salvo que el usuario use el asistente web para emitir credenciales MCP.
- Los depósitos y retiros vía MCP **no** crean movimientos en el flujo mensual ni permiten vinculación (restricción de **canal**, no de dominio Fase 1).

## Historias de usuario

- **HU-1:** Como usuario, quiero **conectar** un cliente de IA desde la app web con pasos claros (sin editar JSON a mano si puedo evitarlo), para usar el asistente sin ser técnico.
- **HU-1b:** Como usuario avanzado, quiero conectar vía OAuth desde el cliente externo o pegar un token Bearer en la configuración, si mi herramienta lo requiere.
- **HU-2:** Como usuario, quiero pedirle a mi asistente que registre un ingreso o egreso en lenguaje natural, para cargar movimientos sin abrir la app.
- **HU-3:** Como usuario, quiero ver un resumen de la operación y confirmarla con `confirmWrite`, para evitar que el asistente guarde datos incorrectos.
- **HU-4:** Como usuario, quiero registrar un depósito o retiro en una wallet existente, para actualizar ahorros desde el chat.
- **HU-5:** Como usuario, quiero consultar mis últimos movimientos del flujo mensual, para verificar cargas recientes.
- **HU-6:** Como usuario, quiero pedir un resumen del mes en curso (UTC) en ARS, para entender mi situación sin abrir el dashboard.
- **HU-7:** Como usuario, quiero pedir aparte el total ahorrado, sin mezclarlo con el resumen mensual por defecto.
- **HU-8:** Como usuario, quiero ver, **crear** y revocar conexiones de IA desde la app web, para controlar qué clientes acceden a mi cuenta.
- **HU-9:** Como usuario básico, quiero **generar un token de acceso** desde la web, copiarlo una vez y pegarlo en mi cliente de IA, sin entender OAuth ni archivos de configuración complejos.

## Requisitos funcionales

**RF-1 — Servidor MCP para clientes externos** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un cliente de IA compatible con MCP se conecte, el sistema debe exponer las herramientas del [catálogo MVP](#catálogo-de-herramientas-mcp-mvp).
- **Criterio EARS:** Cuando un usuario invoque herramientas sin credencial MCP válida (`Authorization: Bearer` de OAuth **o** token de acceso personal), el sistema debe rechazar la operación e indicar en español cómo conectarse desde **Conexiones de IA**.
- **Criterio EARS:** El sistema **no** debe ofrecer chat o asistente integrado en la web como sustituto del canal MCP.

**RF-2 — Autenticación MCP** `ENTREGABLE FASE 2` · **ampliado Entrega 2.1**

El sistema debe aceptar **cualquiera** de los siguientes mecanismos (mismo alcance `mcp:tools`, mismo tenancy):

| Mecanismo | Perfil de usuario | Criterio |
|-----------|-------------------|----------|
| **A — OAuth desde cliente externo** | Avanzado | Flujo Authorization Code + PKCE existente; discovery en `/.well-known/oauth-authorization-server`. |
| **B — OAuth iniciado desde la web** | **Recomendado (básico)** | Usuario ya autenticado en la web elige cliente → «Conectar» abre consent OAuth en la misma sesión → página de éxito con instrucciones. |
| **C — Token de acceso personal (Bearer)** | **Alternativa simple** | Usuario genera token en la web; lo pega en `headers.Authorization` del cliente MCP; revocable al instante. |

- **Criterio EARS (A):** Cuando un usuario inicie conexión desde un cliente externo, el sistema debe guiarlo por OAuth (redirección, consentimiento explícito, retorno al cliente) tras autenticarse en Finance Tracking.
- **Criterio EARS (B):** Cuando un usuario autenticado en la web use **Conectar con [cliente]** en el asistente de conexión, el sistema debe abrir el flujo OAuth **sin exigir** que el usuario edite `mcp.json` ni conozca URLs de authorize/token.
- **Criterio EARS (B):** Tras autorizar desde la web, el sistema debe redirigir a la página de éxito en el front (`/ai-connections/success`) con estado del cliente conectado y pasos finales copiables.
- **Criterio EARS (C):** Cuando el usuario genere un token de acceso personal, el sistema debe mostrar el secreto **una sola vez**, persistir solo su hash, y permitir revocación desde Conexiones de IA.
- **Criterio EARS:** Cuando el usuario otorgue consentimiento (A o B) o cree un token (C), el sistema debe emitir credenciales **MCP propias** asociadas únicamente a su cuenta.
- **Criterio EARS:** Cuando el usuario deniegue consentimiento o falle la autenticación, el sistema debe informar en español y no exponer herramientas ni datos.
- **Criterio EARS:** Cuando el usuario revoque una autorización OAuth **o** un token personal, el sistema debe invalidar de inmediato el acceso MCP asociado y descartar operaciones pendientes de confirmación del usuario.
- **Criterio EARS:** El JWT de sesión web **no** sustituye al Bearer MCP en llamadas directas al endpoint `/v1/mcp` (salvo emisión explícita de credencial MCP vía B o C).

> **Nota de producto (Entrega 2.1):** se revoca la decisión MVP «sin tokens personales copiables como mecanismo principal». Los tokens personales son **alternativa complementaria**, no reemplazo obligatorio de OAuth; la UI debe **recomendar B** y ofrecer **C** como «modo simple».

**RF-3 — Registro de ingresos y egresos vía MCP** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario solicite registrar un ingreso o egreso, el asistente debe invocar `proposeIncome` o `proposeExpense` con: monto positivo, moneda (ARS/USD/EUR; **ARS por defecto** si no se indica), **categoría obligatoria**, **forma de pago obligatoria**, fecha opcional y detalle opcional.
- **Criterio EARS:** Cuando falte un atributo obligatorio, el monto sea ≤ 0 o la moneda no esté en catálogo, el sistema debe rechazar sin crear operación pendiente ni persistir datos.
- **Criterio EARS:** Cuando la categoría o forma de pago referida por nombre sea **inexistente o ambigua** (cero o más de una coincidencia tras normalización), el sistema debe rechazar, **listar las opciones válidas** del usuario y no crear operación pendiente.
- **Criterio EARS:** Cuando la propuesta sea válida, el sistema debe aplicar RF-4 (`propose*` devuelve resumen + `pendingOperationId`); **no** debe persistir hasta `confirmWrite`.

**RF-4 — Flujo de confirmación (`propose*` + `confirmWrite`)** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando `proposeIncome`, `proposeExpense`, `proposeSavingsDeposit` o `proposeSavingsWithdrawal` validen correctamente, el sistema debe devolver un resumen en español y un **`pendingOperationId`** único con los datos **congelados** de la operación.
- **Criterio EARS:** Toda operación pendiente debe **expirar a los 15 minutos** desde su creación; al expirar, `confirmWrite` debe rechazar con mensaje en español indicando que debe generarse una nueva propuesta.
- **Criterio EARS:** En el MVP, cada usuario puede tener **como máximo una operación pendiente activa**; al crear una nueva propuesta, la pendiente anterior debe invalidarse automáticamente.
- **Criterio EARS:** La **única** forma de persistir una escritura vía MCP es invocar **`confirmWrite`** con un `pendingOperationId` válido y no expirado; el servidor **no** debe interpretar texto libre del chat como confirmación.
- **Criterio EARS:** Cuando `confirmWrite` reciba un `pendingOperationId` válido, el sistema debe persistir **exactamente** los datos congelados en esa operación pendiente, revalidando saldo (retiros), existencia de entidades y vigencia de la credencial MCP (OAuth o token personal).
- **Criterio EARS:** Si la revalidación en `confirmWrite` falla (p. ej. saldo insuficiente, token expirado, entidad eliminada), el sistema debe rechazar **sin** persistir e indicar que debe generarse una nueva propuesta.
- **Criterio EARS:** Cuando `confirmWrite` se invoque más de una vez con el mismo `pendingOperationId` ya consumido, el sistema debe responder **éxito idempotente** sin crear registros duplicados.
- **Criterio EARS:** Las herramientas de solo lectura no requieren `confirmWrite`.

**RF-5 — Depósitos y retiros de ahorro vía MCP** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario solicite depósito o retiro, el asistente debe invocar `proposeSavingsDeposit` o `proposeSavingsWithdrawal` sobre una **wallet existente**, identificada por **nombre exacto** (comparación **case-insensitive**, sin espacios al inicio/fin).
- **Criterio EARS:** Cuando el nombre de wallet no exista, no coincida tras normalización o sea ambiguo, el sistema debe rechazar, **listar las wallets** de la cuenta y no crear operación pendiente.
- **Criterio EARS:** Los depósitos y retiros vía MCP **no** requieren categoría ni forma de pago (sin vinculación al flujo mensual).
- **Criterio EARS:** Cuando el saldo sea insuficiente para un retiro, el sistema debe rechazar en `propose*` o en `confirmWrite` según corresponda, con el mismo criterio que la aplicación web.
- **Criterio EARS:** El sistema **no** debe crear movimientos mensuales, ofrecer vinculación, transferencias entre wallets ni creación de wallets vía MCP.
- **Criterio EARS:** Las propuestas válidas deben seguir RF-4 antes de persistir.

**RF-6 — Consulta de movimientos del flujo mensual** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario invoque `listMovements`, el sistema debe devolver únicamente registros de **ingresos y egresos del flujo mensual** (`Movement`) de su cuenta; **no** debe incluir transacciones de wallets de ahorro.
- **Criterio EARS:** El sistema debe devolver como máximo los **últimos 20**, ordenados por **fecha descendente** y, en empate, **`id` descendente**.
- **Criterio EARS:** Cada ítem debe incluir al menos: tipo, monto, moneda, categoría, fecha y detalle si existe.
- **Criterio EARS:** Si existen más de 20 movimientos, el sistema debe informar en español que la respuesta está acotada.
- **Criterio EARS:** El sistema **no** debe ofrecer filtros ni paginación avanzada en el MVP.
- **Criterio EARS:** Si no hay movimientos mensuales, debe devolver lista vacía con mensaje informativo.

**RF-7 — Resumen del mes en curso vía MCP** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario invoque `getMonthlySummary` sin otro período, el sistema debe calcular agregados del **mes calendario en curso en UTC**.
- **Criterio EARS:** Cuando solicite otro mes o año, el sistema debe informar que está fuera del MVP y ofrecer solo el mes en curso (UTC).
- **Criterio EARS:** La respuesta debe incluir: total ingresos, total egresos, balance y gastos por categoría, en **ARS** según la **conversión del flujo mensual de spec 002 (RF-4 Entrega 1)**.
- **Criterio EARS:** El sistema debe informar en la respuesta que el período usa **mes calendario UTC** (puede diferir del mes local del usuario).
- **Criterio EARS:** Si las cotizaciones no están disponibles (spec 002), debe informar en español y **no** mostrar totales ARS parciales.
- **Criterio EARS:** El resumen por defecto **no** incluye total ahorrado, presupuestos ni histórico anual.

**RF-8 — Mensajes en español** `ENTREGABLE FASE 2`
- **Criterio EARS:** Errores de validación, alcance, expiración de pendientes y fallos de conversión deben devolverse en **español** comprensible.
- **Criterio EARS:** Operaciones exitosas deben confirmar en español qué se registró o devolvió.

**RF-9 — Total ahorrado bajo demanda** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando el usuario invoque `getSavingsTotal`, el sistema debe devolver el total consolidado en ARS con la lógica de suma de wallets de spec 002 (RF-13 Entrega 2).
- **Criterio EARS:** El sistema debe **ignorar** la preferencia `showSavingsTotalOnDashboard`; la tool siempre puede devolver el total bajo demanda.
- **Criterio EARS:** Si el usuario no tiene wallets o todas están vacías, debe devolver **0 ARS** cuando la conversión esté disponible.
- **Criterio EARS:** Si la conversión no está disponible, debe informar en español y no mostrar total parcial.
- **Criterio EARS:** `getSavingsTotal` no debe mezclarse automáticamente con `getMonthlySummary`.

**RF-10 — Conexiones de IA en la app web** `ENTREGABLE FASE 2` · **ampliado Entrega 2.1**

- **Criterio EARS:** Cuando un usuario autenticado acceda a **Conexiones de IA**, el sistema debe listar **todas** las credenciales MCP activas de su cuenta: autorizaciones OAuth (cliente/etiqueta, fecha) **y** tokens de acceso personal (etiqueta, fecha, últimos 4 caracteres del prefijo).
- **Criterio EARS:** Cuando el usuario revoque cualquier ítem desde esa pantalla, el sistema debe invalidar el acceso de inmediato (coherente con RF-2).
- **Criterio EARS:** La pantalla debe incluir un **asistente de conexión** (wizard o secciones guiadas) en español, responsive y accesible (principio 6: `.tsx` + `front/src/types/`).

#### Asistente de conexión (Entrega 2.1 — obligatorio)

- **Criterio EARS:** El asistente debe ofrecer al menos **dos caminos** visibles: **«Conectar con OAuth»** (recomendado) y **«Usar token de acceso»** (modo simple).
- **Criterio EARS:** En el camino OAuth, el usuario elige cliente (Cursor, ChatGPT, Claude Desktop, OpenCode) y pulsa **Conectar**; el sistema abre el consent **con sesión web ya activa** (sin depender de `?next=` roto en el login).
- **Criterio EARS:** Tras OAuth exitoso, el asistente muestra **éxito** + pasos finales en el cliente (p. ej. «Volvé a Cursor y activá el servidor MCP») + bloque copiable de configuración cuando aplique.
- **Criterio EARS:** En el camino token, el usuario ingresa una **etiqueta** (p. ej. «Notebook Cursor»), genera el token, lo copia **una vez** y ve un ejemplo de `mcp.json` con `headers.Authorization: Bearer <token>`.
- **Criterio EARS:** El asistente debe incluir sección **«Probar conexión»** con texto guía (p. ej. pedir `listMovements` en el chat) y enlace a soporte/FAQ de errores frecuentes.
- **Criterio EARS:** El asistente **no** almacena ni vuelve a mostrar secretos completos tras la creación; solo revocación y metadatos.

**HU-8 (ampliada):** Como usuario, quiero conectar y gestionar mis clientes de IA desde un solo lugar, sin ser experto en OAuth ni en archivos de configuración.

**RF-12 — Token de acceso personal (PAT)** `ENTREGABLE 2.1`
- **Criterio EARS:** Cuando un usuario autenticado en la web cree un token, el sistema debe generar un secreto opaco, almacenar solo su hash, asociarlo a `idUser` y devolver el valor **una sola vez** en la respuesta.
- **Criterio EARS:** Cada token debe tener **etiqueta** obligatoria (máx. 64 caracteres) definida por el usuario para identificarlo en la lista.
- **Criterio EARS:** El sistema debe permitir como máximo **5 tokens personales activos** por usuario; al intentar crear un sexto, debe rechazar con mensaje en español sugiriendo revocar uno existente.
- **Criterio EARS:** Un Bearer PAT válido debe autorizar las mismas tools MCP que un access token OAuth (mismo middleware de tenancy).
- **Criterio EARS:** La revocación de un PAT debe ser inmediata y visible en Conexiones de IA.
- **Criterio EARS (seguridad):** Los PAT **no** deben usarse en URLs, logs ni mensajes al modelo; solo header `Authorization: Bearer`.
- **Criterio EARS (opcional MVP 2.1):** ~~fecha de expiración configurable~~ **Descartado en 2.1:** los PAT no expiran; solo revocación manual desde Conexiones de IA.

**API (referencia Entrega 2.1):**
- `POST /v1/mcp/personal-access-tokens` — crear (JWT web) → `{ token, label, prefix, createdAt }` (token completo solo aquí).
- `GET /v1/mcp/personal-access-tokens` — listar metadatos (sin secreto).
- `DELETE /v1/mcp/personal-access-tokens/:id` — revocar.
- `GET /v1/mcp/setup` — URLs públicas + `client_id` + ejemplos por cliente (para el asistente UI).

**RF-11 — Trazabilidad de canal (`sourceChannel`)** `ENTREGABLE FASE 2`
- **Criterio EARS:** Toda escritura vía `confirmWrite` debe persistir `sourceChannel: mcp` en **Movement** (ingresos/egresos) y **WalletTransaction** (depósitos/retiros).
- **Criterio EARS:** Toda escritura desde la app web debe persistir `sourceChannel: web` (valor por defecto en registros históricos tras migración).
- **Criterio EARS:** El cambio de esquema debe realizarse **solo** mediante migraciones versionadas (constitución, principio 5).

## Requisitos no funcionales

**RNF-1 — Seguridad**
- Transporte cifrado entre cliente de IA y Finance Tracking.
- Tokens OAuth, PAT y secretos no deben aparecer en logs ni en payloads destinados al modelo.
- Alcance mínimo necesario para las tools del MVP (`mcp:tools`).
- PAT: mostrar secreto completo solo en creación; hash en BD; revocación inmediata.

**RNF-2 — Trazabilidad**
- `sourceChannel` obligatorio en Movement y WalletTransaction (RF-11).
- No se exige en MVP registrar cliente de IA ni ID de conversación.

**RNF-3 — Coherencia con Fase 1**
- Validación, conversión y tenancy reutilizan servicios existentes; la capa MCP solo orquesta.

**RNF-4 — Compatibilidad MCP y QA**
- Protocolo MCP estándar sin adaptaciones propietarias por cliente en MVP.
- QA obligatorio: **ChatGPT**, **Claude Desktop**, **Cursor**, **OpenCode**.
- Demás clientes MCP (p. ej. **Gemini**): **best effort**.

**RNF-5 — Disponibilidad e idempotencia**
- Backend no disponible → fallo claro en español, sin datos obsoletos.
- Reintentos de `confirmWrite` con el mismo `pendingOperationId` no deben duplicar registros.

**RNF-6 — Tests**
- Cobertura automatizada de: validación, flujo propose/confirm, expiración 15 min, una pendiente por usuario, idempotencia, tenancy, `sourceChannel` y rechazos de alcance.
- QA manual en los cuatro clientes oficiales según checklist de criterios de finalización.

**RNF-7 — Conector Grok y límites del transporte MCP**
- **Criterio EARS:** Cuando el usuario conecte Grok, el asistente en Conexiones de IA debe mostrar la URL pública de `/v1/mcp` y el header `Authorization: Bearer ft_pat_…`, y no debe pedir OAuth ni un header `X-API-Key`.
- **Criterio EARS:** Cuando un mismo Bearer supere 60 solicitudes en 60 segundos sobre `GET` o `POST /v1/mcp`, el sistema debe responder `429` con mensaje en español y header `Retry-After`, sin ejecutar la tool.
- **Criterio EARS:** Cuando el cuerpo de `POST /v1/mcp` supere 64 KB, el sistema debe responder `413` con mensaje en español y no procesar el mensaje.

## Casos límite

| Caso | Comportamiento esperado |
|------|-------------------------|
| Token OAuth expirado en cualquier tool | Rechazo; volver a autenticarse |
| Token expira entre `propose*` y `confirmWrite` | `confirmWrite` rechaza; nueva propuesta tras re-auth |
| `confirmWrite` tras expiración de 15 min | Rechazo “operación expirada”; nueva propuesta |
| Segunda `confirmWrite` mismo `pendingOperationId` | Éxito idempotente; un solo registro |
| Nueva propuesta con pendiente activa | Invalida la anterior |
| Saldo insuficiente al confirmar retiro | Rechazo en `confirmWrite`; nueva propuesta |
| Escritura concurrente MCP + web que agota saldo | Revalidación en `confirmWrite`; rechazo si ya no alcanza |
| Categoría/forma de pago/wallet ambigua | Rechazo + listado de opciones; sin pendiente |
| Usuario sin categorías o formas de pago | Rechazo con mensaje para configurar en la app |
| Usuario sin wallets intenta depósito/retiro | Rechazo + listado vacío |
| `listMovements` sin movimientos mensuales | Lista vacía informativa |
| Solo transacciones de ahorro, sin movimientos mensuales | `listMovements` vacío; `getSavingsTotal` independiente |
| Más de 20 movimientos mensuales | 20 más recientes + aviso |
| Resumen mes UTC vs percepción local del usuario | Respuesta indica uso de UTC (RF-7) |
| Cotización no disponible | Sin totales ARS en resumen o ahorros |
| Revocación OAuth o PAT con pendiente activa | Pendiente descartada; `confirmWrite` falla |
| PAT revocado o expirado | 401 en MCP; mensaje para generar nuevo token en la web |
| Usuario pierde token PAT (no lo copió) | Debe revocar y crear uno nuevo; no hay recuperación del secreto |
| Error de persistencia tras `confirmWrite` válido | Reintento idempotente si ya persistió; si no, error claro |
| `getSavingsTotal` sin wallets | 0 ARS si conversión OK |
| Usuario pide resumen y ahorros en un mensaje | Dos tools independientes; el asistente compone la respuesta |

## Fuera de alcance

Lo que la spec 006 retoma (meses pasados, filtros, histórico, presupuestos de lectura, movimientos de ahorro, registro dinámico de clientes OAuth) deja de estar excluido. El resto de esta sección sigue vigente.

### Canal y autenticación
- Chat o asistente de IA embebido en la web.
- Tokens compartidos entre usuarios o credenciales globales de sistema.
- Acceso anónimo al servidor MCP.

### Operaciones vía MCP (MVP)
- Editar o eliminar registros existentes.
- Crear/renombrar/eliminar wallets.
- Transferencias y vinculación al flujo mensual.
- Crear o editar categorías, formas de pago o presupuestos.
- Proyecciones.
- Total ahorrado automático en `getMonthlySummary`.

### Producto y gobernanza
- Soporte oficial garantizado fuera de los cuatro clientes de QA.
- Administración de catálogos por usuarios finales.

## Criterios de finalización

### Fase 2.0 (MVP técnico — base implementada)

1. Servidor MCP y catálogo de tools operativos.
2. OAuth MCP (mecanismo A) con discovery `/.well-known/oauth-authorization-server`.
3. Escrituras solo vía `propose*` + `confirmWrite`; TTL 15 min; idempotencia.
4. `sourceChannel`, tenancy, tests automatizados en verde.
5. Pantalla Conexiones de IA con listado y revocación OAuth.

### Fase 2.1 (conexión accesible — implementada)

6. **Asistente de conexión** en `/ai-connections` (RF-10 ampliado): OAuth desde web (B) + generación PAT (C) + sección «Probar conexión».
7. **Tokens de acceso personal** (RF-12): CRUD web, middleware MCP unificado, máx. 5 activos.
8. **Login web** soporta retorno post-OAuth (`?next=`) para el camino B.
9. `GET /v1/mcp/setup` y documentación API actualizada.
10. QA: contratos verificados por `mcpQaSmoke.test.js` + suite automatizada; checklist manual para clientes reales en `qa-checklist.md`.
11. QA manual OAuth (A) en los cuatro clientes oficiales: checklist documentado; ejecutar en dispositivo antes de release.
12. `plan.md`, `tasks.md` (Entrega 2.1) y **issue #2** cerrables tras QA en cliente real.

## Decisiones resueltas (registro)

| Tema | Decisión | Fuente |
|------|----------|--------|
| Canal | Clientes externos MCP; sin chat in-app | QA r1 — 1A |
| Auth (2.0) | OAuth desde cliente externo | QA r1 — 2B |
| **Auth (2.1)** | **Tres caminos: OAuth cliente (A), OAuth web (B recomendado), PAT Bearer (C simple)** | **Feedback QA local + UX básica** |
| **UI conexión (2.1)** | **Asistente web en Conexiones de IA; no solo listado/revocar** | **Feedback QA local** |
| **PAT (2.1)** | **Máx. 5 por usuario; hash; revocable; Bearer en header** | **Feedback UX** |
| Tools MVP | Escritura + lectura (incl. total ahorrado bajo demanda) | QA r1 — 3B |
| Ahorros MCP | Depósito/retiro en wallet existente; sin vínculo ni transferencias | QA r1 — 4A |
| Escrituras | Resumen + confirmación obligatoria | QA r1 — 5B |
| Resumen mensual | Mes en curso; ingresos, egresos, balance, gastos por categoría en ARS | QA r1 — 6A |
| Zona horaria resumen | UTC | QA r2 — 1C |
| Listado movimientos | 20 últimos, sin filtros; solo flujo mensual | QA r2 — 2C + QA r3 |
| Total ahorrado | Bajo demanda; no en resumen por defecto | QA r2 — 3C |
| Wallet ambigua | Rechazar y listar; nombre exacto case-insensitive | QA r2 — 5A + QA r3 |
| Idempotencia | Estricta por `pendingOperationId` | QA r2 — 6A |
| Clientes QA | ChatGPT, Claude Desktop, Cursor, OpenCode; Gemini best effort | QA r2 — 7 + QA r3 |
| Auditoría | `sourceChannel` en Movement y WalletTransaction | QA r2 — 8A + QA r3 |
| Issue | GitHub #2 | QA r2 — 9b |
| Confirmación | Solo `confirmWrite`; no texto libre en servidor | QA r3 — 1 |
| Categoría ingreso/egreso MCP | Obligatoria | QA r3 — 2 |
| Pendientes simultáneas | Máximo 1 por usuario en MVP | QA r3 — 3 |
| UI revocación | Pantalla Conexiones de IA en web | QA r3 — 4 |
| TTL pendiente | 15 minutos | QA r3 — 5 |
| JWT vs OAuth | Sesiones independientes | QA r3 |
| `getSavingsTotal` | Ignora preferencia dashboard; 0 ARS sin wallets | QA r3 |

| **PAT expiración (2.1)** | **Sin expiración; solo revocación manual** | Decisión producto 2026-08-29 |
| **OAuth éxito (2.1)** | **Página front `/ai-connections/success` (`.tsx`)** | Decisión producto 2026-08-29 |

## Dudas abiertas

_Ninguna bloqueante para Entrega 2.1. Ver [plan.md](./plan.md) §10 y [tasks.md](./tasks.md) Bloques P–S._

_Diferidas resueltas en [plan.md](./plan.md) (2.0): proveedor OAuth, scopes, tokens hasheados, SDK MCP, contratos JSON._

## Documentos de esta spec

| Documento | Estado | Contenido |
|-----------|--------|-----------|
| `spec.md` (este archivo) | `ACTIVA` | Requisitos Fase 2 — MCP |
| `plan.md` | `ACTIVA` | Plan técnico Fase 2 — MCP, OAuth, datos, tests |
| `tasks.md` | `ACTIVA` | Tareas 2.0 (T-00…T-51) + Entrega 2.1 (T-52…T-67) |

## Conformidad constitucional

| Principio | Aplicación en Fase 2 |
|-----------|---------------------|
| **1. Stack fijo** | Dependencias MCP/OAuth en spec/plan antes de implementar |
| **2. Spec primero** | 003 activa para Fase 2; contratos en `plan.md` y API |
| **3. Lógica separada** | Pendientes, validación e idempotencia en servicios; MCP orquesta |
| **4. Tests** | Automatizados en servidor + QA manual en 4 clientes |
| **5. Migraciones** | `sourceChannel`, tokens OAuth solo vía migraciones |
| **6. Tipado** | Conexiones de IA en `.tsx` + `front/src/types/` |
