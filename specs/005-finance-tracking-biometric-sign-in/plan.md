# Plan técnico — Spec 005: Ingreso con biometría

> Spec: [spec.md](./spec.md) · Tareas: [tasks.md](./tasks.md)

## 1. Configuración

| Variable | Obligatoria | Ejemplo | Uso |
|----------|-------------|---------|-----|
| `WEBAUTHN_RP_ID` | Para activar la feature | `localhost` / `finanzas.ejemplo.com` | `rpID` y `expectedRPID` |
| `WEBAUTHN_ORIGINS` | Para activar la feature | `http://localhost:5173 https://finanzas.ejemplo.com` | `expectedOrigin` (lista separada por espacios) |
| `WEBAUTHN_RP_NAME` | No | `Finance Tracking` (default) | Nombre que muestra el dispositivo |

`back/utils/validateEnv.js` las declara opcionales. Sin `WEBAUTHN_RP_ID` o sin `WEBAUTHN_ORIGINS`, la feature queda apagada (spec RF-1). Agregarlas a `back/.env.example` si existe.

## 2. Datos (migraciones nuevas)

### `WebAuthnCredentials`

| Columna | Tipo | Notas |
|---------|------|-------|
| `id` | INTEGER PK autoincrement | |
| `idUser` | INTEGER NOT NULL, FK `Users.id` | índice |
| `credentialId` | STRING(512) NOT NULL UNIQUE | base64url |
| `publicKey` | TEXT NOT NULL | base64url de la clave COSE |
| `counter` | BIGINT NOT NULL default 0 | |
| `transports` | STRING(255) NULL | JSON serializado |
| `deviceLabel` | STRING(64) NOT NULL | derivado del user agent en el front, editable más adelante |
| `lastUsedAt` | DATE NULL | |
| `revokedAt` | DATE NULL | activa cuando es null |
| `createdAt`, `updatedAt` | DATE | |

### `WebAuthnChallenges`

| Columna | Tipo | Notas |
|---------|------|-------|
| `id` | UUID PK | `challengeId` que viaja al front |
| `challenge` | STRING(255) NOT NULL | base64url |
| `purpose` | ENUM(`registration`, `authentication`) NOT NULL | |
| `idUser` | INTEGER NULL | obligatorio en `registration` |
| `expiresAt` | DATE NOT NULL | ahora + 5 min |
| `usedAt` | DATE NULL | marcado en la misma transacción que la verificación |
| `createdAt`, `updatedAt` | DATE | |

Consumo atómico: `UPDATE ... SET usedAt = now WHERE id = ? AND usedAt IS NULL AND expiresAt > now`; si afecta 0 filas, el desafío es inválido. Limpieza oportunista de desafíos vencidos al crear uno nuevo.

Modelos Sequelize `WebAuthnCredential` y `WebAuthnChallenge` con asociación `User.hasMany(WebAuthnCredential)`.

## 3. Back

### 3.1 Refactor compartido (regresión obligatoria)

Extraer de `services/auth.js#singIn` una función `buildSessionForUser(user)` que reciba un usuario con `Rol` cargado, consulte permisos, llame a `generateToken` y devuelva `{ token, decodedToken }`. `singIn` la usa sin cambiar mensajes, códigos ni forma de respuesta. Un test fija el comportamiento previo de `POST /v1/auth` (éxito, contraseña incorrecta, usuario deshabilitado, sin rol).

### 3.2 Servicio `services/webauthn.js`

| Función | Comportamiento |
|---------|----------------|
| `getConfig()` | `{ enabled, rpID, rpName, origins }` desde env |
| `createRegistrationOptions(idUser)` | Rechaza si ya hay 5 activas. `generateRegistrationOptions({ rpName, rpID, userName: username, userID: isoUint8Array.fromUTF8String(String(idUser)), attestationType: 'none', excludeCredentials: activas, authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' } })`. Guarda el desafío. Devuelve `{ challengeId, options }` |
| `verifyRegistration(idUser, { challengeId, response, deviceLabel })` | Consume el desafío (purpose y usuario). `verifyRegistrationResponse({ response, expectedChallenge, expectedOrigin: origins, expectedRPID: rpID, requireUserVerification: true })`. Guarda `credential.id`, `credential.publicKey` (base64url), `credential.counter`, `credential.transports` |
| `createAuthenticationOptions()` | `generateAuthenticationOptions({ rpID, userVerification: 'required', allowCredentials: [] })`. Guarda el desafío. Devuelve `{ challengeId, options }` |
| `verifyAuthentication({ challengeId, response })` | Consume el desafío. Busca la credencial activa por `response.id`. `verifyAuthenticationResponse({ response, expectedChallenge, expectedOrigin: origins, expectedRPID: rpID, credential: { id, publicKey, counter, transports }, requireUserVerification: true })`. Aplica la regla del contador de la spec RF-4. Carga el usuario con `Rol`; si `status` es falso, error deshabilitado. Actualiza contador y `lastUsedAt`. Devuelve `buildSessionForUser(user)` |
| `listCredentials(idUser)` | Activas, sin `publicKey` |
| `revokeCredential(idUser, id)` | Solo propias; `404` si no existe o es ajena |

