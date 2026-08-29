# Spec 001 — Finance Tracking: Fase 0 (Fundación)

> **Estado:** `FASE 0 COMPLETA` — referencia histórica; implementación de producto nueva en [spec 002](../002-finance-tracking-multimoney/spec.md)
> **Gobernanza:** [specs/README.md](../README.md)
> **Diseño Fase 1 (histórico):** [phase-1-design.md](./phase-1-design.md) — superseded en alcance Fase 1 por spec 002

## Contexto y objetivo

El proyecto es una aplicación multi-tenant de finanzas personales que permite seguimiento mensual de ingresos y egresos, histórico anual y control de ahorros. Cada usuario accede solo a sus propios datos. El sistema ya está en funcionamiento, pero carece de gobernanza de especificaciones, contratos tipados, tests automatizados y decisiones de diseño cerradas para las próximas funcionalidades.

**Objetivo de esta spec:** establecer la fundación necesaria para que el desarrollo futuro sea predecible, verificable y alineado con la constitución del proyecto.

**Por qué ahora:** sin esta base, cada feature nueva se implementa contra código implícito, sin contratos revisables, sin tests que protejan la lógica de negocio, y con decisiones de dominio abiertas que forzarían retrabajo.

## Usuarios y modelo multi-tenant

| Rol | Descripción |
|-----|-------------|
| **Usuario registrado** | Persona con cuenta en el sistema. Registra sus movimientos financieros, consulta sus reportes y gestiona sus wallets de ahorro. Solo puede ver y modificar sus propios datos. |
| **Desarrollador/mantenedor** | Persona que extiende el sistema. Necesita contratos claros, specs activas y tests para implementar cambios sin romper comportamiento existente. |

### Aislamiento de datos por usuario

El sistema es **multi-tenant**: múltiples usuarios coexisten en la misma instancia, pero cada uno opera en su propio espacio de datos. Un usuario nunca debe ver movimientos, saldos, wallets ni reportes de otro usuario.

| Dato | Ámbito | Descripción |
|------|--------|-------------|
| Movimientos (ingresos/egresos) | Por usuario | Cada movimiento pertenece a un único usuario |
| Wallets de ahorro (instancias) | Por usuario | Cada usuario crea y gestiona sus propias wallets con sus saldos |
| Categorías, presupuestos | Por usuario | Datos financieros propios del usuario |
| Catálogo de monedas | **Compartido** | ARS, USD, EUR (extensible); todos los usuarios seleccionan del mismo catálogo |
| Catálogo de wallets sugeridas | **Compartido** | Takenos, Ripio, Lemon, etc.; todos los usuarios ven las mismas sugerencias al crear una wallet |
| Cotizaciones (API externa) | **Compartido** | Misma fuente de cotización para todos los usuarios al convertir totales |

### Catálogos compartidos vs datos por usuario

- **Catálogo compartido:** define las opciones válidas del sistema (monedas soportadas, wallets predefinidas). Es único para toda la aplicación; agregar una moneda o sugerencia beneficia a todos los usuarios.
- **Instancia por usuario:** cuando un usuario crea una wallet (desde una sugerencia o con nombre custom), obtiene su propia instancia con saldos y movimientos privados. El nombre de wallet es único **dentro de su cuenta**, no a nivel global.
- **Fuera de alcance Fase 0–1:** administración de catálogos por parte de usuarios finales (ej. que un usuario agregue una moneda al catálogo global). La extensión del catálogo es responsabilidad del mantenedor vía migraciones/seeders.

**RF-17 — Aislamiento multi-tenant** `IMPLEMENTADO`
- **Criterio EARS:** Cuando un usuario autenticado consulte o modifique movimientos, wallets, categorías o presupuestos, el sistema debe retornar y operar únicamente sobre los datos asociados a ese usuario.
- **Criterio EARS:** Cuando un usuario intente acceder a datos de otro usuario, el sistema debe denegar el acceso.

