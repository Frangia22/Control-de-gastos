# API Documentation

Base URL: `/v1`

## Health

- **URL**: `/health`
- **Method**: `GET`
- **Auth**: public
- **Description**: Checks that the process can reach the database.
- **Response**:
  - `200 OK`: `{ status: 'ok' }`
  - `503 Service Unavailable`: `{ status: 'error' }`

The token only identifies the user: on every authenticated request the server reads the account status and the role from the database, so disabling a user or changing their role applies immediately instead of when the token expires. (The role and permissions claims inside the token are for the client UI only; the server ignores them.) Every authenticated route answers `503 { error: 'Servicio no disponible' }` (not `401`) when the database cannot be reached to confirm the session, so clients keep the session. `REDIS_URL` (for example `redis://127.0.0.1:6379`) shares auth and OAuth rate limits across processes. Without it, each process keeps its own counters. `PUBLIC_API_URL` is the public origin of this API (no trailing path). OAuth discovery uses it. In production a missing value responds 500 instead of trusting the `Host` header. `SMTP_ALLOW_INVALID_CERT=true` is the only way to accept an invalid SMTP certificate.

## Authentication (`/v1/auth`)

### Sign In

- **URL**: `/`
- **Method**: `POST`
- **Description**: Authenticates a user and returns a token.
- **Request Body**:
  - `email` (string, required): User's email.
  - `password` (string, required): User's password.
- **Response**:
  - `200 OK`: Returns the token.
  - `401 Unauthorized`: `{ error: 'Usuario o contraseña incorrectos' }` for an unknown user or a wrong password. The two cases use the same response.
  - `403 Forbidden`: User disabled. Only returned when the password is correct, so a wrong password on a disabled account is the same generic `401`. If several accounts share the login, the one whose password matches is used.
  - `429 Too Many Requests`: 10 attempts per minute per IP, and 10 per 15 minutes per account and IP pair (so a third party cannot lock someone out of their own login). With `REDIS_URL` the counters are shared across processes; otherwise each process keeps its own. If Redis fails, the process falls back to its own in-memory counters and logs a warning; it never lets requests through unlimited. The in-memory counters hold up to 1000 keys; when full, the key hit the fewest times is dropped, so a flood of fake keys cannot reset the counter of an account under attack.

### Sign Up

- **URL**: `/sign-up` (`/sing-up` remains as an alias)
- **Method**: `POST`
- **Description**: Registers a new user with the `Cliente` role. Email format and the password policy are required.
- **Request Body**:
  - `firstname` (string): First name.
  - `lastname` (string): Last name.
  - `username` (string): Username.
  - `email` (string, required): Email.
  - `password` (string, required): Password.
- **Response**:
  - `200 OK`: `{ message: 'User created' }`
  - `400 Bad Request`: Email already in use (handled in create logic).

### Verify Token

- **URL**: `/verify-token`
- **Method**: `GET`
- **Description**: Verifies a session token. Send it in the `Authorization: Bearer` header. The `?token=` query still works for one release and should not be used for new clients. A password-reset token is rejected.
- **Response**:
  - `200 OK`: `{ message: 'User authenticado', decodedToken }`. The account must still exist and be active.
  - `401 { error: 'Token expirado' }`: the token expired (the web app listens for this one to end the session).
  - `401 { error: 'Token invalido' }`: bad signature, a password-reset token, or an account that was disabled or deleted. The web app ends the session on this and on `Token expirado`, and keeps it on any other answer (a `503` or a failed request).
  - `404 { error: 'No hay token' }`: no token sent.
  - `503 { error: 'Servicio no disponible' }`: the database cannot be reached to confirm the account, so clients keep the session.

### Forgot Password

- **URL**: `/forgot-password`
- **Method**: `POST`
- **Description**: Asks for a password-reset email. The response is the same whether or not the email exists.
- **Request Body**:
  - `email` (string, required): User's email.
- **Response**:
  - `200 OK`: `{ success: true, message: 'Si el correo está registrado, vas a recibir instrucciones para restablecer la contraseña.' }`
  - `429 Too Many Requests`: 5 requests per 15 minutes per IP and per email.

### Reset Password

- **URL**: `/reset-password`
- **Method**: `POST`
- **Description**: Sets a new password with a single-use token (`aud: password-reset`, 10 minutes). The token cannot be used as a session.
- **Request Body**:
  - `token` (string, required): Reset token.
  - `password` (string, required): New password. Same policy as sign-up.

### WebAuthn config

- **URL**: `/webauthn/config`
- **Method**: `GET`
- **Auth**: public
- **Description**: Reports whether biometric sign-in is configured. Does not expose RP ID or origins.
- **Response**:
  - `200 OK`: `{ enabled: boolean }`

### WebAuthn registration options

- **URL**: `/webauthn/registration/options`
- **Method**: `POST`
- **Auth**: `Authorization: Bearer <jwt>`
- **Description**: Creates a one-time registration challenge (5 minutes) for a platform authenticator.
- **Response**:
  - `200 OK`: `{ challengeId, options }`
  - `401 Unauthorized`: `{ error: 'No hay token' }` or `{ error: 'Token invalido' }`
  - `409 Conflict`: `{ message: 'Ya tenés 5 dispositivos con huella. Quitá uno desde Cuenta para agregar otro.' }`
  - `503 Service Unavailable`: `{ error: 'BIOMETRIC_UNAVAILABLE', message: 'El ingreso con huella no está disponible en este momento.' }`

### WebAuthn registration verify

- **URL**: `/webauthn/registration/verify`
- **Method**: `POST`
- **Auth**: `Authorization: Bearer <jwt>`
- **Request Body**:
  - `challengeId` (string, required)
  - `response` (object, required): browser registration response
  - `deviceLabel` (string): device label, trimmed to 64 characters
- **Response**:
  - `201 Created`: `{ id, deviceLabel, createdAt }`
  - `400 Bad Request`: challenge missing, used, expired, or not owned by the user, or the credential could not be stored
  - `409 Conflict`: same limit message as registration options
  - `503 Service Unavailable`: same unavailable body as config's disabled state

### WebAuthn authentication options

