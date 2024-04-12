## Estructura de archivos carpeta Services
📄 *auth* ▶ Contiene la logica de conexión con los endpoint de la autenticación
📄 *movements* ▶ Contiene la logica de conexión con los endpoint de los movimientos
📄 *rolsAndPermissions* ▶ Contiene la logica de conexión con los endpoint que administran los permisos y roles
📄 *users* ▶ Contiene la logica de conexión con los endpoint del CRUD de usuarios
📄 *wayToPay* ▶ Contiene la logica que obtiene los tipos de medios de pago

## Estructura de archivos carpeta Hooks
📄 *useApi* ▶ Contiene la logica del CRUD movements
📄 *useAuth* ▶ Contiene la llamada a los services de reestablecimiento de pass que luego es llamado en el correspondiente componente
📄 *useFilters* ▶ Controla el estado del buscador
📄 *useMovements* ▶ Contiene las distintas llamadas para obtener los movements(solo obtiene)
📄 *useRolAndPermissions* ▶ Maneja lo relacionado a la obtención, asignación y quitado de permisos a roles
📄 *useUser* ▶ Es el que obtiene los datos del usuario logueado y permite editar la info del mismo