**RF-18 — Catálogos compartidos** `PREVISTO`
- **Criterio EARS:** Cuando el sistema necesite listar monedas soportadas, debe obtenerlas de un catálogo compartido único para toda la aplicación.
- **Criterio EARS:** Cuando un usuario cree una wallet, el sistema debe ofrecer sugerencias desde un catálogo compartido de wallets predefinidas, además de la opción de nombre personalizado (instancia privada del usuario).
- **Criterio EARS:** Cuando se agregue una moneda o sugerencia de wallet al catálogo compartido, todos los usuarios deben poder utilizarla sin duplicar la definición por cuenta.

## Historias de usuario

### Gobernanza de especificaciones (#4)

- **HU-1:** Como desarrollador, quiero que exista un proceso documentado de especificación activa, para saber dónde definir contratos antes de escribir código.
- **HU-2:** Como desarrollador, quiero una spec de referencia del dominio de movimientos (ingresos/egresos), para entender el comportamiento vigente sin leer el código fuente.
- **HU-3:** Como desarrollador, quiero que la documentación de la API refleje o derive de la spec activa, para evitar divergencias entre lo documentado y lo implementado.

### Contratos tipados (#5)

- **HU-4:** Como desarrollador, quiero que los componentes y pantallas nuevos usen contratos tipados compartidos, para detectar errores de integración en tiempo de desarrollo sin migrar todo el código existente.

### Tests (#6)

- **HU-10:** Como desarrollador, quiero ejecutar tests automatizados de lógica de negocio y validaciones, para cumplir la constitución y detectar regresiones antes de integrar cambios.

> Las historias de usuario de multi-moneda y ahorros (HU-5 a HU-9) están en [phase-1-design.md](./phase-1-design.md).

## Requisitos funcionales — Entregables Fase 0

### Gobernanza de especificaciones

**RF-1 — Proceso spec primero** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se planifique un cambio que afecte contratos de API, modelos de datos o formatos de intercambio, el sistema de desarrollo debe exigir que la spec activa se actualice antes de implementar el cambio.
- **Criterio EARS:** Cuando exista una spec activa para un dominio, el código vigente marcado como `IMPLEMENTADO` debe ser verificable contra esa spec sin ambigüedades.
- **Criterio EARS:** Cuando un desarrollador consulte las convenciones de gobernanza, el sistema de documentación debe describir el flujo spec → código → API, los estados por requisito y la spec activa vigente según [specs/README.md](../README.md).

**RF-2 — Spec de movimientos como referencia** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando un desarrollador consulte la spec activa de movimientos, el sistema de documentación debe describir las entidades de ingreso y egreso, sus atributos, reglas de validación y comportamiento esperado de las operaciones existentes (crear, listar, filtrar, editar, eliminar).
- **Criterio EARS:** Cuando la spec de movimientos documente el comportamiento vigente, también debe incluir el contrato previsto del atributo de moneda (código de moneda por movimiento) marcado como `PREVISTO` según [phase-1-design.md](./phase-1-design.md), sin reescribir la spec al implementar multi-moneda.
- **Criterio EARS:** Cuando la spec de movimientos defina un contrato, este debe servir como plantilla para futuras specs de dominio.

**RF-3 — Alineación spec ↔ documentación de API** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando un endpoint existente esté cubierto por la spec activa, la documentación de la API debe coincidir con la spec o referenciarla explícitamente como fuente de verdad.
- **Criterio EARS:** Cuando se agregue o modifique un endpoint antes de que exista spec dedicada, la documentación de la API debe actualizarse en el mismo ciclo de cambio.

### Contratos tipados incrementales

**RF-4 — Convivencia tipado / sin tipar** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se cree una página o componente nuevo del front, el sistema de desarrollo debe exigir que se escriba en `.tsx` según constitución (principio 6).
- **Criterio EARS:** Cuando se cree un componente o pantalla nueva, el sistema de desarrollo debe permitir coexistencia con archivos `.jsx` existentes sin exigir migrarlos.
- **Criterio EARS:** Mientras un componente existente no sea modificado, el sistema no debe requerir su conversión a `.tsx`.

