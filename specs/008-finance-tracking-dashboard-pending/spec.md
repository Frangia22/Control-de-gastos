# Spec 008 — Finance Tracking: Dashboard con «Por pagar» (mobile-first)

> **Estado:** `ACTIVA` — extiende la fase de UI/UX
> **Gobernanza:** [specs/README.md](../README.md)
> **Base:** [spec 004](../004-finance-tracking-ui-ux/spec.md) (UI, UX y A11y) · [spec 002](../002-finance-tracking-multimoney/spec.md) (monedas y conversión a ARS)
> **No reemplaza** la spec 004. Agrega un bloque nuevo al Dashboard y rehace su estado de carga.

## Documentos de esta spec

| Documento | Contenido |
|-----------|-----------|
| [plan.md](./plan.md) | Hallazgos del código, contrato del endpoint, módulos y tests |
| [tasks.md](./tasks.md) | Tareas en orden de dependencia, para implementar con Grok build |

## Contexto y objetivo

Hoy el usuario tiene que entrar a la página de egresos para saber si le queda algo por pagar. El Dashboard recibe `status` por movimiento pero no lo muestra, y solo trae los últimos 5 egresos, así que un pendiente más viejo es invisible. Además `SkeletonDashboard.jsx` describe un dashboard que ya no existe.

**Objetivo:** que al abrir el Dashboard, desde el celular, el usuario sepa en un vistazo si debe algo y cuánto, sin importar de qué mes sea la deuda, y llegue a pagarlo en un toque.

**Principio rector:** mobile-first. Se diseña para 375 px, una mano, conexión lenta; desktop es una ampliación. Sin dependencias nuevas. Sin endpoints nuevos: se extiende el existente.

## Alcance

| Incluido | Fuera de alcance |
|----------|------------------|
| Filtro `status=pending` en `GET /v1/movements`, con resumen agregado | Endpoint nuevo para pendientes |
| Bloque «Por pagar» en el Dashboard | Marcar como pagado desde el Dashboard |
| Badge de estado en los egresos recientes | Notificaciones o recordatorios de vencimiento |
| Skeleton del Dashboard rehecho | Cambios al MCP |
| Ajustes de A11y del Dashboard (RF-6) | Rediseño de las demás páginas |
| Documentación en `back/API_DOCUMENTATION.md` | Fecha de vencimiento propia del gasto (ver A-1) |

## Historias de usuario

- **HU-1:** Como usuario, quiero ver al abrir la app cuánto debo en total, aunque sea de meses anteriores.
- **HU-2:** Como usuario, quiero tocar ese bloque y ver mis egresos pendientes.
- **HU-3:** Como usuario con lector de pantalla, quiero que ese estado se anuncie con texto y no solo con color.
- **HU-4:** Como usuario con conexión lenta, quiero un estado de carga que no salte cuando llegan los datos.

## Requisitos funcionales

### RF-1 — Filtro `status` en `GET /v1/movements` `ENTREGABLE`

`getAllMovements` acepta `page`, `size`, `search` y `type`. Se agrega `status`.

- **Criterio EARS:** Cuando la petición trae `status=pending`, el sistema debe devolver solo los movimientos del usuario autenticado cuyo `status` sea `Pendiente`, `No pagado` o `0`, de **todos los meses**, ordenados por `date` ascendente (el más antiguo primero).
- **Criterio EARS:** Cuando la petición trae `status=paid`, el sistema debe devolver solo los de `status` `Pagado` o `1`.
- **Criterio EARS:** Cuando `status` trae otro valor, el sistema debe responder `400` con un mensaje en español y no consultar la base.
- **Criterio EARS:** Cuando `status` no viene, la respuesta debe ser idéntica a la actual (forma, orden y filtros).
- **Criterio EARS:** El filtro debe respetar el aislamiento por usuario y combinarse con `type`, `search`, `page` y `size`.

### RF-2 — Resumen agregado `ENTREGABLE`

Para que el total no dependa de la página pedida.

- **Criterio EARS:** Cuando la petición trae `status`, la respuesta debe incluir `summary` con `count` (total filtrado, no de la página), `totalArs`, `oldestDate`, `overdueCount` y `conversionStatus`.
- **Criterio EARS:** El `totalArs` debe convertir cada moneda a ARS con la misma lógica que `movements-total-and-quantity`.
- **Criterio EARS:** Si no hay cotización disponible, `conversionStatus` debe ser `unavailable` y `totalArs` debe ser `null`; nunca `0`.
- **Criterio EARS:** Cuando no hay pendientes, `count` debe ser `0`, `totalArs` `0` y `oldestDate` `null`.

### RF-3 — Bloque «Por pagar» en el Dashboard `ENTREGABLE`

Va inmediatamente debajo del Balance y antes de la grilla de Ingresos, Egresos y Ahorros.

