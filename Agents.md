# AGENTS.md — Finance Tracking

## Proyecto

Sistema integral para el control de gastos personales, permitiendo un seguimiento detallado de los gastos mensuales y un histórico anual. Como tambien llevar un control de los ahorros. Este proyecto es un monorepo que contiene tanto el frontend como el backend de la aplicación.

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


CLI en Python para registrar hábitos de estudio y calcular rachas de días
consecutivos. Núcleo puro (`habits/core.py`) + capa CLI (`habits/cli.py`).
Persistencia en JSON local (`habits/storage.py`).

## Comandos

### 1. Configuración del Backend

Navega al directorio `back` e instala las dependencias:

```bash
cd back
pnpm install
```

Crea un archivo `.env` en el directorio `back` con las variables de entorno necesarias (configuración de base de datos, puerto, secretos JWT, etc.).

### 2. Configuración del Frontend

Navega al directorio `front` e instala las dependencias:

```bash
cd front
pnpm install
```

## Estilo
- Utilizar `pnpm` para la instalación de paquetes y ejecución de los entornos
- Utilizar Best practices, Clean code y TDD primero que todo.
- La UI,UX y A11y son prioridad ante todo como tambien el responsive. Una app dificil de entender y de usar desde un mobile es una perdida de tiempo para el usuario final.
- Identificadores en inglés; mensajes de usuario en español.

## Reglas
- Lee `docs/constitution.md` y la spec activa en `specs/` antes de tocar código.
- No añadas dependencias ni cambies el formato del JSON sin actualizar antes la spec.
- No modifiques archivos dentro de `specs/` salvo petición explícita.