- **URL**: `/webauthn/authentication/options`
- **Method**: `POST`
- **Auth**: public
- **Description**: Creates a one-time authentication challenge. Rate limited to 10 requests per IP every 60 seconds, shared with authentication verify.
- **Response**:
  - `200 OK`: `{ challengeId, options }`
  - `429 Too Many Requests`: `{ error: 'RATE_LIMITED', message: 'Demasiados intentos. Esperá un momento y volvé a intentar.' }` and header `Retry-After`
  - `503 Service Unavailable`: `{ error: 'BIOMETRIC_UNAVAILABLE', message: 'El ingreso con huella no está disponible en este momento.' }`

### WebAuthn authentication verify

- **URL**: `/webauthn/authentication/verify`
- **Method**: `POST`
- **Auth**: public, same rate limit as authentication options
- **Request Body**:
  - `challengeId` (string, required)
  - `response` (object, required): browser authentication response
- **Response**:
  - `200 OK`: `{ token, decodedToken }` (same shape as password sign-in)
  - `401 Unauthorized`: `{ error: 'No pudimos verificar tu huella. Ingresá con tu contraseña.', message: 'No pudimos verificar tu huella. Ingresá con tu contraseña.' }`
  - `403 Forbidden`: `{ error: 'Usuario deshabilitado', message: 'Usuario deshabilitado' }`
  - `429 Too Many Requests`: same body and `Retry-After` as authentication options
  - `503 Service Unavailable`: same unavailable body

### WebAuthn credentials

- **URL**: `/webauthn/credentials`
- **Method**: `GET`
- **Auth**: `Authorization: Bearer <jwt>`
- **Description**: Lists the caller's active credentials. The public key is never returned.
- **Response**:
  - `200 OK`: `[{ id, deviceLabel, createdAt, lastUsedAt }]`

### WebAuthn revoke credential

- **URL**: `/webauthn/credentials/:id`
- **Method**: `DELETE`
- **Auth**: `Authorization: Bearer <jwt>`
- **Description**: Revokes one of the caller's credentials. Another user's credential responds as not found.
- **Response**:
  - `200 OK`: `{ message: 'Dispositivo quitado' }`
  - `404 Not Found`: credential missing or owned by someone else

---

## Users (`/v1/users`)

### Get All Users

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewUsers` permission)
- **Description**: Retrieves a list of all users. `page` and `size` use the same limits as movements (`size` max 100).

### Get One User

- **URL**: `/:id`
- **Method**: `GET`
- **Requires Auth**: Yes. The caller may read their own id. Reading another user requires `viewUsers`.
- **Description**: Retrieves a specific user by ID.
- **Params**:
  - `id` (integer): User ID.
- **Response** `404`: `{ "error": "Usuario no encontrado" }`.

### Create User

- **URL**: `/`
- **Method**: `POST`
- **Requires Auth**: Yes (`createUser` permission)
- **Description**: Creates a new user (admin function). Duplicate emails are rejected.
- **Request Body**:
  - Same as Sign Up, plus `idRol` (integer).

### Update User

- **URL**: `/:id`
- **Method**: `PUT`
- **Requires Auth**: Yes. A user may update only their own profile; updating another user requires the `updateUser` permission (`403` otherwise). `idRol` and `status` are ignored unless the token includes `updateUser`. A new password must satisfy the password policy. Changing `email` or `username` of your own account requires the current password in `password` (`400` if missing, `403` if wrong); an admin with `updateUser` editing another user does not need it. Sending `newPassword` always requires the target's current `password`. An `email` or `username` already used by another account (in either column) responds `409`, including when two requests race and the database unique index rejects the second one.
- **Description**: Updates user details.
- **Params**:
  - `id` (integer): User ID.
- **Request Body**:
  - Fields to update (firstname, lastname, etc.).

### Update User Status

- **URL**: `/status/:id`
- **Method**: `PUT`
- **Requires Auth**: Yes (`updateUser` permission)
- **Description**: Updates user status (active/inactive). Disabling the last active Admin responds `400`; the same rule applies to a `PUT /users/:id` that disables an admin or sends an `idRol` (it is checked even when the role is unchanged, and passes as long as the account stays an active admin).
- **Params**:
  - `id` (integer): User ID.
- **Request Body**:
  - `status` (boolean or `0`/`1`). Any other field is ignored.

### Delete User

- **URL**: `/:id`
- **Method**: `DELETE`
- **Requires Auth**: Yes (`deleteUser` permission)
- **Description**: Deletes one or more users (`id` may be a comma-separated list, at most 20). Every id must be a positive integer. The caller cannot delete themselves or the last active Admin user (`400`). That check runs in a transaction that locks the active admins and decides from the rows as they are under the lock, so two admins deleting each other at the same time cannot both succeed.
- **Params**:
  - `id` (integer): User ID.

---

## Currencies (`/v1/currencies`)

> **Fuente de verdad del dominio:** [specs/001-finance-tracking/movements.md](../specs/001-finance-tracking/movements.md) (catálogo compartido)

### Get All Currencies

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Returns the shared currency catalog (ARS, USD, EUR).
- **Response** `200 OK`:
  ```json
  [
    { "id": 1, "code": "ARS", "name": "Peso argentino", "symbol": "$", "status": true },
    { "id": 2, "code": "USD", "name": "Dólar estadounidense", "symbol": "US$", "status": true },
    { "id": 3, "code": "EUR", "name": "Euro", "symbol": "€", "status": true }
  ]
  ```

---

## Movements (`/v1/movements`)

> **Fuente de verdad del dominio:** [specs/001-finance-tracking/movements.md](../specs/001-finance-tracking/movements.md)

### Get All Movements

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewMovements` permission)
- **Description**: Retrieves movements for the authenticated user. Each item includes `currencyCode` (original currency). Without `status`, the response shape, order (`date DESC`) and filters stay as before.
- **Query**:
  - `page` (integer, optional): page index, starting at 0. A non-integer or negative value falls back to `0`.
  - `size` (integer, optional): page size. Default `5`. Values above `100` are clamped to `100`. A value below `1` or a non-integer falls back to `5`.
  - `search` (string, optional): matches `date` or `detail`.
  - `type` (integer, optional): `1` = income, `2` = expense. Default `1`.
  - `status` (string, optional): `pending` (`status = false`) or `paid` (`status = true`). `pending` orders by `date ASC` across every month. Any other value responds `400` and does not query the database.
  - `count` (string, optional): `false` returns only `{ "dataRow": [...] }` for a compact "latest N" read: no `COUNT` query, no `User`/`MovementType` joins, no `totalItems`/`totalPages`. Use `type`, `size` and `count=false` instead of `/last-income` and `/last-expense` (for example `GET /movements?type=2&size=5&count=false` for the five latest expenses). Any other value keeps the paginated response.
