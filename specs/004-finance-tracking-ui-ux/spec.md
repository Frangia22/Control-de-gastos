# Spec 004 — Finance Tracking: Fase 3 (UI, UX y accesibilidad)

> **Estado:** `ACTIVA` — spec activa para toda implementación de Fase 3
> **Gobernanza:** [specs/README.md](../README.md) · [docs/constitution.md](../../docs/constitution.md)
> **Fundación:** [spec 001](../001-finance-tracking/spec.md) (Fase 0) · [spec 002](../002-finance-tracking-multimoney/spec.md) (Fase 1) · [spec 003](../003-finance-tracking-mcp/spec.md) (Fase 2)
> **Issue:** [#8](https://github.com/Frangia22/Control-de-gastos/issues/8) — Mejorar UI/UX/A11y

## Contexto y objetivo

Finance Tracking ofrece hoy un conjunto funcional completo: flujo mensual multi-moneda, ahorros, presupuestos, dashboard con reportes y conexión MCP con asistentes de IA (Fases 0–2). El producto **funciona**, pero la experiencia visual y de uso no refleja el nivel de madurez del dominio ni las expectativas de usuarios acostumbrados a apps fintech modernas.

**Objetivo de esta spec:** elevar la **calidad percibida y la usabilidad** de la aplicación web autenticada mediante un rediseño notable (sin clonar otra marca), **mobile-first**, **accesible** (WCAG 2.1 AA, reduced motion, dark mode coherente) y **onboarding claro** en Conexiones de IA, **sin alterar reglas de negocio ni contratos de API** salvo mensajes de usuario y presentación.

**Por qué ahora:** el feedback de uso (issue #8) y la validación de MCP en Cursor muestran que la fricción principal pasó de «¿puedo hacer X?» a «¿me resulta cómodo y confiable hacer X desde el celular?». La Fase 2 cerró capacidades; la Fase 3 cierra **experiencia de producto**.

**Principio rector:** cambios de **presentación y flujo de interfaz** únicamente. La lógica financiera, tenancy, MCP y persistencia siguen gobernadas por specs 001–003.

**Alcance explícitamente excluido de esta spec** (ver [spec futura MCP/infra](#relación-con-trabajo-diferido-mcp--infra)): staging con HTTPS, QA multi-cliente en ChatGPT/Claude/OpenCode, y copy técnico ampliado OAuth web vs cliente externo.

### Alcance del MVP de Fase 3

| Incluido | Excluido (ver [Fuera de alcance](#fuera-de-alcance)) |
|----------|--------------------------------------------------------|
| Casi toda la **app autenticada**: Dashboard, Conexiones IA, Savings, Income, Expense, Budgets, Cuenta | Pantallas **admin**: Users, Config |
| **Shell global** en 3.1 con nav a todas las rutas autenticadas; contenido rediseñado por oleada | Sign-in, Sign-up, Forgot password, Home público (hasta oleada **3.4** opcional) |
| Rediseño notable del Dashboard (layout tipo fintech, no clon) | Nuevas features de negocio o endpoints |
| Onboarding guiado en Conexiones IA (**checklist inline** primera visita) | Staging, HTTPS, QA MCP en clientes cloud |
| WCAG 2.1 AA, dark mode con **toggle** en Cuenta, `prefers-reduced-motion` | Rediseño pixel-perfect de Lemon/Takenos |
| Entregas por **oleadas** con criterios de cierre por oleada | Migración masiva de pantallas no tocadas en la oleada |

### Entregas por oleadas (decisión de producto)

| Oleada | Pantallas / foco | Objetivo de valor |
|--------|------------------|-------------------|
| **3.1** | **Shell global** (sidebar, bottom bar, layout) + **contenido** Dashboard, Conexiones IA (`/ai-connections`, `/ai-connections/success`) + infraestructura de tema | Primera impresión profesional; conectar MCP en pocos pasos |
| **3.2** | Income + Expense | Flujos de alta frecuencia unificados y mobile-first |
| **3.3** | Savings + Budgets + Cuenta | Cierre de cobertura autenticada restante |
| **3.5** | **QA visual:** contraste medido en botones + normalización de espaciado en pantallas 3.1–3.3 | Remediación de inconsistencias legacy vs tokens; **bloqueante** para cierre real de Fase 3 |
| **3.4** *(opcional)* | Home público + auth (sign-in, sign-up, forgot password) | Coherencia visual total; solo si sobra tiempo tras 3.5 |

Cada oleada tiene RFs propios y criterios de finalización parciales. La **Fase 3 completa** se cierra al cumplir las oleadas **3.1, 3.2, 3.3 y 3.5**. La oleada **3.4 es opcional** y no bloquea el cierre de Fase 3 ni el issue #8.

### Convivencia shell vs contenido (oleadas)

| Capa | Alcance en 3.1 | Oleadas siguientes |
|------|----------------|-------------------|
| **Shell global** (layout, nav, tokens de diseño, tema) | Rediseño completo; enlaces a **todas** las rutas autenticadas del producto | Se extiende; no se redefine paleta sin actualizar RF-1 |
| **Contenido de página** | Solo Dashboard, Conexiones IA y success | Cada oleada rediseña sus pantallas (3.2 Income/Expense, etc.) |
| **Páginas no entregadas aún** | Navegables desde shell nuevo; **contenido legacy** tolerado hasta su oleada | Deben cumplir RF de su oleada al entregarse |

El **Dashboard oleada 3.1** define los **design tokens** (tipografía, espaciado, color); las oleadas 3.2 y 3.3 **extienden** esos tokens, no redefinen identidad.

## Usuarios

| Rol | Descripción |
|-----|-------------|
| **Usuario registrado** | Persona que gestiona sus finanzas desde web o móvil. Necesita entender su situación de un vistazo, registrar movimientos con pocos toques y configurar Conexiones IA sin conocimientos técnicos. |
| **Usuario con preferencias de accesibilidad** | Persona que navega con teclado, lector de pantalla, alto contraste, dark mode o reduced motion. Debe poder completar las tareas principales sin barreras. |
| **Usuario básico (Conexiones IA)** | Persona que quiere conectar Cursor u otro cliente siguiendo pasos guiados, sin leer documentación externa. |

### Herencia de fases anteriores

- Permisos, datos mostrados y acciones disponibles siguen las reglas de specs 001–003.
- Esta spec **no** introduce nuevos permisos ni campos de dominio.

## Historias de usuario

- **HU-1:** Como usuario, quiero un **dashboard claro y profesional** que resuma mi mes y mis movimientos, para entender mi situación en segundos al abrir la app.
- **HU-2:** Como usuario mobile, quiero usar la app cómodamente en el teléfono, para registrar y consultar sin hacer zoom ni scroll horizontal.
- **HU-3:** Como usuario nuevo en Conexiones IA, quiero un **checklist inline** que me diga qué hacer primero, para conectar mi asistente sin frustrarme.
- **HU-4:** Como usuario, quiero **formularios de ingresos y egresos** consistentes entre sí, para no reaprender patrones en cada pantalla.
- **HU-5:** Como usuario, quiero ver **estados vacíos y errores** con mensajes claros y una acción sugerida, para saber qué hacer cuando algo falla o no hay datos.
- **HU-6:** Como usuario, quiero elegir **tema claro, oscuro o seguir el sistema** desde mi cuenta, y que la app respete **movimiento reducido** del sistema, para una experiencia cómoda y predecible.
- **HU-7:** Como usuario, quiero gestionar **ahorros, presupuestos y mi cuenta** con la misma calidad visual que el resto de la app, para confiar en el producto de punta a punta.
- **HU-8:** Como usuario, quiero que **botones, espacios y jerarquía visual** sean consistentes en toda la app, para no dudar qué es clickeable ni sentir que cada pantalla fue diseñada por separado.

## Requisitos funcionales

**RF-1 — Coherencia visual y tema** `ENTREGABLE OLEADA 3.1`
- **Criterio EARS:** Cuando un usuario navegue el **shell global** o cualquier pantalla cuyo **contenido** ya fue entregada en una oleada, el sistema debe presentar **tipografía, espaciado, colores y componentes** coherentes (misma familia visual / design tokens definidos en Dashboard 3.1).
- **Criterio EARS:** Cuando el usuario configure **tema claro, oscuro o seguir sistema** (toggle en Cuenta, oleada 3.3), la app autenticada debe aplicar el modo correspondiente en **shell y pantallas entregadas** sin bloques con tema aislado.
- **Criterio EARS:** Desde oleada **3.1**, el shell debe soportar la infraestructura de tema (`class` + persistencia local); valor por defecto **seguir sistema** hasta que el usuario configure el toggle en Cuenta (3.3).
- **Criterio EARS:** Cuando el usuario active **preferencia de movimiento reducido** (`prefers-reduced-motion`), la interfaz debe **evitar animaciones no esenciales** o sustituirlas por transiciones discretas (incl. nav y shell entregados en 3.1).
- **Criterio EARS:** El sistema **no** debe cambiar paleta ni identidad en cada pantalla de forma arbitraria; oleadas 3.2 y 3.3 **extienden** los tokens de 3.1.

**RF-2 — Navegación global mobile-first** `ENTREGABLE OLEADA 3.1`
- **Criterio EARS:** Cuando un usuario autenticado use un viewport ≤ 768px, el sistema debe ofrecer **barra inferior** con acceso a **todas las secciones autenticadas del producto** (Dashboard, Ingresos, Egresos, Presupuestos, Ahorros, Conexiones IA, Cuenta; Users/Config solo si rol Admin con permiso existente), sin depender solo del menú lateral colapsado.
- **Criterio EARS:** En viewport **≥ 769px** (tablet/desktop), la navegación principal es **sidebar**; la barra inferior no se muestra (`lg:` o equivalente).
- **Criterio EARS:** Cuando un usuario use teclado o lector de pantalla, cada ítem de navegación debe tener **nombre accesible** y estado de ubicación actual perceptible.
- **Criterio EARS:** Cuando el usuario esté en una pantalla del alcance, la navegación debe indicar **dónde se encuentra** (estado activo visible).
- **Criterio EARS:** La navegación **no** debe incluir enlaces a Users ni Config para el rol usuario estándar (sin cambiar reglas de permisos existentes); rol **Admin** conserva acceso según permisos vigentes (specs 001–003).

**RF-3 — Dashboard rediseñado** `ENTREGABLE OLEADA 3.1`
- **Criterio EARS:** Cuando un usuario autenticado abra el Dashboard, el sistema debe mostrar un **layout rediseñado** con jerarquía clara: resumen del mes (ingresos, egresos, balance), movimientos recientes y visualizaciones de gastos, inspirado en apps fintech **sin replicar** una marca concreta.
- **Criterio EARS:** Cuando existan datos del mes, las métricas deben ser **escaneables** (tipografía y contraste que destaquen lo importante).
- **Criterio EARS:** Cuando el mes en curso no tenga movimientos pero sí haya movimientos anteriores, el resumen debe mostrar los totales del mes (incluso en cero) en el color de texto, sin tratar el cero como alerta, y debe decir que los listados de abajo son los últimos registrados, aunque sean de otro mes.
- **Criterio EARS:** Cuando no existan movimientos o datos del período, el Dashboard debe mostrar un **estado vacío informativo** con sugerencia de acción (p. ej. registrar primer gasto).
- **Criterio EARS:** El Dashboard **no** debe ocultar ni alterar los datos financieros existentes (mismas fuentes que Fase 1–2); solo cambia presentación y disposición.
- **Criterio EARS:** En viewport móvil, el contenido principal del Dashboard debe ser usable **sin scroll horizontal** en anchura ≥ 320px.
- **Criterio EARS (checklist de cierre 3.1):** resumen del mes visible **above the fold** en viewport 375px; movimientos recientes; al menos una visualización de gastos; estado vacío con CTA cuando no hay datos.

**RF-4 — Conexiones IA: usabilidad y onboarding** `ENTREGABLE OLEADA 3.1`
- **Criterio EARS:** Cuando un usuario entre por **primera visita en este navegador** a Conexiones IA, el sistema debe mostrar un **checklist inline** (no tour modal) con pasos numerados: elegir método → completar conexión → probar en el cliente.
- **Criterio EARS:** Cuando el usuario complete o descarte el checklist, el sistema debe persistir en `localStorage` con clave dedicada **`ft.aiConnections.onboardingDismissed`**; esa clave **no** debe borrarse al limpiar token de sesión en login. Opción explícita «Ver guía de nuevo» restablece el checklist.
- **Criterio EARS:** Cuando el usuario interactúe con el asistente de conexión (tabs OAuth / Token existentes), los textos deben ser **comprensibles para usuario no técnico**; estados vacío, carga, error y éxito en español con acción sugerida.
- **Criterio EARS:** El copy del checklist puede nombrar clientes y métodos (Cursor, token, OAuth) como **guía operativa mínima**; queda **fuera de alcance** el copy técnico ampliado OAuth web vs cliente externo (spec MCP/infra).
- **Criterio EARS:** Cuando el usuario genere un token o complete un flujo, el sistema debe mantener el comportamiento funcional de Fase 2 (secreto una sola vez, revocación, etc.).
- **Criterio EARS:** La ruta **`/ai-connections/success`** forma parte del alcance 3.1 y debe alinearse visualmente con Conexiones IA.

**RF-5 — Income y Expense unificados** `ENTREGABLE OLEADA 3.2`
- **Criterio EARS:** Cuando un usuario registre o liste ingresos o egresos, ambas pantallas deben compartir **patrones de interfaz** (filtros, tabla/lista, formulario modal o equivalente, feedback de guardado).
- **Criterio EARS:** Cuando el usuario complete un formulario en móvil, los campos obligatorios, selectores (categoría, forma de pago, moneda) y botones de acción deben ser **usables con dedo** (área táctil mínima 44×44px).
- **Criterio EARS:** Cuando falle una validación o la API, el sistema debe mostrar el error **junto al campo o en resumen visible**, en español, sin perder los datos ya ingresados cuando sea posible.
- **Criterio EARS:** Las pantallas **no** deben eliminar capacidades existentes (filtros, edición, totales); solo mejoran disposición y claridad.

**RF-6 — Savings** `ENTREGABLE OLEADA 3.3`
- **Criterio EARS:** Cuando un usuario gestione wallets, depósitos, retiros o transferencias, la pantalla debe aplicar los **design tokens de RF-1** (definidos en 3.1) y la misma línea visual que Savings, Budgets y Cuenta en 3.3.
- **Criterio EARS:** Cuando el usuario no tenga wallets, el sistema debe mostrar estado vacío con **llamada a crear** la primera wallet (flujo existente, mejor presentado).
- **Criterio EARS:** Cuando se muestren saldos multi-moneda, la información debe ser **legible en móvil** sin truncar de forma que impida entender montos y moneda.

**RF-7 — Budgets** `ENTREGABLE OLEADA 3.3`
- **Criterio EARS:** Cuando un usuario configure o revise presupuestos por categoría, la interfaz debe comunicar **progreso vs límite** de forma visual clara (barra, color o equivalente accesible no solo por color).
- **Criterio EARS:** Cuando no haya presupuestos definidos, el sistema debe guiar al usuario con estado vacío y acción para **crear el primero**.

**RF-8 — Cuenta (perfil de usuario)** `ENTREGABLE OLEADA 3.3`
- **Criterio EARS:** Cuando un usuario edite su perfil o preferencias de cuenta (incl. preferencia de dashboard existente y **toggle de tema** claro/oscuro/sistema), el formulario debe ser **consistente** con el resto de la app y accesible por teclado.
- **Criterio EARS:** La preferencia de tema debe persistir en `localStorage` (clave dedicada, p. ej. `ft.themePreference`) y aplicarse al shell global al guardar.
- **Criterio EARS:** Cuando el guardado sea exitoso o falle, el sistema debe dar **feedback explícito** en español.

**RF-9 — Estados transversales (carga, vacío, error)** `ENTREGABLE POR OLEADA`
- **Criterio EARS:** Cuando una pantalla del alcance esté cargando datos, el sistema debe mostrar **indicador de carga** perceptible (skeleton o spinner) sin bloquear la navegación global.
- **Criterio EARS:** Cuando una operación falle por red o servidor, el sistema debe mostrar mensaje en español con **opción de reintentar** cuando aplique.
- **Criterio EARS:** Los estados vacíos deben incluir **texto orientador** y, si corresponde, botón hacia la acción principal.

**RF-10 — Accesibilidad WCAG 2.1 AA** `ENTREGABLE POR OLEADA`
- **Criterio EARS:** Cuando se entregue una oleada, las pantallas incluidas deben cumplir **WCAG 2.1 nivel AA** en contraste de texto, foco visible, labels en formularios y navegación por teclado en flujos principales.
- **Criterio EARS:** Cuando un componente interactivo custom (tabs, modales, menús) se use en el alcance, debe exponer **roles y estados ARIA** adecuados para lectores de pantalla.
- **Criterio EARS (verificación mínima):** **axe-core en CI** sobre rutas/componentes del alcance con **0 violaciones `critical` o `serious`**; más **checklist manual** documentado (teclado, foco, zoom 200% en un formulario principal). axe **no sustituye** auditoría AA completa; el checklist cubre el gap. **Contraste de botones y espaciado** se verifican en **RF-11** y `visual-qa-checklist.md` (medición en browser obligatoria).

**RF-11 — Consistencia visual medible (contraste y espaciado)** `ENTREGABLE OLEADA 3.5`
- **Criterio EARS:** Cuando se cierre la oleada 3.5, **cada pantalla** entregada en 3.1–3.3 debe tener **todos los botones de acción** con contraste de texto/fondo **≥ 4.5:1** (texto normal) o **≥ 3:1** (texto grande) en **tema claro y oscuro**, medido con herramienta documentada (no estimación por código).
- **Criterio EARS:** Cuando una pantalla presente más de un botón de acción principal, el sistema debe usar **como máximo dos variantes visuales** documentadas (`primary` y `secondary` de `components/ui/Button`, u otra variante registrada en `plan.md`); estilos ad-hoc legacy (`ButtonsTable`, colores inline) deben **migrarse o eliminarse** del alcance 3.1–3.3.
- **Criterio EARS:** Cuando se dispongan secciones apiladas (cards, formularios, tablas) en una misma vista, el espaciado vertical y horizontal entre bloques debe usar **únicamente la escala de tokens** (`spacing.2`–`spacing.8`); valores arbitrarios (`my-[20px]`, `gap-[10px]`) se aceptan solo en código legacy pendiente de migración, **documentado** en `visual-qa-checklist.md` con fecha de remediación.
- **Criterio EARS (verificación mínima):** checklist `visual-qa-checklist.md` ejecutado con **≥ 90 %** de ítems en `[x]` y evidencia (captura + ratio o nota de herramienta); ítems fallidos abren tarea de remediación antes del cierre de Fase 3.
- **Criterio EARS:** En viewport **375px**, ninguna pantalla 3.1–3.3 debe mostrar **scroll horizontal** en el flujo principal (tablas anchas dentro de contenedor con `overflow-x-auto` permitido).

## Requisitos no funcionales

**RNF-1 — Sin regresión funcional**
- Los flujos de negocio de specs 001–003 deben seguir operativos; cambios solo de UI/UX salvo textos de usuario.

**RNF-2 — Rendimiento (criterio bloqueante)**
- Medición **solo** en cierre de oleada **3.1** y **regresión** en cierre de **3.3** (no en 3.2 ni en cierres parciales intermedios).
- Protocolo: build de producción (`pnpm build` + preview), Lighthouse **mobile simulado**, throttling por defecto, usuario autenticado con **dataset de referencia** (definido en `plan.md`).
- Umbrales en **Dashboard**: **Performance ≥ 80** y **LCP < 2.5 s**.
- El rediseño no debe degradar de forma perceptible la interactividad en dispositivos móviles de gama media en el resto de pantallas del alcance.

**RNF-3 — Responsive**
- Viewport mínimo soportado: **320px** de ancho; sin scroll horizontal en flujos principales.

**RNF-4 — Idioma**
- Mensajes de usuario, onboarding y errores en **español**; identificadores técnicos sin cambio (constitución).

**RNF-5 — Compatibilidad**
- Navegadores objetivo: últimas dos versiones de Chrome, Firefox, Safari y Edge; Safari iOS y Chrome Android para mobile.

**RNF-6 — Constitución**
- Componentes **nuevos o reescritos en rediseño sustancial** en `.tsx` con tipos en `front/src/types/`; archivos `.jsx` tocados en rediseño migran a `.tsx` en la misma oleada (constitución principio 6).
- Dependencias nuevas aprobadas en esta spec: **`vitest-axe`** (o equivalente axe-core para Vitest) para RF-10; versión fijada en `plan.md`.
- Sin cambios de esquema de base de datos para necesidades puramente visuales ni para preferencias de tema/onboarding (`localStorage`).

**RNF-7 — Tests**
- Tests automatizados de lógica existente deben seguir en verde; tests de UI/a11y (axe en CI, smoke de rutas) según `plan.md`.

### Alcance técnico oleada 3.1 (archivos de referencia)

Rediseño sustancial obligatorio en `.tsx`: `Layout`, `Sidebar`, `MobileBottomBar`, `MobileTopBar`, `Dashboard`, `AiConnections`, `AiConnectionSuccess`. Componentes compartidos (`Modal`, `Table`) solo si el rediseño de 3.1 los requiere; rediseño completo diferido a la oleada de la pantalla que los usa salvo estilos mínimos de convivencia.

## Casos límite

| Caso | Comportamiento esperado |
|------|-------------------------|
| Usuario en móvil muy angosto (320px) | Layout usable; navegación no solapa contenido crítico |
| Dark mode + gráficos del Dashboard | Colores de gráficos legibles en ambos temas |
| Toggle tema en Cuenta (3.3) | Claro / oscuro / sistema; persiste en `localStorage`; shell respeta al instante |
| Entre 3.1 y 3.3 sin toggle configurado | Tema **sigue sistema** (`prefers-color-scheme`) |
| `prefers-reduced-motion: reduce` | Sin animaciones de entrada largas; transiciones mínimas en shell y páginas entregadas |
| Onboarding checklist ya completado/descartado | No mostrar checklist; enlace «Ver guía de nuevo» disponible |
| `localStorage` borrado en login (token) | Claves `ft.aiConnections.onboardingDismissed` y `ft.themePreference` **se conservan** |
| Sin `localStorage` (privado estricto) | Checklist puede reaparecer; tema solo por sistema; degradación aceptada |
| Primera visita en otro navegador/dispositivo | Checklist se muestra de nuevo (por diseño) |
| Navegar desde shell 3.1 a Income (legacy hasta 3.2) | Shell coherente; contenido legacy tolerado |
| Error de API en formulario largo | Mensaje visible; datos del formulario preservados si es posible |
| Usuario solo con permiso de lectura en movimientos | UI respeta permisos; no mostrar acciones no autorizadas |
| Rol Admin | Users/Config visibles en nav si permisos vigentes |
| Lista muy larga de movimientos en móvil | Scroll vertical; tabla responsive o cards, sin tabla ancha fija |
| Contraste insuficiente en color de «alerta» presupuesto | Indicador accesible además del color (icono, texto, patrón) |
| Botones legacy con contraste &lt; AA en dark (OAuth, Token, Notificaciones) | Migrar a `ui/Button` o corregir pares foreground/background; registrar en `visual-qa-checklist.md` |
| Misma pantalla con 3+ estilos de CTA distintos | Reducir a variantes `primary`/`secondary` documentadas (RF-11) |
| Espaciado mixto tokens + valores arbitrarios en una vista | Normalizar a escala `spacing.*`; documentar excepciones legacy |

## Fuera de alcance

### Infra y MCP (spec futura)
- Staging o producción con **HTTPS** para QA remota.
- QA manual en **ChatGPT, Claude Desktop, OpenCode** en entorno cloud.
- Copy ampliado **OAuth web vs OAuth del cliente externo** y unificación de flujos MCP.

### Pantallas y roles
- **Users**, **Config** y flujos de administración.
- **Sign-in**, **Sign-up**, **Forgot password**, **Home** público, **404/Forbidden** en oleadas 3.1–3.3 (opcionalmente oleada **3.4** si hay tiempo tras 3.3).

### Producto y diseño
- Nuevas features de negocio (nuevos tipos de movimiento, reportes, exportación, notificaciones push rediseñadas).
- Cambios en reglas financieras, MCP, OAuth o API.
- **Clon visual** de Lemon, Takenos u otro banco (solo inspiración de jerarquía y profesionalismo).
- Ilustraciones de marca, mascota o marketing elaborado; **librerías nuevas de iconos**. Permitido: `@heroicons/react` y SVG existentes en `partials/Icons.jsx`, unificando estilo en el shell 3.1.
- Internacionalización (i18n) más allá del español actual.
- Rediseño de emails transaccionales.

## Criterios de finalización

### Oleada 3.1
1. RF-1, RF-2, RF-3, RF-4 y RF-9/RF-10 en **shell global**, Dashboard, Conexiones IA y `/ai-connections/success`.
2. Checklist inline Conexiones IA operativo y descartable (`ft.aiConnections.onboardingDismissed`).
3. Infraestructura de tema en shell; default seguir sistema.
4. axe-core en CI (0 critical/serious) + checklist A11y manual documentado; **RNF-2 Lighthouse** en Dashboard cumplido.
5. Tests existentes en verde; sin regresión funcional en flujos tocados.

### Oleada 3.2
6. RF-5 y RF-9/RF-10 en Income y Expense (contenido; shell ya entregado en 3.1).
7. Patrones unificados entre ambas pantallas verificables en revisión de diseño (`plan.md`).
8. Criterios 4–5 repetidos para alcance 3.2 (**sin** re-medición Lighthouse).

### Oleada 3.3
9. RF-6, RF-7, RF-8 (incl. **toggle de tema**) y RF-9/RF-10 en Savings, Budgets y Cuenta.
10. Cobertura de **contenido** autenticado definido en esta spec (shell desde 3.1).
11. Criterios 4–5 repetidos para alcance 3.3; **regresión RNF-2** Lighthouse en Dashboard.

### Oleada 3.5 *(bloqueante cierre Fase 3)*
16. RF-11 cumplido en **todas** las pantallas 3.1–3.3.
17. `visual-qa-checklist.md` ejecutado con evidencia; fallos conocidos remediados o con tarea abierta.
18. Inventario de botones: ≥ 90 % acciones vía `ui/Button` o variante documentada.
19. Criterios 4–5 (tests + axe) repetidos tras remediación visual.

### Oleada 3.4 *(opcional)*
- Home público y pantallas de auth alineadas con RF-1 (tipografía, tema, dark mode).
- No bloquea cierre de Fase 3 ni issue #8.

### Cierre Fase 3
20. Las oleadas **3.1, 3.2, 3.3 y 3.5** cumplidas.
21. RNF-2 verificado en Dashboard al cierre **3.1** y regresión en **3.3** (Lighthouse Performance ≥ 80, LCP < 2.5 s mobile).
22. Issue **#8** cerrable con evidencia del alcance 3.1–3.3 + **3.5** (capturas mobile/desktop light+dark, reporte axe + checklists A11y y visual). Home/auth quedan para 3.4 opcional.
23. `plan.md`, `tasks.md`, `visual-qa-checklist.md` de esta spec completados.

## Relación con trabajo diferido (MCP / infra)

La siguiente línea de trabajo **no forma parte de la Fase 3** y debe especificarse aparte:

| Tema | Motivo del diferimiento |
|------|-------------------------|
| HTTPS / deploy staging | Requerido para QA real en clientes cloud; es infra, no UI |
| QA ChatGPT / Claude / OpenCode | Depende de URL pública TLS; validado parcialmente solo en Cursor (HTTP local) |
| Copy OAuth web vs cliente | Aclaración de producto MCP; no bloquea mejora visual de Conexiones IA |

## Decisiones resueltas (registro)

| Tema | Decisión | Fuente |
|------|----------|--------|
| Alcance Fase 3 | Solo UI/UX/A11y; MCP/infra en spec aparte | QA usuario 2026-08-29 |
| Pantallas | Casi toda app autenticada; excl. Users/Config | Issue #8 + QA usuario |
| Dashboard | Rediseño notable tipo fintech; no clon de marca | QA usuario |
| A11y | WCAG 2.1 AA + dark mode + reduced motion | QA usuario |
| Conexiones IA | Mejorar wizard + onboarding primera visita | QA usuario |
| Entrega | Por oleadas 3.1 → 3.2 → 3.3 con cierre parcial | QA usuario |
| Prioridad oleada 3.1 | Dashboard, nav, Conexiones IA | Issue #8 |
| Home / auth | Oleada **3.4 opcional** tras 3.3; no bloquea cierre Fase 3 | QA usuario 2026-08-29 |
| Rendimiento | Lighthouse Performance ≥ 80 + LCP < 2.5 s; solo cierre **3.1** + regresión **3.3** | QA usuario 2026-08-29 |
| Onboarding Conexiones IA | Checklist **inline**; `localStorage` clave `ft.aiConnections.onboardingDismissed`; sin backend | QA usuario 2026-08-29 |
| Nav oleada 3.1 | **Opción A:** shell completo con todas las rutas autenticadas; contenido rediseñado solo Dashboard + Conexiones IA | QA usuario 2026-08-29 |
| Dark mode | **Toggle** claro/oscuro/sistema en Cuenta (3.3); infra en shell desde 3.1; default seguir sistema | QA usuario 2026-08-29 |
| Iconografía | Sin librerías nuevas; `@heroicons/react` + `partials/Icons.jsx` unificados | QA usuario 2026-08-29 |
| Verificación A11y | axe-core en CI (0 critical/serious) + checklist manual | QA usuario 2026-08-29 |
| Verificación visual | RF-11 + `visual-qa-checklist.md` (contraste botones medido + espaciado) | QA usuario 2026-08-30 |
| Convivencia oleadas | Shell coherente desde 3.1; contenido legacy tolerado hasta su oleada | QA usuario 2026-08-29 |
| Tipado | `.jsx` → `.tsx` al rediseñar sustancialmente en la misma oleada | QA usuario 2026-08-29 |

## Documentos de esta spec

| Documento | Estado | Contenido |
|-----------|--------|-----------|
| `spec.md` (este archivo) | `ACTIVA` | Requisitos Fase 3 — UI/UX/A11y |
| `plan.md` | `ACTIVA` | Plan técnico, diseño, oleadas, tests |
| `tasks.md` | `ACTIVA` | Tareas de implementación |
| `a11y-checklist.md` | `ACTIVA` | Checklist manual A11y (teclado, ARIA, axe gap) |
| `visual-qa-checklist.md` | `ACTIVA` | Checklist QA visual: contraste botones + espaciado (RF-11) |

## Conformidad constitucional

| Principio | Aplicación en Fase 3 |
|-----------|----------------------|
| **1. Stack fijo** | Sin dependencias UI nuevas sin actualizar esta spec |
| **2. Spec primero** | 004 activa para Fase 3; specs 001–003 siguen gobernando dominio y MCP |
| **3. Lógica separada** | Cambios en capa de presentación; hooks/servicios sin reglas de negocio nuevas |
| **4. Tests** | Sin merge con regresiones; cobertura UI según plan |
| **5. Migraciones** | No aplica; tema y onboarding en `localStorage` |
| **6. Tipado** | `.tsx` + `front/src/types/` en rediseños sustanciales por oleada |
