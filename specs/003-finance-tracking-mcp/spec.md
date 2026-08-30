# Spec 003 — Finance Tracking: Fase 2 (Integración MCP con asistentes de IA)

> **Estado:** `ACTIVA` — spec activa para toda implementación de Fase 2
> **Gobernanza:** [specs/README.md](../README.md)
> **Fundación:** [spec 001](../001-finance-tracking/spec.md) (Fase 0) · [spec 002](../002-finance-tracking-multimoney/spec.md) (Fase 1 — referencia)
> **Issues:** [#2](https://github.com/Frangia22/Control-de-gastos/issues/2) — integración MCP con asistentes de IA

## Contexto y objetivo

Finance Tracking permite a usuarios registrados gestionar ingresos, egresos y ahorros en múltiples monedas, con reportes del flujo mensual convertidos a ARS y wallets de ahorro con depósitos y retiros. Hoy toda interacción ocurre exclusivamente a través de la interfaz web de la aplicación.

**Objetivo de esta spec:** permitir que usuarios conecten **clientes externos de IA** compatibles con MCP a su cuenta de Finance Tracking, de modo que puedan **consultar** su situación financiera y **registrar** operaciones mediante herramientas (tools) expuestas por un servidor MCP, sin abandonar la conversación con su asistente preferido.

**Por qué ahora:** muchos usuarios ya centralizan tareas cotidianas en asistentes de IA. Registrar un gasto o pedir un resumen del mes desde el chat reduce fricción frente a abrir la app, copiar datos y navegar formularios. La Fase 1 cerró el modelo de dominio (monedas, ahorros, conversión); la Fase 2 extiende el **canal de acceso** manteniendo las mismas reglas de negocio, aislamiento por usuario y mensajes en español.

**Principio rector:** el servidor MCP es un **canal de acceso alternativo** a capacidades ya definidas en Fase 0–1. No altera reglas financieras salvo extensiones de **trazabilidad** (`sourceChannel`) y las salvaguardas propias del canal IA (OAuth, flujo en dos pasos, límites del MVP).

**Clientes de IA:** ChatGPT, Claude Desktop, Cursor y OpenCode son los clientes con **soporte oficial en QA** del MVP. Otros clientes compatibles con MCP (p. ej. Gemini) se consideran **best effort**.

### Alcance del MVP de Fase 2

| Incluido | Excluido del MVP (ver [Fuera de alcance](#fuera-de-alcance)) |
|----------|----------------------------------------------------------------|
| Conexión desde clientes externos de IA vía MCP | Chat integrado dentro de la app web |
| Autenticación OAuth (tokens MCP separados del JWT web) | Tokens personales / claves API copiables |
| Escritura en **dos pasos**: `propose*` + `confirmWrite` | Persistencia directa sin `confirmWrite` |
| Registrar ingresos y egresos (categoría **obligatoria** vía MCP) | Editar o eliminar movimientos vía MCP |
| Registrar depósitos y retiros en wallets **existentes** | Crear wallets, transferencias, vinculación al flujo mensual vía MCP |
| Consultar **últimos 20 movimientos del flujo mensual** | Consulta de transacciones de ahorro; filtros por fecha/tipo/categoría |
| Resumen del **mes calendario en curso (UTC)** en ARS | Resumen de meses distintos al calendario en curso |
| Total ahorrado **bajo demanda** | Total ahorrado en resumen por defecto |
| Pantalla web **Conexiones de IA** (revocar OAuth) | Gestión avanzada de permisos OAuth |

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
| **Usuario registrado** | Persona con cuenta en Finance Tracking. Conecta un cliente de IA externo vía OAuth, consulta datos de **su** cuenta y confirma escrituras invocando `confirmWrite`. Revoca accesos desde la pantalla Conexiones de IA. |
| **Mantenedor** | Despliega y opera el servidor MCP y el flujo OAuth. No accede a datos financieros de usuarios finales salvo mecanismos de soporte existentes. |

### Aislamiento, herencia y autenticación

- Toda operación vía MCP se ejecuta en el contexto de **un único usuario autenticado** (RF-17 spec 001 / RF-14 spec 002).
- Monedas, montos, conversión ARS y reglas de wallets se heredan de la spec 002.
- **JWT (app web)** y **tokens OAuth (MCP)** son mecanismos **independientes**: una sesión web activa no autoriza MCP ni viceversa.
- Los depósitos y retiros vía MCP **no** crean movimientos en el flujo mensual ni permiten vinculación (restricción de **canal**, no de dominio Fase 1).

## Historias de usuario

- **HU-1:** Como usuario, quiero conectar un cliente de IA compatible a mi cuenta mediante OAuth, para no copiar claves y revocar el acceso cuando quiera.
- **HU-2:** Como usuario, quiero pedirle a mi asistente que registre un ingreso o egreso en lenguaje natural, para cargar movimientos sin abrir la app.
- **HU-3:** Como usuario, quiero ver un resumen de la operación y confirmarla con `confirmWrite`, para evitar que el asistente guarde datos incorrectos.
- **HU-4:** Como usuario, quiero registrar un depósito o retiro en una wallet existente, para actualizar ahorros desde el chat.
- **HU-5:** Como usuario, quiero consultar mis últimos movimientos del flujo mensual, para verificar cargas recientes.
- **HU-6:** Como usuario, quiero pedir un resumen del mes en curso (UTC) en ARS, para entender mi situación sin abrir el dashboard.
- **HU-7:** Como usuario, quiero pedir aparte el total ahorrado, sin mezclarlo con el resumen mensual por defecto.
- **HU-8:** Como usuario, quiero ver y revocar conexiones de IA activas desde la app web, para controlar qué clientes acceden a mi cuenta.

## Requisitos funcionales

**RF-1 — Servidor MCP para clientes externos** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un cliente de IA compatible con MCP se conecte, el sistema debe exponer las herramientas del [catálogo MVP](#catálogo-de-herramientas-mcp-mvp).
- **Criterio EARS:** Cuando un usuario invoque herramientas sin token OAuth MCP válido, el sistema debe rechazar la operación e indicar que debe completar el flujo OAuth.
- **Criterio EARS:** El sistema **no** debe ofrecer chat o asistente integrado en la web como sustituto del canal MCP.

**RF-2 — Autenticación OAuth** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario inicie conexión desde un cliente externo, el sistema debe guiarlo por OAuth (redirección, consentimiento explícito, retorno al cliente) tras autenticarse en Finance Tracking.
- **Criterio EARS:** Cuando el usuario otorgue consentimiento, el sistema debe emitir credenciales **MCP propias** asociadas únicamente a su cuenta.
- **Criterio EARS:** Cuando el usuario deniegue consentimiento o falle la autenticación, el sistema debe informar en español y no exponer herramientas ni datos.
- **Criterio EARS:** Cuando el usuario revoque una autorización, el sistema debe invalidar de inmediato los tokens MCP asociados y descartar cualquier operación pendiente de confirmación ligada a esa sesión.
- **Criterio EARS:** El sistema **no** debe usar tokens personales copiables como mecanismo principal de autenticación MCP en el MVP.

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
- **Criterio EARS:** Cuando `confirmWrite` reciba un `pendingOperationId` válido, el sistema debe persistir **exactamente** los datos congelados en esa operación pendiente, revalidando saldo (retiros), existencia de entidades y vigencia del token OAuth.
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

**RF-10 — Gestión de conexiones de IA en la app web** `ENTREGABLE FASE 2`
- **Criterio EARS:** Cuando un usuario autenticado en la web acceda a **Conexiones de IA**, el sistema debe listar las autorizaciones OAuth MCP activas de su cuenta (cliente o etiqueta, fecha de conexión).
- **Criterio EARS:** Cuando el usuario revoque una conexión desde esa pantalla, el sistema debe invalidar los tokens asociados de inmediato (coherente con RF-2).
- **Criterio EARS:** La pantalla es **gestión de acceso**, no un chat; cumple principio 6 (nueva UI en `.tsx` con tipos en `front/src/types/`).

**RF-11 — Trazabilidad de canal (`sourceChannel`)** `ENTREGABLE FASE 2`
- **Criterio EARS:** Toda escritura vía `confirmWrite` debe persistir `sourceChannel: mcp` en **Movement** (ingresos/egresos) y **WalletTransaction** (depósitos/retiros).
- **Criterio EARS:** Toda escritura desde la app web debe persistir `sourceChannel: web` (valor por defecto en registros históricos tras migración).
- **Criterio EARS:** El cambio de esquema debe realizarse **solo** mediante migraciones versionadas (constitución, principio 5).

## Requisitos no funcionales

**RNF-1 — Seguridad**
- Transporte cifrado entre cliente de IA y Finance Tracking.
- Tokens OAuth y secretos no deben aparecer en logs ni en payloads destinados al modelo.
- Alcance OAuth mínimo necesario para las tools del MVP.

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
| Revocación OAuth con pendiente activa | Pendiente descartada; `confirmWrite` falla |
| Error de persistencia tras `confirmWrite` válido | Reintento idempotente si ya persistió; si no, error claro |
| `getSavingsTotal` sin wallets | 0 ARS si conversión OK |
| Usuario pide resumen y ahorros en un mensaje | Dos tools independientes; el asistente compone la respuesta |

## Fuera de alcance

### Canal y autenticación
- Chat o asistente de IA embebido en la web.
- API keys copiables como auth principal.
- Acceso anónimo al servidor MCP.

### Operaciones vía MCP (MVP)
- Editar o eliminar registros existentes.
- Crear/renombrar/eliminar wallets.
- Transferencias y vinculación al flujo mensual.
- Gestión de categorías, formas de pago o presupuestos.
- `listMovements` sobre transacciones de ahorro.
- Resumen de meses distintos al actual (UTC).
- Filtros o paginación avanzada en movimientos.
- Histórico anual, presupuestos, proyecciones.
- Total ahorrado automático en `getMonthlySummary`.

### Producto y gobernanza
- Soporte oficial garantizado fuera de los cuatro clientes de QA.
- Administración de catálogos por usuarios finales.

## Criterios de finalización

La Fase 2 se considera completa cuando:

1. OAuth MCP operativo; tokens independientes del JWT web.
2. Catálogo de tools MVP implementado y documentado.
3. Escrituras **solo** vía `propose*` + `confirmWrite`; TTL 15 min; una pendiente por usuario; idempotencia verificada.
4. Ingresos/egresos exigen categoría y forma de pago; ahorros sin vinculación mensual.
5. `listMovements` limitado a flujo mensual (20, fecha/`id` DESC).
6. `getMonthlySummary` (UTC) y `getSavingsTotal` bajo demanda cumplen RF-7 y RF-9.
7. Pantalla **Conexiones de IA** permite revocar accesos (RF-10).
8. `sourceChannel` en Movement y WalletTransaction vía migración (RF-11).
9. Tenancy y mensajes en español verificados.
10. Tests automatizados del servidor MCP en verde.
11. QA manual exitoso en ChatGPT, Claude Desktop, Cursor y OpenCode.
12. `plan.md`, API doc y **issue #2** cerrables.

## Decisiones resueltas (registro)

| Tema | Decisión | Fuente |
|------|----------|--------|
| Canal | Clientes externos MCP; sin chat in-app | QA r1 — 1A |
| Auth | OAuth en cliente de IA | QA r1 — 2B |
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

## Dudas abiertas

_Diferidas resueltas en este [plan.md](./plan.md): proveedor OAuth (implementación propia Authorization Code + PKCE), scopes (`mcp:tools`), tokens opacos hasheados en MySQL, servidor MCP montado en Express con `@modelcontextprotocol/sdk`, contratos JSON por tool en §2.3._

## Documentos de esta spec

| Documento | Estado | Contenido |
|-----------|--------|-----------|
| `spec.md` (este archivo) | `ACTIVA` | Requisitos Fase 2 — MCP |
| `plan.md` | `ACTIVA` | Plan técnico Fase 2 — MCP, OAuth, datos, tests |
| `tasks.md` | `ACTIVA` | Tareas de implementación Fase 2 (52 ítems) |

## Conformidad constitucional

| Principio | Aplicación en Fase 2 |
|-----------|---------------------|
| **1. Stack fijo** | Dependencias MCP/OAuth en spec/plan antes de implementar |
| **2. Spec primero** | 003 activa para Fase 2; contratos en `plan.md` y API |
| **3. Lógica separada** | Pendientes, validación e idempotencia en servicios; MCP orquesta |
| **4. Tests** | Automatizados en servidor + QA manual en 4 clientes |
| **5. Migraciones** | `sourceChannel`, tokens OAuth solo vía migraciones |
| **6. Tipado** | Conexiones de IA en `.tsx` + `front/src/types/` |
