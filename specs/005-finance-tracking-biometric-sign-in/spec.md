# Spec 005 — Finance Tracking: Ingreso con biometría (WebAuthn)

> **Estado:** `ACTIVA` — spec activa para el ingreso con biometría. La spec 004 sigue activa para UI/UX.
> **Gobernanza:** [specs/README.md](../README.md)
> **Referencias:** [spec 001](../001-finance-tracking/spec.md) (usuarios, JWT, tenancy) · [spec 004](../004-finance-tracking-ui-ux/spec.md) (tokens visuales, a11y)

## Documentos de esta spec

| Documento | Contenido |
|-----------|-----------|
| [plan.md](./plan.md) | Módulos, datos, endpoints, decisiones y tests |
| [tasks.md](./tasks.md) | Tareas en orden de dependencia |

## Contexto y objetivo

Hoy se ingresa solo con usuario y contraseña. En el celular, con la app instalada, escribir la contraseña cada vez que vence la sesión es lento y empuja a usar contraseñas débiles.

**Objetivo:** que, después de un primer ingreso con contraseña, la persona pueda volver a entrar con la huella, el rostro, el PIN o el patrón de su dispositivo. El servidor verifica una credencial WebAuthn ligada al dispositivo y emite el mismo JWT que el ingreso con contraseña.

**Principio rector:** la biometría nunca sale del dispositivo. El servidor guarda solo la clave pública de la credencial. La contraseña sigue siendo el camino de recuperación y no se reemplaza.

## Alcance

| Incluido | Fuera de alcance |
|----------|------------------|
| Activar el ingreso con biometría en un dispositivo después de ingresar con contraseña | Cuentas sin contraseña (passkey como único factor) |
| Ingresar con biometría desde la pantalla de ingreso | Autocompletado de passkeys en el campo de usuario (conditional UI) |
| Ver y quitar dispositivos desde Cuenta | Sincronizar credenciales entre dispositivos por parte de la app |
| Navegador común y app instalada (PWA) | Autenticadores externos (llaves USB, NFC) |
| | Usar la biometría para el MCP o para confirmar operaciones |

## Historias de usuario

- **HU-1:** Como usuario que ya ingresó con contraseña en mi celular, quiero activar el ingreso con huella para no escribir la contraseña la próxima vez.
- **HU-2:** Como usuario con la huella activada, quiero entrar con un toque desde la pantalla de ingreso.
- **HU-3:** Como usuario, quiero ver en qué dispositivos activé la huella y quitar uno si lo perdí.

## Requisitos funcionales

**RF-1 — Disponibilidad** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando el servidor no tenga configuradas `WEBAUTHN_RP_ID` y `WEBAUTHN_ORIGINS`, el sistema debe responder `{ "enabled": false }` en `GET /v1/auth/webauthn/config`, responder `503` con `{ "error": "BIOMETRIC_UNAVAILABLE", "message": "El ingreso con huella no está disponible en este momento." }` en los demás endpoints de esta spec, y la interfaz no debe mostrar ninguna opción de biometría.
- **Criterio EARS:** Cuando el navegador no soporte WebAuthn o no tenga un autenticador de plataforma con verificación de usuario, la interfaz no debe mostrar opciones de biometría.

**RF-2 — Ofrecer la activación después del ingreso con contraseña** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando un usuario ingrese con contraseña en un dispositivo compatible que no tenga la biometría activada ni la oferta descartada, la pantalla de ingreso debe mostrar un paso con el título «¿Querés ingresar con tu huella la próxima vez?», el texto «También funciona con el rostro, el PIN o el patrón de este dispositivo.» y dos acciones: «Activar» y «Ahora no».
- **Criterio EARS:** Cuando el usuario elija «Ahora no», el sistema debe continuar al destino del ingreso y no debe volver a ofrecer la activación en ese dispositivo.
- **Criterio EARS:** Cuando el usuario elija «Activar» y complete la verificación del dispositivo, el sistema debe registrar la credencial y continuar al destino del ingreso.
- **Criterio EARS:** Si la activación falla o el usuario la cancela, el sistema debe mostrar «No pudimos activar la huella. Podés hacerlo después desde Cuenta.» y continuar al destino del ingreso con la sesión ya iniciada.
- **Criterio EARS:** La oferta no debe aparecer como modal ni bloquear el acceso a la app.

