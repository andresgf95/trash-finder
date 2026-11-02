# HALLA

HALLA es una plataforma hiperlocal de economía circular. Permite descubrir,
publicar y reutilizar objetos mediante hallazgos callejeros, donaciones,
trueques y excedentes empresariales.

El proyecto está organizado como un monolito modular con un backend HTTP y un
frontend web separados:

- `backend/`: API Express con TypeScript, Sequelize y JWT.
- `frontend-halla/`: aplicación React con Vite, TypeScript y TanStack Query.
- `HALLA_MASTER_PLAN.md`: decisiones de producto, arquitectura y roadmap.
- `MEMORY.md`: contexto operativo actualizado para retomar el desarrollo.
- `.github/workflows/ci.yml`: pipeline de lint, compilación, pruebas y migraciones.

## Estado actual

**Fase actual: cierre de la consolidación B2C y del rebranding frontend.**
El producto ya tiene el núcleo circular implementado y el frontend principal
alineado con el sistema visual HALLA. El trabajo inmediato debe centrarse en
calidad, observabilidad, pruebas end-to-end y preparación de staging antes de
añadir nuevas reglas de negocio.

El núcleo B2C y el dominio circular están implementados y validados:

- autenticación con access/refresh tokens y rotación;
- publicación, búsqueda, guardado y reporte de objetos;
- cuatro tipos de objeto: `street_find`, `giveaway`, `swap` y `business_excess`;
- empresas con propietario y verificación administrativa;
- impacto por usuario, empresa y plataforma;
- trueques con reservas transaccionales y protección contra doble uso;
- expiración automática de reservas aceptadas después de 7 días;
- confirmación independiente del proponente y del receptor;
- transferencia de objetos únicamente tras ambas confirmaciones;
- notificaciones internas persistidas;
- preferencias de notificación por categoría;
- métricas de conversión de trueques;
- health checks, request IDs y logs de error estructurados;
- validación de imágenes mediante firmas binarias y almacenamiento no expuesto.

La última validación local produjo **203 pruebas backend correctas y 9 pruebas
E2E frontend correctas**, build correcto de backend y frontend, typecheck
correcto en ambas aplicaciones y migraciones
SQLite ejecutables desde una base limpia. El lint no presenta errores
bloqueantes. Persisten dos advertencias no bloqueantes: restauración de sesión
en `AuthProvider` y compatibilidad de `react-hook-form` en `RegisterPage`,
además de vulnerabilidades transitivas del backend que requieren una
actualización controlada y no un `npm audit fix --force` automático. La
auditoría runtime actual muestra **5 vulnerabilidades moderadas**, sin críticas
ni altas; ya se actualizaron `bcrypt` 6, `zod` 4, `uuid` 11 y `node-cron` 4.

### Entregas recientes

- `a916eed`: limpieza de módulos históricos `.mjs`, dependencias y configuración
  de almacenamiento obsoleta.
- `37597eb`: rebranding de perfil, avisos, impacto, trueques y empresa.
- `09c6f7e`, `a978d7a`, `b62e689`, `e4007ea`: upgrades controlados de
  `bcrypt`, `zod`, `uuid` y `node-cron`.
- Preview visual disponible durante desarrollo en `http://localhost:5188`.

Las rutas principales ya rediseñadas y conectadas son `/`, `/search`, `/saved`,
`/create`, `/object/:id`, `/profile`, `/swaps`, `/company`, `/impact` y
`/notifications`.

## Arquitectura

### Backend

El backend usa:

- Node.js y TypeScript estricto;
- Express;
- Sequelize;
- SQLite para desarrollo/pruebas;
- PostgreSQL para producción;
- Umzug para migraciones;
- Jest y Supertest;
- Zod para validación;
- JWT para autenticación;
- Helmet, CORS, rate limiting y Multer.

Las capas principales son:

```text
routes -> controllers -> services -> repositories/models
                         |
                         +-> validations, errors, tasks
```

Las respuestas HTTP usan envoltorios consistentes (`data`, `message`, `error`).
La API expone camelCase y Sequelize mantiene columnas físicas snake_case con
`underscored: true`.

### Frontend

El frontend usa:

- React 19;
- Vite;
- TypeScript;
- React Router;
- TanStack Query;
- Axios;
- React Hook Form;
- Tailwind CSS;
- Sonner para notificaciones visuales.

Las páginas principales son:

| Ruta | Función |
| --- | --- |
| `/` | Feed de objetos |
| `/search` | Búsqueda |
| `/saved` | Objetos guardados |
| `/create` | Publicar objeto |
| `/object/:id` | Detalle de objeto |
| `/profile` | Perfil y preferencias de avisos |
| `/swaps` | Gestión y métricas de trueques |
| `/company` | Panel de empresa y verificación |
| `/impact` | Impacto individual, global y leaderboard |
| `/notifications` | Avisos persistidos y lectura |

