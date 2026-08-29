# API Documentation

Base URL: `/v1`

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
  - `404 Not Found`: User not found.
  - `401 Unauthorized`: Incorrect password.
  - `403 Forbidden`: User disabled.

### Sign Up

- **URL**: `/sing-up`
- **Method**: `POST`
- **Description**: Registers a new user.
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
- **Description**: Verifies if the current token is valid.
- **Headers**:
  - `Authorization`: Bearer token (implied by typical usage, though controller calls service which might verify req/res directly).
- **Response**:
  - `200 OK`: `{ message: 'User authenticado', decodedToken }`

### Forgot Password

- **URL**: `/reset-password`
- **Method**: `POST`
- **Description**: Sends a password reset email.
- **Request Body**:
  - `email` (string, required): User's email.

### Reset Password

- **URL**: `/forgot-password`
- **Method**: `POST`
- **Description**: Resets the password using a token.
- **Request Body**:
  - `token` (string, required): Reset token.
  - `password` (string, required): New password.

---

## Users (`/v1/users`)

### Get All Users

- **URL**: `/`
- **Method**: `GET`
- **Requires Auth**: Yes (`viewUsers` permission)
- **Description**: Retrieves a list of all users.

### Get One User

- **URL**: `/:id`
- **Method**: `GET`
- **Description**: Retrieves a specific user by ID.
- **Params**:
  - `id` (integer): User ID.

### Create User

- **URL**: `/`
- **Method**: `POST`
- **Description**: Creates a new user (admin function).
- **Request Body**:
  - Same as Sign Up, plus `idRol` (integer).

### Update User

- **URL**: `/:id`
- **Method**: `PUT`
- **Description**: Updates user details.
- **Params**:
  - `id` (integer): User ID.
- **Request Body**:
  - Fields to update (firstname, lastname, etc.).

### Update User Status

- **URL**: `/status/:id`
- **Method**: `PUT`
- **Requires Auth**: Yes (`updateUser` permission)
- **Description**: Updates user status (active/inactive).
- **Params**:
  - `id` (integer): User ID.
- **Request Body**:
  - `status` (boolean).

### Delete User

- **URL**: `/:id`
- **Method**: `DELETE`
- **Description**: Deletes a user.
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
- **Description**: Retrieves movements for the authenticated user. Each item includes `currencyCode` (original currency).

### Get Movement Totals and Quantity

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

### Get Monthly Statistics

- **URL**: `/monthly-stats`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Returns statistics for the current month.

### Get Balance

- **URL**: `/balance`
- **Method**: `GET`
- **Requires Auth**: Yes
- **Description**: Returns the current month balance (income, expense, balance) converted to ARS.
- **Response** `200 OK`:
  ```json
  {
    "conversionStatus": "ok",
    "balance": 820000,
    "income": 850000,
    "expense": 30000,
    "percentageChange": "5.0",
    "exchangeRates": { "USD": 1345.5, "EUR": 1460.2 }
  }
  ```

### Create Movement

- **URL**: `/`
- **Method**: `POST`
- **Description**: Creates a new financial movement.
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
- **Description**: Updates a movement.
- **Params**:
  - `id` (integer): Movement ID.
- **Request Body**:
  - Fields to update (including `currencyCode` from catalog).

### Delete Movement

- **URL**: `/:id`
- **Method**: `DELETE`
- **Description**: Deletes a movement.
- **Params**:
  - `id` (integer): Movement ID.

---

## Budgets (`/v1/budgets`)

### Create Budget

- **URL**: `/`
- **Method**: `POST`
- **Requires Auth**: Yes
- **Description**: Creates a budget for a category.
- **Request Body**:
  - `idCategory` (integer, required): Category ID.
  - `amount` (float, required): Budget limit.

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
- **Description**: Updates a budget.
- **Params**:
  - `id` (integer): Budget ID.
- **Request Body**:
  - `amount` (float): New amount.

### Delete Budget

- **URL**: `/:id`
- **Method**: `DELETE`
- **Requires Auth**: Yes
- **Description**: Deletes a budget.

---

## Roles (`/v1/rols`)

### Get Roles

- **URL**: `/`
- **Method**: `GET`
- **Description**: Retrieves all roles.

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
- **Description**: Assigns a permission to a role.
- **Request Body**:
  - `idRol` (integer): Role ID.
  - `idPermission` (integer): Permission ID.

---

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