**RF-3 — Registro de la credencial** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando un usuario autenticado con JWT pida opciones de registro, el sistema debe generar un desafío de un solo uso, válido por 5 minutos, para un autenticador de plataforma con verificación de usuario obligatoria y credencial descubrible.
- **Criterio EARS:** Cuando el sistema verifique el registro, debe guardar solo el identificador de la credencial, la clave pública, el contador, los transportes y una etiqueta del dispositivo, asociados al `idUser` del JWT.
- **Criterio EARS:** El sistema debe permitir como máximo **5 credenciales activas** por usuario; al intentar registrar una sexta debe responder `409` con «Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.»
- **Criterio EARS:** Si el desafío no existe, ya se usó, venció o no corresponde al usuario, el sistema debe rechazar el registro con `400`.

**RF-4 — Ingreso con biometría** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando el dispositivo tenga la biometría activada, la pantalla de ingreso debe mostrar el botón «Ingresar con huella» antes del formulario de contraseña, sin ocultar el formulario.
- **Criterio EARS:** Cuando el servidor verifique una aserción válida de una credencial activa, debe emitir un JWT con los mismos claims y la misma expiración que el ingreso con contraseña, y responder con la misma forma: `{ token, decodedToken }`.
- **Criterio EARS:** Cuando la verificación falle (firma inválida, credencial desconocida o revocada, desafío vencido o usado, origen o RP ID distintos), el sistema debe responder `401` con «No pudimos verificar tu huella. Ingresá con tu contraseña.» sin indicar cuál de las causas ocurrió.
- **Criterio EARS:** Cuando el usuario de la credencial esté deshabilitado, el sistema debe responder `403` con «Usuario deshabilitado».
- **Criterio EARS:** Cuando el contador recibido sea mayor que cero y no supere al guardado, el sistema debe rechazar la aserción con `401` y no actualizar el contador.
- **Criterio EARS:** Cuando la aserción sea válida, el sistema debe actualizar el contador y la fecha de último uso de la credencial.
- **Criterio EARS:** Si el usuario cancela la verificación en el dispositivo, la interfaz debe dejar el formulario de contraseña disponible y no debe mostrar un error.

**RF-5 — Gestión en Cuenta** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando un usuario autenticado abra Cuenta en un navegador compatible, el sistema debe mostrar la sección «Ingreso con huella» con sus dispositivos activos (etiqueta, fecha de alta, último uso) y la acción «Activar en este dispositivo» si este dispositivo no está activado.
- **Criterio EARS:** Cuando el usuario quite un dispositivo, el sistema debe revocar la credencial de inmediato; un ingreso posterior con esa credencial debe fallar según RF-4.
- **Criterio EARS:** Cuando el usuario quite la credencial de este mismo dispositivo, la pantalla de ingreso debe dejar de mostrar «Ingresar con huella».
- **Criterio EARS:** Un usuario solo puede listar y revocar sus propias credenciales; revocar una credencial ajena debe responder `404`.

**RF-6 — Cierre de sesión** `ENTREGABLE FASE 5`
- **Criterio EARS:** Cuando el usuario cierre sesión, el sistema debe borrar la sesión y conservar la activación de biometría del dispositivo, para que el siguiente ingreso pueda usar la huella.

## Requisitos no funcionales

**RNF-1 — Seguridad**
- La verificación de registro y de aserción la hace el servidor con `@simplewebauthn/server`; el front no decide si una credencial es válida.
- Desafíos de un solo uso, ligados al propósito (registro o ingreso) y, en el registro, al usuario.
- `expectedOrigin` y `expectedRPID` salen de configuración, nunca del request.
- Ni las claves públicas ni los desafíos aparecen en logs.
- Los endpoints públicos de ingreso aceptan como máximo 10 solicitudes por IP cada 60 segundos; al superarlas responden `429` con «Demasiados intentos. Esperá un momento y volvé a intentar.» y header `Retry-After`.

