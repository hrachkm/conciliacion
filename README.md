## Stack necesario
- **Node**: Versión 20.19.3 (*Si tienes NVM instalado, simplemente ejecuta `nvm use` en la raíz del proyecto para seleccionar esta versión automáticamente*).
- **Docker**: Docker y Docker Compose instalados
## Project setup

```bash
$ yarn install
```

## Base de datos
Antes de inicializar la aplicación, asegúrate de levantar el contenedor de la base de datos ejecutando el siguiente comando en la raíz del proyecto:
```bash
docker compose up -d
```

## Instrucciones para crear una API key en Google AI Studio
Para que el agente de conciliación funcione, necesitas una clave de API de Gemini:
1. Es requisito indispensable tener una **cuenta de Google** creada y activa.
2. Dirígete a [Google AI Studio](https://aistudio.google.com/app/apikey).
3. Inicia sesión y haz clic en el botón **"Create API key"**.
4. Copia la clave generada y asígnala a la variable de entorno `GEMINI_API_KEY` en tu archivo `.env`.

## Claves de API y credenciales de la base de datos
Para conectarte a la base de datos PostgreSQL utilizando gestores visuales como **TablePlus** o **pgAdmin**, utiliza las credenciales que se encuentran definidas en tu archivo `.env` (generalmente host local, puerto 5432, usuario y contraseña allí provistos).
```bash
    - DB_HOST=localhost
    - DB_PORT=5445
    - DB_USERNAME=conciliation
    - DB_PASSWORD=conciliation2026
    - DB_DATABASE=conciliation
    - GEMINI_API_KEY=AIzaSyCJXkb46gU6wqL04ZymB6gtP2-RA4DCHoM
```
Puede crear un .env, copiar y pegar esta informacion o a partir del .env.example puede crearlo

## Ejecutar las migraciones de la base de datos
Una vez que el contenedor de Docker esté ejecutándose, aplica las migraciones para construir la estructura de tablas de TypeORM:
```bash
yarn run migration:run
```

## Compile and run the project

```bash
# development
$ yarn run start

# watch mode
$ yarn run start:dev

# production mode
$ yarn run start:prod
```

## Ejecutar el seeder
Finalmente, con la aplicación en ejecución (`yarn run start:dev`), debes llamar al endpoint asignado para poblar la base de datos con los datos iniciales necesarios para probar la conciliación (por ejemplo, enviando una petición HTTP al endpoint de seed correspondiente) ejecutando el endpoint `http://localhost:3000/seeder/seed`.

## Pruebas del Endpoint de Conciliación
Para probar la funcionalidad de conciliación de documentos, se recomienda utilizar herramientas cliente HTTP como **Postman** o **Insomnia**. Sigue estos pasos:

1. Configura una petición **POST** apuntando a la URL: `http://localhost:3000/quotation`
2. Ve a la pestaña **Body** de tu herramienta y selecciona la opción **`multipart/form-data`** (o `form-data`).
3. Configura los siguientes campos (key/value):
   - Key: **`file`** | Value: Selecciona y sube el archivo `.pdf` o `.xlsx` de la oferta. *(Asegúrate de cambiar el tipo de este campo de 'Text' a 'File' en Postman/Insomnia).*
   - Key: **`requestId`** | Value: Escribe el identificador de la cotizacion. Puedes probar con `REQ-OFI-2026-001` o `REQ-MOP-2026-001`. *(Este campo se mantiene como tipo 'Text').*







