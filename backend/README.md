# HALLA Backend

API HTTP de HALLA, construida con Node.js, Express, TypeScript, Sequelize y
JWT. El backend se ejecuta como un proceso independiente del frontend.

**Estado actual:** backend B2C circular en validación. La suite
actual contiene 242 pruebas correctas; la preparación operativa de staging se
documenta en [`STAGING_RUNBOOK.md`](./STAGING_RUNBOOK.md).

## Requisitos

- Node.js 20 o superior.
- npm 9 o superior.
- SQLite para desarrollo y pruebas.
- PostgreSQL 14 o superior recomendado para producción.

## Desarrollo local

```bash
cd backend
npm ci
cp .env.example .env
```

Edita `.env` y define al menos:

```dotenv
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1
DB_DIALECT=sqlite
DB_STORAGE=./DataBase.sqlite
JWT_ACCESS_SECRET=una-clave-local-de-al-menos-32-caracteres
JWT_REFRESH_SECRET=otra-clave-local-de-al-menos-32-caracteres
FRONTEND_URL=http://localhost:5173
FILE_STORAGE_DRIVER=local
```

`src/config/env.ts` carga automáticamente este archivo antes de validar las
variables. Inicializa la base de datos y arranca el servidor:

```bash
npm run db:migrate
npm run dev
```

El servidor queda disponible en `http://localhost:3000`. Si se modifica
`PORT`, hay que reflejarlo en `FRONTEND_URL` y en `VITE_API_URL` del frontend.
`sqlite3` está declarado como dependencia de desarrollo porque sólo se usa
para SQLite local y pruebas; producción debe utilizar PostgreSQL.

Para datos de demostración:

```bash
npm run db:seed
```

El seed borra los datos existentes en `development`. No lo ejecutes contra
producción. Crea tres usuarios de prueba con la contraseña `Test123!@#`
(`andres@example.com`, `maria@example.com` y `carlos@example.com`), cinco
objetos con ubicaciones y varias entradas de guardados.

## Producción

Compila el backend y configura las variables mediante el gestor de secretos o
el entorno del proceso, nunca mediante un archivo versionado:

```bash
npm ci
npm run build
npm run db:migrate
npm start
```

En la imagen final de producción se puede instalar con `npm ci --omit=dev`
después de compilar en una etapa de build separada. El runtime de producción
usa PostgreSQL y no necesita el driver SQLite.

Configuración mínima recomendada:

```dotenv
NODE_ENV=production
PORT=3000
API_PREFIX=/api/v1
DB_DIALECT=postgres
DB_URL=postgres://usuario:contraseña@host:5432/halla
DB_SSL_CA=/ruta/a/provider-ca.pem
JWT_ACCESS_SECRET=<secreto-aleatorio-de-32-caracteres-o-mas>
JWT_REFRESH_SECRET=<secreto-aleatorio-de-32-caracteres-o-mas>
FRONTEND_URL=https://app.example.com
FILE_STORAGE_DRIVER=s3
S3_ENDPOINT=https://<endpoint-del-proveedor>
S3_REGION=auto
S3_BUCKET=halla-uploads
S3_ACCESS_KEY_ID=<credencial-del-bucket>
S3_SECRET_ACCESS_KEY=<secreto-del-bucket>
LOG_LEVEL=info
```

`FILE_STORAGE_DRIVER=local` es el valor predeterminado para desarrollo. En
producción se exige `FILE_STORAGE_DRIVER=s3` con un bucket privado compatible
con la API S3 y persistente; configura bucket, región y, si no hay workload
identity, credenciales como secretos del entorno. `S3_ENDPOINT` es opcional
para AWS S3 y necesario para muchos proveedores compatibles. Los archivos se
sirven a través de la API; no se requiere hacer público el bucket.

También se puede configurar PostgreSQL mediante `DB_HOST`, `DB_PORT`, `DB_NAME`,
`DB_USER` y `DB_PASSWORD` en lugar de `DB_URL`. En producción Sequelize exige
TLS validado; `DB_SSL_CA`, cuando se configura, debe señalar a un archivo PEM
que el backend leerá como CA del proveedor. `CORS_ALLOWED_ORIGINS` debe incluir
orígenes HTTPS exactos separados por comas, sin rutas ni barras finales;
`FRONTEND_URL` debe ser también un origen HTTPS exacto.

La auditoría runtime actual detecta dependencias transitivas y directas
moderadas que requieren cambios mayores para corregirse completamente
(Sequelize y Swagger, entre otras). `bcrypt` ya está actualizado a la rama 6,
`zod` a la rama 4, `uuid` a la rama 11 y `node-cron` a la rama 4; `sqlite3`
queda fuera del runtime de producción, aunque debe mantenerse actualizado para
el entorno de desarrollo. No se ejecuta `npm audit fix --force` de forma
automática: cada actualización debe probarse contra las migraciones, JWT,
uploads y la suite completa antes de incorporarse.

El proceso inicia las tareas periódicas de limpieza de refresh tokens y
reservas de trueques. El proceso detiene esas tareas durante el apagado
graceful. Usa un supervisor de procesos y evita ejecutar varias réplicas con
las tareas activas sin una estrategia de coordinación.

## Scripts

| Script                       | Uso                                     |
| ---------------------------- | --------------------------------------- |
| `npm run dev`                | Servidor de desarrollo con hot reload   |
| `npm run typecheck`          | Validar TypeScript sin generar archivos |
| `npm run build`              | Compilar TypeScript en `dist/`          |
| `npm start`                  | Ejecutar `dist/server.js`               |
| `npm test`                   | Ejecutar pruebas Jest                   |
| `npm run test:coverage`      | Ejecutar pruebas con cobertura          |
| `npm run lint`               | Ejecutar ESLint                         |
| `npm run db:migrate`         | Aplicar migraciones pendientes          |
| `npm run db:migrate:status`  | Consultar migraciones                   |
| `npm run db:migrate:down`    | Revertir la última migración            |
| `npm run db:seed`            | Crear datos de prueba; sólo desarrollo  |
| `npm run impact:materialize` | Materializar métricas de impacto        |

## Salud y documentación

- `GET /api/v1/health`: liveness y uptime del proceso.
- `GET /api/v1/ready`: comprueba base de datos y almacenamiento configurado;
  responde 503 si alguno falla y no expone detalles internos.
- `/api/v1/docs`: Swagger en development/test.
- `/api/v1/docs.json`: especificación OpenAPI en development/test.

Swagger no se expone con `NODE_ENV=production`.

## Estructura

```text
src/
├── config/         # Entorno, base de datos, CORS y Swagger
├── controllers/    # Adaptadores HTTP
├── middlewares/    # Auth, validación, uploads y errores
├── models/         # Modelos Sequelize
├── repositories/   # Acceso a datos
├── routes/         # Rutas HTTP
├── services/       # Lógica de negocio
├── tasks/          # Tareas periódicas
├── utils/          # JWT, migraciones y utilidades
├── app.ts          # Aplicación Express
└── server.ts       # Arranque del proceso
```