**RF-5 — Contratos de dominio compartidos** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se definan contratos tipados de dominio, estos deben residir en `front/src/types/` y cubrir al menos las entidades vigentes de movimiento, categoría, usuario y presupuesto, más los formatos de respuesta de la API que el front consume.
- **Criterio EARS:** Cuando un contrato tipado se actualice por cambio de spec, los componentes `.tsx` nuevos deben poder consumir la versión actualizada.
- **Criterio EARS:** El contrato de movimiento en Fase 0 debe reflejar el comportamiento `IMPLEMENTADO`; el atributo de moneda debe incluirse como `PREVISTO` según [phase-1-design.md](./phase-1-design.md).

### Separación lógica / UI

**RF-14 — Convención lógica separada de UI** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se documente la arquitectura del proyecto, el sistema de documentación debe establecer que las reglas de negocio, cálculos y validaciones residen en `back/services` y `front/services`/`hooks`, y que componentes y rutas solo orquestan y renderizan (constitución, principio 3).
- **Criterio EARS:** Cuando se agreguen tests de referencia en Fase 0, estos deben ubicarse en lógica de negocio (`back/services` o `front/helpers`/`hooks`), no en componentes de presentación.

### Infraestructura de tests

**RF-12 — Ejecución de tests en el monorepo** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando un desarrollador ejecute el comando de tests del proyecto, el sistema debe correr la suite de back y front y reportar resultado unificado (éxito o fallo).
- **Criterio EARS:** Cuando un test falle, el sistema debe indicar qué comportamiento esperado no se cumplió.

**RF-13 — Cobertura mínima de referencia** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se complete la Fase 0, el sistema debe incluir al menos un test de referencia en lógica de negocio del back (cálculo o validación existente) y al menos uno en el front (validación o transformación de datos).
- **Criterio EARS:** En Fase 0, el estándar mínimo es bootstrap de tests + tests de referencia; la regla estricta de merge sin cobertura del comportamiento tocado (constitución, principio 4) aplica a partir de Fase 1.

## Conformidad constitucional

Esta spec acota el alcance de cada principio de `docs/constitution.md` para Fase 0 sin rebajar los principios permanentes.

| Principio | Aplicación en Fase 0 | Verificación |
|-----------|---------------------|--------------|
| **1. Stack fijo** | No se agregan dependencias (TypeScript, test runner, cliente HTTP) sin actualizar la spec activa primero. Las deps de Fase 0 se listan en el plan técnico derivado de esta spec. | Revisión de PR: spec actualizada antes de `package.json` |
| **2. Spec primero** | Cubierto por RF-1, RF-2, RF-3 y [specs/README.md](../README.md). `API_DOCUMENTATION.md` referencia la spec; no duplica contratos. | Existencia de `movements.md` + referencia en API doc |
| **3. Lógica separada de UI** | Cubierto por RF-14. Tests de referencia en services/hooks, no en páginas. | Tests de referencia ubicados en capa de lógica |
| **4. Tests donde importa** | Fase 0: bootstrap + 2 tests de referencia (RF-12, RF-13). Fase 1+: sin merge si fallan tests o falta cobertura del comportamiento tocado. | `pnpm test` pasa en back y front |
| **5. Persistencia por migraciones** | Fase 0 no modifica esquema. Fase 1: todo cambio de esquema (moneda, wallets) solo vía migraciones Sequelize versionadas; nunca a mano en producción. | Declaración en [phase-1-design.md](./phase-1-design.md) |
| **6. Idioma y tipado** | Cubierto por RF-4, RF-5 y RNF-2. Nuevos componentes en `.tsx`; tipos en `front/src/types/`; mensajes al usuario en español; APIs en inglés. | Convención documentada + tipos base creados |

**RF-15 — Dependencias y stack** `ENTREGABLE FASE 0`
- **Criterio EARS:** Cuando se agregue una dependencia nueva al monorepo durante Fase 0, el desarrollador debe actualizar la spec activa antes de modificar `package.json` (constitución, principio 1).

**RF-16 — Persistencia en fases futuras** `PREVISTO`
- **Criterio EARS:** Cuando se implementen entidades nuevas en Fase 1 (moneda en movimientos, wallets de ahorro), el sistema debe crear migraciones Sequelize versionadas y reversibles; nunca modificar esquema a mano en producción (constitución, principio 5).