Errores con `statusCode` y mensaje de la spec; el controlador no agrega detalle técnico.

### 3.3 Rutas (`/v1/auth/webauthn`)

| Método | Ruta | Auth | Respuesta |
|--------|------|------|-----------|
| GET | `/config` | pública | `{ enabled }` |
| POST | `/registration/options` | JWT (`checkToken`) | `{ challengeId, options }` |
| POST | `/registration/verify` | JWT | `201 { id, deviceLabel, createdAt }` |
| POST | `/authentication/options` | pública + rate limit | `{ challengeId, options }` |
| POST | `/authentication/verify` | pública + rate limit | `{ token, decodedToken }` |
| GET | `/credentials` | JWT | `[{ id, deviceLabel, createdAt, lastUsedAt }]` |
| DELETE | `/credentials/:id` | JWT | `200 { message: 'Dispositivo quitado' }` |

Rate limit: reutilizar `createFixedWindowLimiter` de `helpers/mcpRateLimit.js` con clave por IP, 10 por 60 s, mensaje de la spec. Si conviene, mover el limitador genérico a `helpers/rateLimit.js` y que `mcpRateLimit.js` lo importe, sin cambiar su comportamiento ni sus tests.

Registrar las rutas en `v1/routes/auth.js` o en un router propio montado en `v1/routes/index.js` antes de `/auth` si hiciera falta. Documentar todo en `back/API_DOCUMENTATION.md`.

## 4. Front

| Archivo | Rol |
|---------|-----|
| `types/biometric.ts` | `BiometricConfig`, `BiometricCredential`, `BiometricOptionsResponse` |
| `services/biometric.ts` | Llamadas a los endpoints; lanza `Error` con el mensaje del servidor |
| `storage/biometricDevice.ts` | Claves `ft:biometric.enabled`, `ft:biometric.credentialId`, `ft:biometric.offerDismissed`. No guarda secretos. No las borra `clearSessionStorage` ni `logout` |
| `hooks/useBiometricSupport.ts` | `browserSupportsWebAuthn()` + `platformAuthenticatorIsAvailable()` + `config.enabled`. Devuelve `{ supported, loading }` |
| `components/auth/BiometricSignInButton.tsx` | Visible si `supported` y bandera local. `startAuthentication({ optionsJSON })`, verify, `login(...)`, redirección con `buildPostLoginRedirect`. `NotAllowedError` (cancelación) no muestra error |
| `components/auth/BiometricOffer.tsx` | Paso posterior al ingreso con contraseña, textos exactos de RF-2. `startRegistration({ optionsJSON })` |
| `components/account/BiometricSettings.tsx` | Sección «Ingreso con huella» en Cuenta: lista, «Activar en este dispositivo», «Quitar» con confirmación |
| `pages/Sign.tsx` | Migración de `Sign.jsx` sin cambiar el flujo de contraseña ni el de registro. Inserta el botón y la oferta |
| `pages/Account.tsx` | Monta `BiometricSettings` debajo de `NotificationSettings` |

La etiqueta del dispositivo se arma en el front a partir de `navigator.userAgentData?.platform` o del user agent («Android», «iPhone», «Mac», «Windows»), recortada a 64 caracteres.

## 5. Tests

| Archivo | Cubre |
|---------|-------|
| `back/__tests__/authSignIn.regression.test.js` | Comportamiento previo de `singIn` tras extraer `buildSessionForUser` |
| `back/__tests__/webauthn.service.test.js` | Opciones, registro, aserción, contador, desafío vencido y reutilizado, deshabilitado, revocada, límite de 5, tenancy, feature apagada (mock de `@simplewebauthn/server`) |
| `back/__tests__/webauthn.routes.test.js` | Códigos y mensajes por endpoint, `checkToken`, rate limit `429` + `Retry-After` |
| `front/src/hooks/useBiometricSupport.test.ts` | Soporte, sin autenticador, feature apagada |
| `front/src/components/auth/BiometricSignInButton.test.tsx` | Visibilidad, éxito, cancelación sin error, fallo con mensaje |
| `front/src/components/auth/BiometricOffer.test.tsx` | Textos, «Ahora no» persiste, fallo continúa con sesión |
| `front/src/components/account/BiometricSettings.test.tsx` | Lista, activar, quitar el propio limpia la bandera, axe |
| `front/src/pages/Sign.test.tsx` | Regresión del ingreso con contraseña tras la migración |

## 6. Riesgo

Toca autenticación (seguridad), crea tablas por migración y agrega dependencias. Después de los tests propios corre una verificación independiente sobre la spec completa.