- **Response** `200` when the page has rows (it used to be `201`). With `status`, the body also includes `summary` computed over the full filtered set, not the page:
  ```json
  {
    "dataRow": [{ "id": 41, "date": "2026-10-12", "detail": "Alquiler", "amount": 80000, "currencyCode": "ARS", "status": false }],
    "totalItems": 5,
    "totalPages": 2,
    "currentPage": 0,
    "summary": {
      "count": 5,
      "totalArs": 235000,
      "oldestDate": "2026-10-12",
      "overdueCount": 4,
      "conversionStatus": "ok"
    }
  }
  ```
  `summary.count` is the filtered total. `totalArs` converts each currency to ARS with the same rates as `movements-total-and-quantity`. `overdueCount` counts pending rows whose `date` is before today in `America/Argentina/Buenos_Aires`. `conversionStatus: "unavailable"` means the rate APIs failed and `totalArs` is `null`, never `0`.
- **Response** `200` when there are no rows: `{ "message": "there are no movements", "dataRow": [] }`. If `status` was sent, `summary` is included: `{ "count": 0, "totalArs": 0, "oldestDate": null, "overdueCount": 0, "conversionStatus": "ok" }`.
- **Response** `400`: `{ "error": "Estado inválido. Usá pending o paid." }`.
- **Spec**: [specs/008-finance-tracking-dashboard-pending/spec.md](../specs/008-finance-tracking-dashboard-pending/spec.md).

### Get Movement Totals and Quantity (legacy)

> **Deprecated.** Use `GET /movements/summary`: its `totals.income` and `totals.expense` carry the same amount, quantity and percentage. The route still answers, with the headers `Deprecation: true`, `X-Legacy-Route` and `Link: <...>; rel="successor-version"`. Plan to remove it in a later release.

- **URL**: `/movements-total-and-quantity`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Query**:
  - `type` (integer, optional): `1` = income, `2` = expense. Default `1`.
- **Description**: Monthly total and quantity for the movement type, converted to ARS.
- **Response** `200 OK` (conversión disponible):
  ```json
  {
    "conversionStatus": "ok",
    "quantityTotal": 5,
    "amountTotal": 150000,
    "percentageChange": "12.5",
    "exchangeRates": { "USD": 1345.5, "EUR": 1460.2, "source": "dolarapi" }
  }
  ```
- **Exchange rates**: cached for 15 minutes. Requests that arrive while the rates are being fetched share that one fetch, each upstream request times out after 4 seconds, and a failure is not cached, so the next request tries again.
- **Response** (APIs de cotización caídas):
  ```json
  {
    "conversionStatus": "unavailable",
    "conversionMessage": "No se pudieron calcular los totales convertidos.",
    "quantityTotal": 5,
    "amountTotal": null,
    "percentageChange": null
  }
  ```

### Get History Movements (annual, per currency — RF-6b)

- **URL**: `/history-movements`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Annual history with totals **per currency per month**. Does not convert to a unified ARS total.
- **Query**: `year` (integer 2000-2100, optional): defaults to the current year. It reads the whole year in one query.
- **Response** `200 OK`:
  ```json
  [
    {
      "Mes": "Agosto",
      "year": 2026,
      "byCurrency": {
        "ARS": { "income": 850000, "expense": 30000 },
        "USD": { "income": 0, "expense": 30 },
        "EUR": { "income": 0, "expense": 0 }
      }
    }
  ]
  ```

### Get Summary

- **URL**: `/summary`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewMovements` permission)
- **Query**:
  - `month` (integer 1-12) and `year` (integer 2000-2100), optional but only together. Without them it is the current month. The response compares with the month before the one asked for. One without the other, or a value out of range, responds `400 { "error": "..." }`.
- **Description**: The month at a glance, converted to ARS: balance, income and expense, how many movements make up each, and how they compare with the previous month. One request replaces `/balance` plus one `/movements-total-and-quantity` per type.
- **Response** `200 OK`:
  ```json
  {
    "conversionStatus": "ok",
    "balance": 820000,
    "income": 850000,
    "expense": 30000,
    "percentageChange": "5.0",
    "totals": {
      "income": { "amount": 850000, "quantity": 4, "percentageChange": "12.5" },
      "expense": { "amount": 30000, "quantity": 7, "percentageChange": "-3.0" }
    },
    "exchangeRates": { "USD": 1345.5, "EUR": 1460.2 }
  }
  ```
  When the rate APIs fail: `conversionStatus: "unavailable"`, `conversionMessage`, `balance`, `income`, `expense` and `percentageChange` are `null`, and `totals.income` and `totals.expense` still carry their `quantity` with `amount` and `percentageChange` in `null`.

### Get Breakdown

- **URL**: `/breakdown`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewMovements` permission)
- **Query**:
  - `by` (string, optional): `category` (default) or `day`. Any other value responds `400`.
  - `month`, `year` (optional): used by `by=category`; without them it is the current month.
- **Description**: Expense breakdown. `by=category` answers what `/expenses-by-category` answered (`{ conversionStatus, data: [{ category, amount }], exchangeRates }`). `by=day` answers what `/monthly-stats` answered (`topCategory`, `topDay`, `savingsPercentage`, `categoryRanking`, `exchangeRates`). The two shapes differ on purpose to keep current clients working; unifying them is a contract change that needs its own spec.

### Legacy movement routes

These still answer with the `Deprecation: true`, `X-Legacy-Route` and `Link: <...>; rel="successor-version"` headers. The web app no longer calls them. Every use is logged as `Legacy route used: <METHOD> <path> (use <successor>) client=<user agent>` (query string left out), so they can be removed once the log shows nobody calls them. The removal checklist is in `docs/plans/api-hardening-and-consolidation.md`.