**RNF-2 — Persistencia**
- Las tablas nuevas se crean solo con migraciones versionadas. No se modifican tablas ni datos existentes.

**RNF-3 — Dependencias** (constitución, principio 1)
- Back: `@simplewebauthn/server` ^14. Front: `@simplewebauthn/browser` ^14. Requieren Node 22 o superior; el entorno usa Node 22.22.
- No se agregan otras dependencias.

**RNF-4 — UI y accesibilidad**
- Componentes nuevos en `.tsx` con contratos en `front/src/types/`. `Sign.jsx` se migra a `Sign.tsx` al modificarse (constitución, principio 6).
- Botones con nombre accesible, foco visible y altura táctil mínima (`min-h-touch`). Mensajes de error en una región `role="alert"` o `role="status"`.
- Sin scroll horizontal a 320 px. Tokens `ft-*` de la spec 004.

**RNF-5 — Tests**
- Back: opciones, verificación de registro, verificación de aserción, contador, desafío vencido o reutilizado, usuario deshabilitado, credencial revocada, límite de 5, tenancy, feature apagada y rate limit.
- Front: visibilidad según soporte y bandera local, oferta después del ingreso con contraseña, cancelación sin error, gestión en Cuenta y axe.
- El ingreso con contraseña conserva su comportamiento actual (test de regresión).

## Casos límite

| Caso | Comportamiento esperado |
|------|-------------------------|
| Usuario activa en dos celulares | Dos credenciales activas; cada una ingresa por separado |
| Usuario borra los datos del navegador | Se pierde la bandera local; el botón deja de mostrarse hasta reactivar desde Cuenta o tras el próximo ingreso con contraseña |
| Credencial borrada del dispositivo pero activa en el servidor | La verificación del dispositivo falla o se cancela; el usuario ingresa con contraseña y puede quitar el dispositivo desde Cuenta |
| Cambio de contraseña | Las credenciales siguen activas |
| Usuario deshabilitado por un admin | `403` en el ingreso con biometría |
| Mismo desafío enviado dos veces | La segunda verificación responde `401` |
| Servidor sin configuración WebAuthn | `config.enabled = false`; no aparece ninguna opción |

## Criterios de finalización

1. Migraciones de `WebAuthnCredentials` y `WebAuthnChallenges` aplicadas en desarrollo.
2. Endpoints de `plan.md` implementados y documentados en `back/API_DOCUMENTATION.md`.
3. Oferta después del ingreso con contraseña, botón «Ingresar con huella» y sección en Cuenta funcionando con los textos de esta spec.
4. Tests de back y front en verde, incluido el de regresión del ingreso con contraseña.
5. QA manual en un Android con huella o patrón y en un iPhone con Face ID o Touch ID, sobre HTTPS, con la app instalada.

## Decisiones resueltas

| ID | Decisión | Motivo |
|----|----------|--------|
| D1 | WebAuthn con autenticador de plataforma y `userVerification: 'required'` | Cubre huella, rostro, PIN y patrón sin tocar datos biométricos |
| D2 | `@simplewebauthn/server` y `@simplewebauthn/browser` v14 | Verificación CBOR/COSE probada; la v14 trae entrada CommonJS para el back |
| D3 | Credencial descubrible (`residentKey: 'required'`) | El ingreso no pide usuario; el dispositivo elige la credencial |
| D4 | El ingreso con biometría emite el mismo JWT que el de contraseña | Sin cambio de contrato para el resto de la app |
| D5 | Desafíos en tabla, de un solo uso, 5 minutos | Funciona con reinicios y con más de una instancia |
| D6 | Oferta en la pantalla de ingreso, no en el Dashboard | Momento con contexto; no agrega ruido a la vista principal |
| D7 | La contraseña sigue siendo obligatoria | Recuperación y primer ingreso |
