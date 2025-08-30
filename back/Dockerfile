# Imagen node
FROM node:alpine3.19
# Establecer el directorio de trabajo en /app
#Para VPS --> WORKDIR /home/Control-de-gastos/back
#Para dokploy
WORKDIR /app

# Copiar el archivo package.json y package-lock.json (si existe)
COPY package*.json ./

# Instalar las dependencias del proyecto
RUN npm install
# Copiar el resto de la aplicación
COPY . .

# Exponer el puerto en el que la aplicación va a escuchar
EXPOSE 4001

# Comando para ejecutar la aplicación
CMD ["npm", "start"]