| Legacy route | Use instead |
|---|---|
| `GET /movements/last-income` | `GET /movements?type=1&size=5&count=false` |
| `GET /movements/last-expense` | `GET /movements?type=2&size=5&count=false` |
| `GET /movements/balance` | `GET /movements/summary` |
| `GET /movements/movements-total-and-quantity` | `GET /movements/summary` (`totals`) |
| `GET /movements/expenses-by-category` | `GET /movements/breakdown?by=category` |
| `GET /movements/monthly-stats` | `GET /movements/breakdown?by=day` |

Every `GET` under `/movements` answers `200` (some used to answer `201`).

### Create Movement

- **URL**: `/`
- **Method**: `POST`
- **Requires Auth**: Yes (`Authorization: Bearer`)
- **Description**: Creates a new financial movement for the authenticated user. `idUser` in the body is ignored.
- **Request Body**:
  - `date` (date): Date of movement.
  - `detail` (string): Description.
  - `amount` (float): Amount (**must be > 0**).
  - `currencyCode` (string, optional): `ARS` | `USD` | `EUR`. Default `ARS`.
  - `idMovementType` (integer): Type (Income/Expense).
  - `idWayToPay` (integer): Payment method.
  - `idCategory` (integer): Category ID.
  - `status` (boolean): Status.
  - `notes` (string): Additional notes.

### Update Movement

- **URL**: `/:id`
- **Method**: `PUT`
- **Requires Auth**: Yes (`Authorization: Bearer`)
- **Description**: Updates a movement owned by the authenticated user.
- **Params**:
  - `id` (integer): Movement ID.
- **Request Body**:
  - Fields to update (including `currencyCode` from catalog).

### Delete Movement

- **URL**: `/:id`
- **Method**: `DELETE`
- **Requires Auth**: Yes (`Authorization: Bearer`)
- **Description**: Deletes a movement owned by the authenticated user.
- **Params**:
  - `id` (integer): Movement ID.

---

## Budgets (`/v1/budgets`)

### Create Budget

- **URL**: `/`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Description**: Creates or updates the caller's budget for a category (one row per user and category). Other body fields are ignored.
- **Request Body**:
  - `idCategory` (integer, required): Category ID. Must exist.
  - `amount` (float, required): Budget limit, greater than 0.

### Get Budgets

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Retrieves all budgets for the user.

### Get Budgets Status

- **URL**: `/status`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Retrieves status of budgets (spent vs limit in ARS). Expenses in any currency are converted to ARS for comparison.
- **Response** `200 OK`:
  ```json
  {
    "conversionStatus": "ok",
    "budgets": [
      {
        "id": 1,
        "amount": 50000,
        "spent": 45365,
        "percentage": 90.73,
        "remaining": 4635
      }
    ],
    "exchangeRates": { "USD": 1345.5, "EUR": 1460.2 }
  }
  ```
- **Response** (cotización no disponible): `conversionStatus: "unavailable"`, `spent` and `percentage` are `null`.

### Update Budget

- **URL**: `/:id`
- **Method**: `PUT`
- **Requires Auth**: Yes
- **Description**: Updates a budget owned by the authenticated user. Another user's budget responds `404`.
- **Params**:
  - `id` (integer): Budget ID.
- **Request Body**:
  - `amount` (float): New amount.

### Delete Budget

- **URL**: `/:id`
- **Method**: `DELETE`
- **Requires Auth**: Yes
- **Description**: Deletes a budget owned by the authenticated user. Another user's budget responds `404`.

---

## Wallet Presets (`/v1/wallet-presets`)

> **Fuente de verdad del dominio:** [specs/002-finance-tracking-multimoney/savings.md](../specs/002-finance-tracking-multimoney/savings.md)

### Get All Wallet Presets

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Returns shared suggested wallet names (Takenos, Ripio, Lemon, etc.).
- **Response** `200 OK`:
  ```json
  [
    { "id": 1, "name": "Takenos", "status": true },
    { "id": 2, "name": "Ripio", "status": true }
  ]
  ```

---

## Savings (`/v1/savings`)

> **Fuente de verdad del dominio:** [specs/002-finance-tracking-multimoney/savings.md](../specs/002-finance-tracking-multimoney/savings.md)

### List Wallets

- **URL**: `/wallets`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Lists all wallets for the authenticated user with balances per currency and optional `totalConvertedArs`.
- **Response** `200 OK`:
  ```json
  [
    {
      "id": 5,
      "idUser": 7,
      "name": "Ripio",
      "idWalletPreset": 2,
      "balances": [
        { "currencyCode": "ARS", "amount": 0 },
        { "currencyCode": "USD", "amount": 150 },
        { "currencyCode": "EUR", "amount": 0 }
      ],
      "totalConvertedArs": 201825,
      "conversionAvailable": true,
      "createdAt": "2026-08-28T12:00:00.000Z"
    }
  ]
  ```

### Create Wallet

- **URL**: `/wallets`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Request Body**:
  - `name` (string, required): Wallet name (unique per user).
  - `idWalletPreset` (integer, optional): Suggested preset ID.
  - `initialBalances` (array, optional): `[{ currencyCode, amount }]` — amount must be > 0.
- **Response** `201 Created`: wallet object (same shape as list item).

### Get Wallet by ID

- **URL**: `/wallets/:id`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Wallet detail including `transactions` history (newest first).
- **Errors**: `404` — wallet not found or not owned by user.

### Rename Wallet

- **URL**: `/wallets/:id`
- **Method**: `PATCH`
- **Requires Auth**: Yes
- **Request Body**:
  - `name` (string, required): New name (unique per user).
- **Response** `200 OK`: updated wallet object.

### Delete Wallet

- **URL**: `/wallets/:id`
- **Method**: `DELETE`
- **Requires Auth**: Yes
- **Description**: Deletes wallet only if all currency balances are zero. The wallet row is locked while the balances are checked, so a deposit made at the same time cannot be lost.
- **Response** `200 OK`: `{ "message": "Wallet eliminada correctamente." }`
- **Error** `400`: wallet has non-zero balance.

