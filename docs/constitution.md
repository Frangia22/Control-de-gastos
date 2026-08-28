# Constitución — Finance Traking

1. **Stack fijo**: solo React+Vite+Tailwind (`/front`) y Express+Sequelize+MySQL+JWT (`/back`); nueva dependencia requiere actualizar la spec activa.
2. **Spec primero**: contratos de API, modelos y formatos se documentan antes del código; hasta tener spec activa en `specs/`, cada endpoint nuevo o modificado se registra en `back/API_DOCUMENTATION.md` en el mismo PR.
3. **Lógica separada de UI**: reglas de negocio en `back/services` y `front/services`/`hooks`; componentes y rutas solo orquestan y renderizan.
4. **Tests donde importa**: lógica de negocio, cálculos y validaciones con test automatizado; sin merge si fallan o falta cobertura del comportamiento tocado.
5. **Persistencia por migraciones**: esquema en MySQL vía Sequelize; cambios solo con migraciones versionadas, nunca a mano en producción.
6. **Idioma y tipado**: identificadores y APIs en inglés; mensajes de usuario en español; páginas y componentes nuevos del front en `.tsx` con contratos en `front/src/types/` (`.jsx` existente se migra solo al modificarse).
