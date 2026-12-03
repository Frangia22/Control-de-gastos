# Fase 4 — Grok, biometría, navegación y claridad

Objetivo: conector Grok por URL + token personal, ingreso biométrico en la PWA, íconos de navegación, Dashboard y Budgets más claros, y landing con revelado por scroll. Rama: `fix/style-2025-05`. Entrega: commits por unidad en la rama, sin push. Tests: `pnpm test` en `front/` y `back/`.

## Specs

S1. Corregir la verificación de sesión: un token expirado debe sacar al usuario de las rutas protegidas y borrar solo las claves de sesión. Visitar la landing sin token no debe ejecutar `localStorage.clear()`.

S2. El Dashboard que se renderiza no monta `MonthlySummary`, `RecentMovements`, `DashboardEmpty` ni el gráfico lazy. Reconectarlos al limpiar la vista, con estado vacío, carga y error.

S3. T-78 (cierre visual, capturas e issue #8) sigue abierto: no se marca hecho sin la evidencia manual que pide la spec 004.

S4. Unificar los íconos del sidebar con Heroicons outline/solid, ícono propio para Conexiones IA, y etiqueta «Presupuestos».

S5. Dashboard: una pregunta por bloque, montos convertidos identificados, gráficos ARS/USD separados, preferencias fuera de la vista.

S6. Budgets: resumen, categorías con presupuesto separadas de las que no tienen, tres estados, barra que muestre el exceso.

S7. Grok como conector personalizado: URL pública de `/v1/mcp` + header `Authorization: Bearer ft_pat_…`. Sin OAuth nuevo. Snippet e instrucciones en Conexiones IA. Rate limit en el endpoint.

S8. Biometría WebAuthn después del primer login con usuario y contraseña, emitiendo un JWT nuevo. Spec 005 y dependencias antes del código.

S9. Landing: funciones vigentes (multi-moneda, ahorros, presupuestos, conexiones IA, tema) y revelado progresivo solo con CSS (`animation-timeline: view()`), con el contenido visible si no hay soporte o si `prefers-reduced-motion`.

## Tasks

- T1 — S1 — inline — hecho. `pnpm test` en front: 69 tests en verde. El rojo previo fue `Home` borrando `localStorage` entero.
- T2 — S2, S3 — inline — anotar la brecha del Dashboard y dejar T-78 abierto
- T3 — S4 — inline — hecho. Heroicons outline/solid, `SparklesIcon` para Conexiones IA, etiqueta «Presupuestos». `pnpm test` en front: 71 tests en verde.
- T4 — S5 — inline — hecho. El resumen del mes es una sola fila; Pico ya no anida `article`.
- T5 — S6 — inline — hecho. Lista de categorías; el formulario se abre solo al pedirlo. El usuario lo aceptó.
- T6 — S7 — inline — hecho. Instrucciones de Grok en Conexiones IA. 60 solicitudes por minuto y cuerpo de 64 KB en `/v1/mcp`. Tests de back y de `AiConnections` en verde.
- T7 — S8 — spec y plan inline (Opus); implementación delegada a un agente con Grok 4.7 por pedido del usuario — implementado y verificado; pendiente migrar en dev y QA en dispositivos (T-13)
- T8 — S9 — inline — hecho. La landing nombra las funciones vigentes y se revela con `animation-timeline: view()` solo si hay soporte y la persona no pidió menos movimiento. Front: 128 tests.

## Log

L1. 2026-12-01. Pedido original: plan para Grok Bot, biometría en la PWA, íconos del sidebar, landing, Budgets y Dashboard. Sin código.

L2. 2026-12-01. El usuario eligió el camino A de Grok (conector personalizado con URL y token) y pidió revelado progresivo en la landing con `animation-timeline: view()` y fallback estático en `prefers-reduced-motion`.

L3. 2026-12-01. El usuario pidió arrancar en el orden propuesto y habilitó actualizar `specs/`.

L4. 2026-12-01. T1 verde. `verifyExpirationToken` ahora devuelve booleano, corre en un efecto y no borra la sesión si el token guardado ya cambió. `Home` ya no llama a `localStorage.clear()`. T-78 sigue abierto. T-79 marcado hecho en la spec 004.

L5. 2026-12-01. T3 verde. La navegación usa `@heroicons/react` 24 outline en reposo y solid en activo. Conexiones IA deja de compartir el engranaje con Configuración.

L6. 2026-12-02. El usuario aceptó el dashboard y Presupuestos. T6 verde: Grok se conecta con la URL pública y `Authorization: Bearer ft_pat_…`, sin OAuth ni `X-API-Key`. El transporte corta a las 60 solicitudes por minuto y a los 64 KB.

L7. 2026-12-02. Pedido del usuario: «Puede escribir la spec 005 para el acceso por biometria pero la implementacion la debes realizar con Grok 4.7, solo hace el plan con Opus». Spec, plan y tareas en `specs/005-finance-tracking-biometric-sign-in/`. Dependencias declaradas: `@simplewebauthn/server` y `@simplewebauthn/browser` v14 (Node 22.22 en el entorno).

L8. 2026-12-02. T7 implementado por Grok 4.7 (T-01 a T-11). Verificación independiente sobre toda la spec 005: sin bloqueos. Dos advisories corregidos por Grok: una bandera local que el servidor ya no lista vuelve a ofrecer «Activar en este dispositivo», y un `credentialId` repetido responde 400 en vez de 500. Sondas del verificador agregadas como tests. Suites: back 196, front 125. Lockfile: solo SimpleWebAuthn y sus dependencias transitivas. Pendiente: migraciones en dev, `WEBAUTHN_RP_ID` y `WEBAUTHN_ORIGINS`, QA manual (T-13).

L9. 2026-12-02. T8 verde. La landing lista Multi-moneda, Ahorros, Presupuestos, Conexiones IA y Tema. El revelado es solo CSS, dentro de `prefers-reduced-motion: no-preference` y `@supports ((animation-timeline: view()) and (animation-range: entry))`. Sin soporte o con menos movimiento, el contenido queda visible. El hero ya no usa `opacity-0`.

L10. 2026-12-02. El usuario no veía el cambio: la primera pantalla seguía con el texto viejo y MCP no estaba. La primera pantalla ahora nombra MCP, ingreso con huella, multi-moneda, ahorros, presupuestos y tema.

L11. 2026-12-02. El revelado no se notaba: terminaba con la tarjeta todavía en el borde inferior y solo se movía 16px. Ahora sigue hasta `cover 40%` y recorre 3.5rem, así se ve mientras la tarjeta cruza la pantalla.

L12. 2026-12-02. El usuario ve las tarjetas y no el resto. Los títulos de pasos, vista previa y cierre no tenían revelado, y esos bloques terminaban antes de llegar al centro. Ahora usan `ft-reveal-block` hasta `cover 70%`. Las tarjetas quedan en `cover 40%`.

L13. 2026-12-02. El usuario pidió un acabado más premium en el dashboard, al nivel de la landing y de las billeteras. El balance queda como cifra principal; ingresos, egresos y ahorros pasan a una banda secundaria. Los últimos movimientos dejan de ser dos tarjetas sueltas.