### Register Wallet Transaction (deposit / withdrawal)

- **URL**: `/wallets/:id/transactions`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Request Body**:
  - `type` (string, required): `deposit` | `withdrawal`
  - `amount` (float, required): Must be > 0.
  - `currencyCode` (string, required): `ARS` | `USD` | `EUR`
  - `date` (date, optional): Defaults to now.
  - `notes` (string, optional)
  - `linkMonthlyFlow` (boolean, optional): If `true`, creates linked monthly movement.
  - `idCategory` (integer, required when linking): Category for monthly movement.
  - `idWayToPay` (integer, required when linking): Payment method.
  - `detail` (string, optional): Detail for linked monthly movement.
- **Description**:
  - `deposit` + link → monthly **expense**.
  - `withdrawal` + link → monthly **income**.
- **Response** `201 Created`: `{ transaction, wallet }`
- **Error** `400`: insufficient balance on withdrawal.

### Update Wallet Transaction

- **URL**: `/transactions/:transactionId`
- **Method**: `PATCH`
- **Requires Auth**: Yes
- **Request Body**:
  - `amount`, `currencyCode`, `date`, `notes` (optional fields to update)
  - `syncLinkedMovement` (boolean, optional): Propagate amount/currency to linked monthly movement.
- **Response** `200 OK`: `{ transaction, wallet }`
- **Error** `400`: the edit would leave a currency below zero. This covers lowering a deposit that later withdrawals depend on, moving a transaction to another currency, and raising a withdrawal past the balance. A balance that was already negative may stay as it is, but an edit cannot make it worse.
- **Concurrency**: the wallet row is locked while the edit is checked, so two edits at once cannot both pass the balance check.

### Delete Wallet Transaction

- **URL**: `/transactions/:transactionId`
- **Method**: `DELETE`
- **Requires Auth**: Yes
- **Description**: Deletes transaction; cascades to linked monthly movement if present.
- **Response** `200 OK`: `{ message, wallet }`
- **Error** `400`: deleting a deposit would leave a currency below zero because later withdrawals depend on it. The wallet row is locked while this is checked.

### Transfer Between Wallets

- **URL**: `/transfers`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Description**: Atomic withdrawal from source + deposit to destination (same currency only).
- **Request Body**:
  - `fromWalletId` (integer, required)
  - `toWalletId` (integer, required)
  - `amount` (float, required): Must be > 0.
  - `currencyCode` (string, required): `ARS` | `USD` | `EUR`
  - `date` (date, optional)
  - `notes` (string, optional)
  - `linkMonthlyFlow` (boolean, optional): Creates monthly expense (withdrawal) + income (deposit).
  - `idCategoryExpense` (integer, required when linking)
  - `idCategoryIncome` (integer, required when linking)
  - `idWayToPay` (integer, required when linking)
  - `detailExpense`, `detailIncome` (string, optional)
- **Response** `201 Created`:
  ```json
  {
    "transferGroupId": "uuid",
    "linkedMovementIds": [1044, 1045],
    "monthlyFlowLinked": true,
    "fromWallet": { },
    "toWallet": { }
  }
  ```
- **Errors** `400`: same wallet, insufficient balance, missing categories when linking.

### Get Savings Total

- **URL**: `/total`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Sum of all wallet balances converted to ARS (dashboard optional block).
- **Response** `200 OK` (conversion available):
  ```json
  {
    "conversionStatus": "ok",
    "savingsTotalArs": 296715,
    "walletsCount": 3
  }
  ```
- **Response** (conversion unavailable):
  ```json
  {
    "conversionStatus": "unavailable",
    "conversionMessage": "No se pudieron calcular los totales convertidos.",
    "savingsTotalArs": null
  }
  ```

---

## User Dashboard Preferences (`/v1/users/preferences`)

> **Fuente de verdad del dominio:** [specs/002-finance-tracking-multimoney/savings.md](../specs/002-finance-tracking-multimoney/savings.md) (RF-13)

### Get Dashboard Preferences

- **URL**: `/dashboard`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Returns whether the savings total card is shown on the dashboard.
- **Response** `200 OK`:
  ```json
  { "showSavingsTotalOnDashboard": false }
  ```

### Update Dashboard Preferences

- **URL**: `/dashboard`
- **Method**: `PATCH`
- **Requires Auth**: Yes
- **Request Body**:
  - `showSavingsTotalOnDashboard` (boolean, required)
- **Response** `200 OK`: updated preferences object.

---

## Categories (`/v1/categories`)

### Get Categories

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Shared category catalog. Requires a session.

---

## Way To Pay (`/v1/way-to-pay`)

### Get Payment Methods

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Shared payment-method catalog. Requires a session.

---

## Roles (`/v1/rols`)

