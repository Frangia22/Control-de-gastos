# Control de Gastos

Sistema integral para el control de gastos personales, permitiendo un seguimiento detallado de los gastos mensuales y un histórico anual. Este proyecto es un monorepo que contiene tanto el frontend como el backend de la aplicación.

## Tecnologías Utilizadas

### Frontend (`/front`)

- **React**: Biblioteca principal para la interfaz de usuario.
- **Vite**: Entorno de desarrollo y empaquetador rápido.
- **TailwindCSS**: Framework de CSS para estilos rápidos y modernos.
- **React Router**: Manejo de rutas en la aplicación.
- **Recharts / ApexCharts**: Visualización de datos y gráficas.

### Backend (`/back`)

- **Node.js**: Entorno de ejecución para el servidor.
- **Express**: Framework web para Node.js.
- **Sequelize**: ORM para interactuar con la base de datos MySQL.
- **MySQL**: Base de datos relacional.
- **JWT (JSON Web Tokens)**: Manejo de autenticación y sesiones.

## Requisitos Previos

Asegúrate de tener instalado lo siguiente en tu sistema:

- [Node.js](https://nodejs.org/) (versión recomendada LTS)
- [MySQL](https://www.mysql.com/)

## Instalación

Clona el repositorio y sigue los pasos para configurar tanto el frontend como el backend.

### 1. Configuración del Backend

Navega al directorio `back` e instala las dependencias:

```bash
cd back
npm install
```

Crea un archivo `.env` en el directorio `back` con las variables de entorno necesarias (configuración de base de datos, puerto, secretos JWT, etc.).

### 2. Configuración del Frontend

Navega al directorio `front` e instala las dependencias:

```bash
cd front
npm install
# O si usas pnpm
pnpm install
```

Crea un archivo `.env` en el directorio `front` si es necesario para configurar la URL de la API u otras variables.

## Ejecución

### Desarrollo

Para correr el proyecto en modo desarrollo, necesitarás dos terminales:

**Terminal 1 (Backend):**

```bash
cd back
npm start
```

Esto iniciará el servidor con `nodemon`.

**Terminal 2 (Frontend):**

```bash
cd front
npm run dev
# O
pnpm dev
```

Esto iniciará el servidor de desarrollo de Vite.

### Producción

**Backend:**

```bash
cd back
npm run prod
```

**Frontend:**

```bash
cd front
npm run build
```

## Estructura del Proyecto

- `/front`: Código fuente de la aplicación React (Frontend).
- `/back`: Código fuente de la API Express (Backend).