## Dominio de trueques

Los estados permitidos son:

```text
pending -> accepted -> completed
   |          |
   v          v
rejected   cancelled
```

Reglas relevantes:

1. Sólo el propietario puede ofrecer un objeto.
2. Los objetos ofrecidos y solicitados deben ser de tipo `swap`.
3. Un objeto no puede participar en dos trueques activos.
4. Aceptar un trueque reserva sus objetos dentro de una transacción.
5. Una reserva aceptada caduca después de 7 días.
6. Cancelar o caducar libera los objetos.
7. Cada participante confirma por separado.
8. Los objetos pasan a `transferred` sólo con las dos confirmaciones.
9. Los cambios generan notificaciones internas según las preferencias del destinatario.

## Migraciones

Actualmente existen 21 migraciones, desde la creación de usuarios hasta las
preferencias de notificación:

```bash
cd backend

# Aplicar migraciones
npm run db:migrate

# Consultar estado
npm run db:migrate:status

# Revertir la última migración
npm run db:migrate:down
```

Las migraciones de las fases circulares más recientes son:

- `17-add-object-availability.ts`
- `18-add-roles-and-company-verification.ts`
- `19-add-swap-confirmations.ts`
- `20-create-notifications.ts`
- `21-add-notification-preferences.ts`

## Puesta en marcha y configuración

El proyecto se ejecuta como dos aplicaciones independientes:

- el backend expone la API HTTP;
- el frontend se compila como una aplicación estática y consume la API mediante
  `VITE_API_URL`.

No existe actualmente un `docker-compose.yml`, un `Procfile` ni una
configuración de despliegue gestionado dentro del repositorio. En producción
se deben proporcionar PostgreSQL, almacenamiento persistente para los archivos
y un supervisor o plataforma que mantenga activo el backend.

### Desarrollo local

```bash
cd backend
npm ci
cp .env.example .env
```

El backend carga automáticamente `backend/.env` al arrancar. Para SQLite local,
configura:

```dotenv
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1
DB_DIALECT=sqlite
DB_STORAGE=./DataBase.sqlite
JWT_ACCESS_SECRET=una-clave-de-al-menos-32-caracteres
JWT_REFRESH_SECRET=otra-clave-de-al-menos-32-caracteres
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./storage/uploads
```

Después:

```bash
npm run db:migrate
npm run dev
```

La API queda disponible en `http://localhost:3000/api/v1`. Si el puerto está
ocupado, cambia `PORT` y usa el mismo puerto en `VITE_API_URL`.

```bash
cd frontend-halla
npm ci
```

En desarrollo crea `frontend-halla/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000/api/v1
```

Arranca Vite con `npm run dev`. El frontend queda disponible normalmente en
`http://localhost:5173`. `VITE_API_URL` se incorpora al bundle del frontend y
no debe contener secretos.

Para poblar una base de desarrollo con datos de prueba:

```bash
cd backend
npm run db:seed
```

El seed elimina los datos existentes cuando `NODE_ENV=development`; no debe
ejecutarse contra una base de producción.

El seed crea usuarios funcionales con la contraseña común `Test123!@#`:

| Usuario | Email | Uso |
| --- | --- | --- |
| `andres_gonzalez` | `andres@example.com` | Pruebas generales |
| `maria_lopez` | `maria@example.com` | Pruebas de interacción |
| `carlos_ruiz` | `carlos@example.com` | Pruebas de feed |

También crea cinco objetos con ubicaciones en Galicia y varias relaciones de
guardados para comprobar el feed, la búsqueda y las listas personales.

### Producción: backend

Compila el backend y configura las variables mediante el gestor de secretos o
el entorno del proceso, nunca mediante un archivo versionado:

```bash
cd backend
npm ci
npm run build
npm run db:migrate
npm start
```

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
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
FRONTEND_URL=https://app.example.com
UPLOAD_DIR=/var/lib/halla/uploads
LOG_LEVEL=info
```

`DB_URL` puede sustituirse por `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y
`DB_PASSWORD`. Si el proveedor PostgreSQL requiere una CA, `DB_SSL_CA` debe
apuntar a un archivo disponible en el servidor. En producción la validación TLS
está activada (`rejectUnauthorized=true`).

El proceso ejecuta las tareas periódicas de limpieza de refresh tokens y
reservas de trueques. Usa un supervisor de procesos y evita ejecutar varias
réplicas con las tareas activas sin una estrategia de coordinación.