### Get Roles

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewRols` permission)
- **Description**: Retrieves all roles. `GET /permissions` requires `viewPermissions`. `GET /and-permissions` and `GET /:id` require `viewRols`. Creating a role requires `createRol`. Updating a role, assigning a permission, or `DELETE /:idRol/permissions/:idPermission` requires `updateRol`. Deleting a role requires `deleteRol`. A role that still has users cannot be deleted. Permissions cannot be removed from the Admin role while only one admin user exists.

### Create Role

- **URL**: `/`
- **Method**: `POST`
- **Description**: Creates a new role.
- **Request Body**:
  - `rolName` (string): Name of the role.
  - `status` (boolean): Status.

### Assign Permission

- **URL**: `/assign-permission`
- **Method**: `POST`
- **Requires Auth**: Yes (`updateRol` permission)
- **Description**: Assigns a permission to a role.

### Remove Permission

- **URL**: `/:idRol/permissions/:idPermission`
- **Method**: `DELETE`
- **Requires Auth**: Yes (`updateRol` permission)
- **Description**: Removes a permission from a role.
- **Request Body**:
  - `idRol` (integer): Role ID.
  - `idPermission` (integer): Permission ID.

---

## Unique accounts

`Users.email` and `Users.username` each have a unique index (migration `20261212000001`), so the database, not only the code, refuses a repeated value when two requests arrive together. The columns use a case- and accent-insensitive collation: `Ana@x.com` and `ana@x.com` are the same value, as they already were at sign-in. Several `NULL` values are allowed. A request rejected by the index answers like the normal duplicate check: sign-up `400`, admin create `400`, profile edit `409`.

The index covers each column on its own. A username equal to someone else's email is still blocked only by the code check, because sign-in looks accounts up by either column.

The migration refuses to run while two accounts share a value and lists their ids; it never deletes or renames accounts. Check first with:

```sql
SELECT GROUP_CONCAT(id ORDER BY id) AS ids FROM Users GROUP BY email HAVING COUNT(*) > 1;
SELECT GROUP_CONCAT(id ORDER BY id) AS ids FROM Users GROUP BY username HAVING COUNT(*) > 1;
```

## Expired data cleanup

Not an endpoint: a job inside the server process (`services/purgeExpired.js`, started from `bin/www`) that runs 1 minute after start and every 6 hours. It deletes in batches of 500, at most 20 batches per table per run, and one table failing never stops the others (the failure is logged).

| Table | Deleted when |
|---|---|
| `McpOAuthAuthorizationCodes` | expired more than 1 day ago |
| `WebAuthnChallenges` | expired more than 1 day ago |
| `McpOAuthTokens` | created more than 31 days ago (a refresh token lives 30 days from the row's creation) |
| `McpPendingOperations` | not `confirmed` and expired more than 7 days ago |
| `SentNotifications` | sent more than 62 days ago (an alert identifier carries its month or day, so an older mark can no longer stop a duplicate) |

Confirmed pending operations are kept as the record of what the assistant changed. Revoked OAuth tokens are kept until the refresh lifetime is over, because they are what detects a replayed refresh token. After that a replayed token answers `invalid_grant` like any unknown one, but no longer revokes the authorization, and it could not be used anyway.

Set `PURGE_EXPIRED_DATA=false` to turn the job off in an instance (for example, to run it from a cron on one instance only). Several instances running it is safe: deleting is idempotent.

## Projections (`/v1/projections`)

### Get Projections

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Projects the balance for the next three months in ARS. The average monthly change is the net balance (income minus expense) of the last three full months divided by 3, added on top of the current accumulated balance. The database adds the amounts up per currency and type (`SUM ... GROUP BY`), so the work does not grow with the number of movements, and it takes two reads in total.
- **Response** `200 OK`:
  ```json
  {
    "conversionStatus": "ok",
    "projections": [
      { "month": "January 2027", "projectedBalance": 7700, "averageChange": 1700 }
    ]
  }
  ```
  When the rate APIs fail or there is no user: `{ "conversionStatus": "unavailable", "conversionMessage": "...", "projections": [] }`.

## Notifications (`/v1/notifications`)

### Get Notifications

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Alerts for the authenticated user. **Read only**: it never sends a push and never stores anything (it used to do both on every call). It runs a fixed number of queries however many categories exist.
- **Response** `200 OK`: an array of `{ type, message, identifier, category }`:
  - `budget_alert` (`type: alert`): a category whose spending grew more than 30% against last month. Both months are compared in ARS, so currencies are never added raw. If the exchange rates are unavailable these alerts are skipped and the rest still answer.
  - `missing_income` (`type: warning`): an income of last month with no income of the same amount and category this month, once the day it used to arrive has passed.
  - `pending_movements` (`type: info`): movements still pending after 30 days. Pending means any text the app stores for it (`Pendiente`, `No pagado`, `0`, `false`), not only `Pendiente`.

### Dispatch Notifications

- **URL**: `/dispatch`
- **Method**: `POST`
- **Requires Auth**: Yes. Rate limited to 5 requests per minute per IP (`429` with `Retry-After`).
- **Description**: Builds the same notifications and sends each one as a push to the caller's subscriptions, once. A notification is marked as sent **before** the push goes out, so two requests at the same time cannot both send it, and one already sent is skipped. The unique `(idUser, identifier)` index of migration `20261211000001` closes the remaining race; apply it before relying on this under concurrency. Without VAPID configured nothing is delivered. The web app calls it at most once every 6 hours while the user is signed in, and only from a browser that has the push permission granted and a push subscription, because an alert is marked as sent the moment it goes out.
- **Response** `200 OK`: `{ "sent": 2 }` (how many were newly sent).

## Push Notifications (`/v1/push`)

### Subscribe

- **URL**: `/subscribe`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Description**: Subscribes a user to push notifications.
- **Request Body**:
  - `endpoint` (string): Push service endpoint.
  - `keys` (object):
    - `p256dh` (string): User public key.
    - `auth` (string): User auth secret.

### Unsubscribe

- **URL**: `/unsubscribe`
- **Method**: `DELETE`
- **Requires Auth**: Yes
- **Description**: Unsubscribes a user device.
- **Request Body**:
  - `endpoint` (string): The endpoint to remove.

### Send Test Notification

- **URL**: `/test`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Description**: Sends a test notification to the user.

### Get VAPID Key

- **URL**: `/vapid-public-key`
- **Method**: `GET`
- **Description**: Returns the VAPID public key.

---

## MCP OAuth (`/v1/mcp/oauth`) — Spec 006

### Authorize

- **URL**: `/authorize`
- **Method**: `GET`
- **Query**: `client_id`, `redirect_uri`, `code_challenge`, `state` (opcional). `source=web` responde `400 WEB_OAUTH_REMOVED`.
- **Auth**: sin JWT en la query. Sin sesión redirige a `/sign-in?next=/ai-connections/consent?...`.
- **Response**: redirect al consentimiento del front. El front llama a `/decision` con `Authorization: Bearer`.

### Decision

- **URL**: `/decision`
- **Method**: `POST`
- **Auth**: JWT web en header
- **Body**: `{ "clientId", "redirectUri", "codeChallenge", "state", "approved": true }`
- **Response**: `{ "redirect": "<redirect_uri>?code=..." }`. Si `approved` no es true, el redirect lleva `error=access_denied`.
- **Errors**: `400 INVALID_REDIRECT` si el host no está registrado. Un loopback registrado acepta otro puerto.

### Register

- **URL**: `/register`
- **Method**: `POST`
- **Auth**: no
- **Body**: `{ "client_name": "Claude", "redirect_uris": ["https://claude.ai/callback"] }`
- **Response** `201`: `{ "client_id", "client_name", "redirect_uris" }`
- **Errors**: `400` si la URI no es `https` ni loopback.

### Token

- **URL**: `/token`
- **Method**: `POST`
- **Body**: `grant_type=authorization_code` con `code`, `code_verifier`, `client_id`, o `grant_type=refresh_token` con `refresh_token` y `client_id`
- **Response**: `{ access_token, refresh_token, token_type, expires_in }`
- **Errors**: el código se canjea una sola vez. El refresh anterior queda revocado al renovar.

---

## MCP Connections (`/v1/mcp/connections`) — Spec 003

### List

- **URL**: `/`
- **Method**: `GET`
- **Auth**: JWT web
- **Response**: `[{ id, clientId, clientLabel, createdAt, status }]`

### Revoke

- **URL**: `/:authorizationId`
- **Method**: `DELETE`
- **Auth**: JWT web
- **Response**: `204 No Content`

---

## MCP Personal Access Tokens (`/v1/mcp/personal-access-tokens`) — Spec 003 Entrega 2.1

### Create

- **URL**: `/`
- **Method**: `POST`
- **Auth**: JWT web
- **Body**: `{ "label": "Notebook Cursor" }`
- **Response** `201`:
  ```json
  {
    "id": 3,
    "label": "Notebook Cursor",
    "tokenPrefix": "ft_pat_a1b2c3d4",
    "createdAt": "2026-08-29T22:00:00.000Z",
    "token": "ft_pat_<secreto_completo_solo_aqui>"
  }
  ```
- **Errors**: `409` si el usuario ya tiene 5 tokens activos.

### List

- **URL**: `/`
- **Method**: `GET`
- **Auth**: JWT web
- **Response**: `[{ id, label, tokenPrefix, createdAt }]` (sin secreto).

### Revoke

- **URL**: `/:tokenId`
- **Method**: `DELETE`
- **Auth**: JWT web
- **Response**: `204 No Content`

---

## MCP Setup (`/v1/mcp/setup`) — Spec 003 Entrega 2.1

- **URL**: `/`
- **Method**: `GET`
- **Auth**: JWT web
- **Response**:
  ```json
  {
    "mcpUrl": "http://localhost:4001/v1/mcp",
    "oauthDiscoveryUrl": "http://localhost:4001/.well-known/oauth-authorization-server",
    "clients": [
      {
        "clientId": "cursor-desktop",
        "label": "Cursor",
        "mcpJsonOAuth": { "mcpServers": { "finance-tracking": { "url": "...", "auth": { "CLIENT_ID": "cursor-desktop", "scopes": ["mcp:tools"] } } } },
        "mcpJsonPat": { "mcpServers": { "finance-tracking": { "url": "...", "headers": { "Authorization": "Bearer ft_pat_<tu_token>" } } } }
      }
    ]
  }
  ```

---

## OAuth iniciado por el cliente — Spec 006

1. El cliente abre `GET /v1/mcp/oauth/authorize` con PKCE. El servidor no recibe el JWT en la query.
2. El navegador entra a `/ai-connections/consent`. Si no hay sesión, pasa por `/sign-in?next=` y vuelve.
3. Autorizar llama `POST /v1/mcp/oauth/decision` con el header `Authorization` y el navegador sigue el `redirect` devuelto.
4. El cliente canjea el código en `/token`. A la hora renueva con `refresh_token`.
5. Grok y Cursor local siguen usando el token personal. El botón de Conexiones de IA no abre `localhost:8787` ni marca un cliente como conectado.

---

## MCP Transport (`/v1/mcp`) — Spec 003

- **URL**: `/`
- **Methods**: `POST`, `GET` (Streamable HTTP)
- **Auth**: `Authorization: Bearer <mcp_access_token>` **o** `Bearer ft_pat_<token>`. Grok usa solo ese header; no hay `X-API-Key`.
- **Rate limit**: 60 solicitudes por Bearer cada 60 segundos. Al superarlas: `429` `{ "error": "RATE_LIMITED", "message": "..." }` y header `Retry-After`.
- **Body**: máximo 64 KB. Si se supera: `413` `{ "error": "PAYLOAD_TOO_LARGE", "message": "..." }`.
- **Tools**: `proposeIncome`, `proposeExpense`, `proposeMovementUpdate`, `proposeMovementStatus`, `proposeMovementDelete`, `proposeBudget`, `proposeWallet`, `proposeSavingsDeposit`, `proposeSavingsWithdrawal`, `confirmWrite`, `listMovements`, `getMonthlySummary`, `getCategoryBreakdown`, `getSavingsTotal`, `listCategories`, `listWaysToPay`, `listWallets`, `getYearSummary`, `getBudgetStatus`, `listWalletTransactions`
- `getMonthlySummary` acepta `month` (1–12) y `year`. Sin ellos usa el mes UTC en curso. Un mes futuro responde `INVALID_PERIOD`.
- `proposeIncome` y `proposeExpense` aceptan `status` (boolean, opcional; si falta queda `true`), `reference` y `notes` (texto opcional, hasta 255 caracteres; se recortan y el vacío se guarda como `null`). Con `status: false` el resumen dice que queda pendiente de pago. Al confirmar, el movimiento se guarda con el mismo texto que la web: `status: true` queda `Pagado` y `status: false` queda `Pendiente`.
- `listMovements` acepta `from`, `to`, `type` (`income`|`expense`), `categoryName`, `status` (boolean), `currencyCode`, `limit` (máximo 100) y `offset`. La respuesta suma `totalCount` y `totalsArs`, ambos del filtro completo. Cada ítem empieza con `id` y sigue con `type`, `amount`, `currencyCode`, `categoryName`, `date`, `detail`, `status`, `reference` y `notes`. `status: false` devuelve solo pendientes. En la base `status` es texto (`Pagado`, `Pendiente`, `No pagado`, o `1`/`0`); la respuesta lo informa como booleano, o `null` si el movimiento no tiene estado. Una moneda fuera de ARS, USD o EUR responde `{ "error": "INVALID_CURRENCY", "message": "La moneda no está en el catálogo permitido." }` y no consulta movimientos.
- `getCategoryBreakdown` acepta `from`, `to` y `type` (`income`|`expense`, por defecto `expense`). Sin fechas usa el mes UTC en curso. `to` como `YYYY-MM-DD` incluye ese día hasta las 23:59:59.999 UTC. Responde `range`, `type`, `conversionStatus`, `items` (`categoryName`, `amountArs`, `percentage`, `count`) y `totalsArs` (`amount`, `count`). Un rango invertido o una fecha inválida responden `INVALID_PERIOD` («El rango de fechas no es válido.») y no consultan movimientos. Más de 366 días: «El rango no puede pasar de 366 días.». Sin cotización, `amountArs` y `totalsArs.amount` van en `null` con el mensaje de `CONVERSION_UNAVAILABLE`.
- `getYearSummary` acepta `year` y devuelve 12 meses.
- `getBudgetStatus` acepta `month` y `year` en UTC.
- `listWalletTransactions` acepta `walletName` y `limit` (máximo 50).

### Corregir, saldar y borrar movimientos — Spec 007

Todas estas tools requieren `confirmWrite`. Un movimiento de otro usuario y uno inexistente responden igual: `{ "error": "MOVEMENT_NOT_FOUND", "message": "No encontramos ese movimiento." }`.

- `proposeMovementUpdate` exige `movementId` (entero positivo) y al menos uno de `amount`, `currencyCode`, `categoryName`, `wayToPayName`, `date`, `detail`, `status`, `reference`, `notes`. El resumen muestra «antes → después». Sin datos: `INVALID_MOVEMENT` «Indicá al menos un dato para corregir.». Categoría de otro tipo: «La categoría no corresponde al tipo del movimiento.». Datos inválidos: el primer mensaje de la validación de movimientos. No cambia el tipo, el usuario ni el canal. Al confirmar persiste solo los campos cambiados y responde `{ "entity": "movement", "id", "message": "Movimiento actualizado correctamente." }`. Si el movimiento ya no existe, no modifica nada.
- `proposeMovementStatus` exige `movementId` y `status` (boolean). Resumen: «Marcar como pagado…» o «Marcar como pendiente de pago…». Si ya tiene ese estado: `{ "error": "NO_CHANGE", "message": "Ese movimiento ya está marcado como pagado." }` (o «pendiente de pago») y no crea operación. Confirma como `movement_update` con solo `status`.
- `proposeMovementDelete` exige `movementId` entero. No acepta listas ni un id con coma. El resumen identifica el movimiento y termina con «Esta acción no se puede deshacer.». Confirmar responde `{ "entity": "movement", "id", "message": "Movimiento borrado correctamente." }`. Confirmar dos veces devuelve `already_confirmed` y no borra de nuevo. Borrar un movimiento no modifica wallets ni transacciones de wallet. Un movimiento creado por un depósito o retiro de ahorro vinculado al flujo mensual no guarda la referencia a esa transacción: borrarlo deja la wallet intacta.

### Presupuesto y wallet — Spec 007

- `proposeBudget` exige `categoryName` y `amount` (número mayor a cero, en ARS). Crea el presupuesto de esa categoría de egreso o cambia el monto si el usuario ya tiene uno. El resumen dice si crea o si cambia «antes → después». Categoría de ingreso: `{ "error": "INVALID_CATEGORY", "message": "Los presupuestos son solo para categorías de egreso." }`. Categoría inexistente: `CATEGORY_NOT_FOUND`. Monto inválido: `INVALID_AMOUNT`. Al confirmar responde `{ "entity": "budget", "id", "message": "Presupuesto guardado correctamente." }`. Si hay duplicados históricos de ese usuario y categoría, actualiza el de menor `id` y no toca los demás. No se agrega un índice único: dos confirmaciones simultáneas pueden dejar duplicados.
- `proposeWallet` exige `name` y acepta `initialBalances` (`{ currencyCode, amount }`, monto mayor a cero, moneda del catálogo). El resumen incluye el nombre y los saldos, o dice «sin saldo inicial». Nombre vacío o repetido: `{ "error": "INVALID_WALLET", "message": "..." }` en español y no crea operación. Al confirmar responde `{ "entity": "wallet", "id", "message": "Wallet creada correctamente." }`. Si el nombre se ocupó entre la propuesta y la confirmación, la operación no queda `confirmed`.

---

## `sourceChannel` (Spec 003)

Campos en `Movement` y `WalletTransaction`: `web` (default) | `mcp`. Escrituras vía `confirmWrite` persisten `mcp`.

## Error answers

- An error raised on purpose (validation, ownership, balance) answers with its own message and a `4xx` status.
- An unexpected failure answers `500` with the generic message `Error interno del servidor`. The cause is written to the server log with the method and path (query string left out) and is never sent to the client. This applies to the personal access token routes, the MCP setup, the OAuth connections and `GET /auth/verify-token`.
- A request from an origin that is not allowed answers `403 { "error": "Not allowed by CORS" }`.
- A body that is not valid JSON answers `400 { "error": "El cuerpo de la solicitud no es un JSON válido" }`, and one over the size limit answers `413 { "error": "La solicitud es demasiado grande" }`.

## MCP `confirmWrite` and push

- `confirmWrite` reads the pending operation with a row lock and marks it confirmed in the same transaction. Confirming the same operation twice at the same time saves it once: the second call answers `already_confirmed`. If saving fails, the operation stays pending and can be retried. An expired operation is recorded as expired and answers `410`.
  - **Known limit**: the save itself runs on its own database connection, not inside this transaction. If the database fails in the instant between the save committing and the operation being marked confirmed, the movement exists while the operation is still pending, and a retry would save it again. Each confirmation also holds one connection while the save uses a second, so as many simultaneous confirmations as the pool allows (5 by default) could wait on each other until the acquire timeout. Closing both gaps means passing one transaction through every write service.
- When push notifications are sent, every stored subscription is checked again against the allowed push hosts. One that no longer passes (for example saved before that check existed) is deleted and never contacted. Each deletion is logged with the host only, never the full endpoint.