- **Criterio EARS:** Cuando hay pendientes, el bloque debe mostrar el total, la cantidad («3 gastos por pagar») y la fecha del más antiguo.
- **Criterio EARS:** Cuando hay pendientes con fecha anterior a hoy (ver A-1), debe mostrar además «N atrasados» como texto.
- **Criterio EARS:** Cuando no hay pendientes, debe mostrar «Todo al día».
- **Criterio EARS:** Cuando la carga falla, debe mostrar «No pudimos cargar tus pendientes» y un botón «Reintentar». Nunca «Todo al día».
- **Criterio EARS:** Cuando `conversionStatus` es `unavailable`, debe mostrar la cantidad y «No pudimos calcular el total», sin mostrar `$0`.
- **Criterio EARS:** El bloque debe ser un enlace a `/expense` que lleve al usuario a ver sus pendientes (ver Decisiones).
- **Criterio EARS:** Debe mostrar hasta 3 pendientes (detalle, fecha, monto) y un «Ver todos». Los detalles largos deben hacer wrap, no truncarse.

### RF-4 — Estado en los egresos recientes `ENTREGABLE`

- **Criterio EARS:** Cada egreso de «Últimos movimientos» debe mostrar un badge con texto «Pagado» o «Por pagar», además de color.
- **Criterio EARS:** El estado debe normalizarse con una sola función que entienda `Pagado`, `Pendiente`, `No pagado`, `1`, `0` y booleanos, sin usar `Boolean(status)`.

### RF-5 — Skeleton del Dashboard `ENTREGABLE`

- **Criterio EARS:** El skeleton debe replicar la estructura real: Balance, bloque «Por pagar», grilla de tres celdas y dos listas, con alturas fijas para evitar salto de layout.
- **Criterio EARS:** El contenedor debe tener `aria-busy="true"` y un texto accesible «Cargando resumen».
- **Criterio EARS:** Con `prefers-reduced-motion: reduce`, la animación de pulso debe apagarse.
- **Criterio EARS:** `Dashboard.tsx` debe usarlo en lugar del `LoadingSkeleton` genérico de 4 líneas. No debe quedar un segundo skeleton de dashboard desincronizado.

### RF-6 — Ajustes de A11y y UX del Dashboard `ENTREGABLE`

- **Criterio EARS:** El `<h1>` debe describir la página («Resumen de <mes>»); «Balance» pasa a un nivel inferior. El orden de headings no debe saltar niveles.
- **Criterio EARS:** Los deltas respecto al mes anterior deben expresar el sentido en texto («subió» o «bajó») y no depender solo del signo o del color.
- **Criterio EARS:** El gráfico de categorías debe tener una alternativa textual (lista o tabla accesible) con categoría, monto y porcentaje.
- **Criterio EARS:** El aviso «Los listados de abajo son los últimos registrados, aunque sean de otro mes» debe reemplazarse por un texto más claro, con la fecha visible en cada ítem.

## Requisitos no funcionales

- **RNF-1 Mobile-first:** sin scroll horizontal a 375 px; el diseño base es de una columna y los breakpoints amplían.
- **RNF-2 Táctil:** objetivos interactivos de al menos 44 × 44 px (`min-h-touch`), con `focus-visible` visible.
- **RNF-3 Contraste y color:** contraste AA en claro y oscuro; el estado nunca se comunica solo con color.
- **RNF-4 Rendimiento:** el bloque no bloquea el render del Balance; sus datos cargan en paralelo y sin salto de layout.
- **RNF-5 Sin dependencias nuevas** y sin tocar el formato del JSON de movimientos existentes.

## Supuestos

- **A-1 «Atrasado»:** no hay fecha de vencimiento. Aunque existen los textos «Pendiente» y «No pagado», no se les da significado distinto. Se define **atrasado = pendiente cuya `date` es anterior a hoy**. Si se quiere un vencimiento real, requiere una spec nueva con cambio de modelo.
- **A-2 Zona horaria:** «hoy» se calcula en `America/Argentina/Buenos_Aires`.

## Decisiones resueltas

| Decisión | Resolución |
|----------|------------|
| Alcance temporal de «Por pagar» | Todo lo pendiente, sin importar el mes |
| Endpoint | Se extiende `GET /v1/movements` con `status`; no se crea uno nuevo |
| `movements-total-and-quantity` | Descartado: calcula mes actual contra mes anterior, no sirve para «todo lo pendiente» |
| Tipo de `status` | **Texto** en base (`VARCHAR`). Pagado = `Pagado` o `1`; pendiente = `Pendiente`, `No pagado` o `0`; nulo = ninguno. Corrige el supuesto booleano original |
| Orden con `status=pending` | Fecha ascendente. Sin `status`, el orden actual no cambia |

## Criterios de finalización

1. `GET /v1/movements?status=pending` devuelve pendientes de todos los meses con `summary` correcto, y sin `status` no cambia nada.
2. El Dashboard muestra «Por pagar» en sus cuatro estados (con pendientes, todo al día, error, sin cotización).
3. Los egresos recientes muestran el estado en texto.
4. El skeleton replica el layout real y respeta `prefers-reduced-motion`.
5. A 375 px no hay overflow horizontal y se pasa el checklist de [a11y de la spec 004](../004-finance-tracking-ui-ux/a11y-checklist.md).
6. `back/API_DOCUMENTATION.md` documenta `status` y `summary`.
