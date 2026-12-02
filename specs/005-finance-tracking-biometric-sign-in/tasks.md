# Tareas — Spec 005: Ingreso con biometría

> Spec: [spec.md](./spec.md) · Plan: [plan.md](./plan.md)

## Bloque A — Base del back

- [ ] **T-01** Agregar `@simplewebauthn/server` ^14 a `back/` con `pnpm add` y las variables opcionales a `validateEnv.js`
  - **RF:** RF-1, RNF-3
  - **Hecho cuando:** `require('@simplewebauthn/server')` carga en Node 22; el server arranca sin las variables.
- [ ] **T-02** Migraciones y modelos `WebAuthnCredential` y `WebAuthnChallenge`
  - **RF:** RF-3, RF-4, RNF-2
  - **Hecho cuando:** `sequelize-cli db:migrate` y `db:migrate:undo` funcionan en desarrollo.
- [ ] **T-03** Extraer `buildSessionForUser` de `singIn` con test de regresión
  - **RF:** RF-4
  - **Hecho cuando:** el test de regresión del ingreso con contraseña pasa antes y después del refactor.

## Bloque B — Servicio y rutas

- [ ] **T-04** `services/webauthn.js` con tests (RED primero)
  - **RF:** RF-1, RF-3, RF-4, RF-5
- [ ] **T-05** Rutas `/v1/auth/webauthn/*`, rate limit y tests de rutas
  - **RF:** RF-1, RF-3, RF-4, RF-5, RNF-1
- [ ] **T-06** `back/API_DOCUMENTATION.md`
  - **Hecho cuando:** documenta los 7 endpoints, códigos y mensajes.

## Bloque C — Front

- [ ] **T-07** Agregar `@simplewebauthn/browser` ^14 a `front/`; `types/biometric.ts`, `services/biometric.ts`, `storage/biometricDevice.ts`, `hooks/useBiometricSupport.ts` con tests
  - **RF:** RF-1, RF-6
- [ ] **T-08** Migrar `Sign.jsx` a `Sign.tsx` con test de regresión del ingreso con contraseña
  - **RF:** RNF-4
- [ ] **T-09** `BiometricSignInButton` y `BiometricOffer` en `Sign.tsx` con tests
  - **RF:** RF-2, RF-4
- [ ] **T-10** `BiometricSettings` en Cuenta con tests y axe
  - **RF:** RF-5

## Bloque D — Cierre

- [ ] **T-11** Suites completas de back y front en verde
- [ ] **T-12** Verificación independiente sobre toda la spec
- [ ] **T-13** QA manual en Android e iPhone sobre HTTPS con la app instalada (criterio de finalización 5)