## Requisitos no funcionales

**RNF-1 — Trazabilidad:** Toda decisión de diseño debe ser rastreable a una issue de fundación (#4, #5, #6 o #7) o a una pregunta resuelta en su elaboración.

**RNF-2 — Idioma:** Los mensajes visibles al usuario deben estar en español; los identificadores técnicos y contratos de API en inglés (según constitución).

**RNF-3 — Verificabilidad:** Cada requisito funcional de Fase 0 debe poder verificarse mediante revisión de documentación, inspección de contratos o ejecución de tests — sin depender de conocimiento tribal del código.

**RNF-4 — Incrementalidad:** La fundación no debe exigir migración masiva del código existente; los cambios deben ser aditivos y compatibles con el sistema en producción personal.

## Casos límite (Fase 0)

| Caso | Comportamiento esperado |
|------|------------------------|
| Modificación de spec activa con código ya desplegado | La spec debe indicar versión o estado (`IMPLEMENTADO` / `PREVISTO`); el código debe actualizarse para coincidir antes de considerarse conforme. |
| Requisito marcado `PREVISTO` en spec de movimientos | No se exige implementación en Fase 0; debe ser verificable como documentado en [phase-1-design.md](./phase-1-design.md). |

> Casos límite de multi-moneda y ahorros: ver [phase-1-design.md](./phase-1-design.md).

## Fuera de alcance (Fase 0)

- Implementación de registro multi-moneda en UI y persistencia (Fase 1, issue #1) — diseño en [phase-1-design.md](./phase-1-design.md).
- Implementación del módulo de ahorros/wallets (Fase 1, issue #3) — diseño en [phase-1-design.md](./phase-1-design.md).
- Integración MCP con LLMs (Fase 2, issue #2).
- Configuración de moneda base por usuario (fase posterior).
- Migración masiva de componentes existentes a contratos tipados.
- Cobertura de tests exhaustiva de todo el código existente.
- Administración de catálogos compartidos (monedas, wallets sugeridas) por usuarios finales; la extensión de catálogos es vía mantenedor (migraciones/seeders).
- Rediseño del modelo de permisos/roles existente (el sistema ya soporta autenticación multi-usuario; Fase 0 no lo modifica).

## Criterios de finalización

La Fase 0 se considera completa cuando:

1. [x] Existe un proceso documentado de specs activas según [specs/README.md](../README.md) y al menos una spec de movimientos revisable sin leer código.
2. [x] La documentación de la API está alineada o referenciada respecto a la spec activa.
3. [x] Los componentes nuevos pueden escribirse con contratos tipados y coexistir con los existentes.
4. [x] Existen contratos tipados de dominio para movimiento, categoría, usuario y presupuesto (moneda como `PREVISTO`).
5. [x] Las decisiones de Fase 1 están documentadas en [phase-1-design.md](./phase-1-design.md) y listas para derivar plan de implementación.
6. [x] `pnpm test` (o equivalente) ejecuta y pasa al menos un test de referencia en back y uno en front.
7. [x] La sección [Conformidad constitucional](#conformidad-constitucional) está completa y cada principio tiene criterio de verificación para Fase 0.

## Documentos de esta spec

| Documento | Estado | Contenido |
|-----------|--------|-----------|
| [specs/README.md](../README.md) | `ACTIVA` | Gobernanza: flujo, estados, spec activa |
| `spec.md` (este archivo) | `ACTIVA` | Entregables y requisitos de Fase 0 |
| `phase-1-design.md` | `PREVISTO` | Diseño acordado de multi-moneda y ahorros (RF-6 a RF-11) |
| `movements.md` | `ACTIVA` | Spec de dominio de movimientos (as-is + moneda prevista) |
| `plan.md` | `ACTIVA` | Plan técnico Fase 0 + referencia Fase 1 |
| `tasks.md` | `ACTIVA` | Tareas de implementación Fase 0 (20–30 min c/u) |