No uses `npm run db:seed` en producción. La cuenta administrativa debe crearse
mediante un procedimiento controlado y con una contraseña inicial que se cambie
inmediatamente.

### Producción: frontend

Define la API pública antes de compilar:

```bash
cd frontend-halla
npm ci
printf 'VITE_API_URL=https://api.example.com/api/v1\n' > .env.production
npm run build
```

Publica `frontend-halla/dist/` en un servidor web o CDN con HTTPS. Configura
fallback de rutas SPA hacia `index.html` para que funcionen `/profile`,
`/swaps`, `/company`, `/impact` y `/notifications`.

Configura el backend con `FRONTEND_URL` igual al origen público del frontend.
Si hay varios orígenes, amplía explícitamente la política CORS; no uses
comodines con credenciales.

### Comprobaciones operativas

```bash
curl http://localhost:3000/api/v1/health
curl http://localhost:3000/api/v1/ready
```

En entornos no productivos están disponibles Swagger en `/api/v1/docs` y el
documento OpenAPI en `/api/v1/docs.json`. Swagger no se expone con
`NODE_ENV=production`.

## Comandos de calidad

Backend:

```bash
cd backend
npm run build
npm run lint
npm test -- --runInBand
npm run test:coverage -- --runInBand
```

Frontend:

```bash
cd frontend-halla
npm run lint
npm run build
```

El workflow de GitHub Actions ejecuta instalación reproducible con `npm ci`,
lint, build, typecheck frontend, pruebas backend, cobertura y migraciones.

## Operación y observabilidad

- `GET /api/v1/health`: liveness y uptime del proceso.
- `GET /api/v1/ready`: readiness con comprobación de base de datos.
- `x-request-id`: se acepta o genera por petición y se devuelve en la respuesta.
- Los errores se registran en JSON con request ID, método, ruta y mensaje.
- Las tareas periódicas limpian refresh tokens y reservas de swaps caducadas.
- `npm run impact:materialize` materializa métricas agregadas de impacto.

En producción se debe usar PostgreSQL con TLS validado (`rejectUnauthorized:
true`) y configurar `DB_SSL_CA` cuando el proveedor lo requiera.

## API circular principal

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/swaps` | Crear propuesta |
| `GET` | `/api/v1/swaps/my` | Listar trueques propios |
| `GET` | `/api/v1/swaps/metrics` | Métricas de conversión |
| `POST` | `/api/v1/swaps/:id/accept` | Aceptar |
| `POST` | `/api/v1/swaps/:id/reject` | Rechazar |
| `POST` | `/api/v1/swaps/:id/cancel` | Cancelar |
| `POST` | `/api/v1/swaps/:id/complete` | Registrar confirmación |
| `GET` | `/api/v1/notifications` | Listar avisos |
| `POST` | `/api/v1/notifications/:id/read` | Marcar aviso como leído |
| `POST` | `/api/v1/notifications/read-all` | Marcar todos como leídos |
| `POST` | `/api/v1/companies/:id/verify/request` | Solicitar verificación |
| `POST` | `/api/v1/companies/:id/verify` | Aprobar como moderador/admin |

## Decisiones pendientes

El siguiente bloque de trabajo recomendado, por orden, es:

1. Mantener y ampliar las pruebas end-to-end del frontend cuando se incorporen
   nuevos flujos; ya están cubiertos navegación, autenticación, feed,
   publicación, guardados y acciones principales de trueques.
2. Reducir advertencias de lint de alto valor sin desactivar reglas globales.
3. Preparar staging con PostgreSQL, almacenamiento persistente, HTTPS,
   observabilidad y un único scheduler activo.
4. Evaluar y actualizar vulnerabilidades runtime del backend de forma
   compatible, separando las dependencias de desarrollo cuando sea posible.
5. Seleccionar proveedor de correo/push, definir consentimiento y diseñar
   entregas asíncronas reintentables.
6. Confirmar si el leaderboard debe depender sólo de métricas materializadas o
   de eventos de transferencia completada.

La configuración y el procedimiento de despliegue de staging están descritos
en [`backend/STAGING_RUNBOOK.md`](./backend/STAGING_RUNBOOK.md). El backend
rechaza configuraciones de producción que usen SQLite, localhost como frontend
o una allowlist CORS no explícita.

## Documentación relacionada

- `HALLA_MASTER_PLAN.md`: visión, decisiones estratégicas y roadmap.
- `MEMORY.md`: memoria técnica y punto de reanudación.
- `backend/README.md`: notas específicas del backend.
- `frontend-halla/README.md`: notas específicas del frontend.
- `.env.example` en cada aplicación: variables de entorno disponibles.
