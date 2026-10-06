# Trash Finder - Backend API

Backend API para a aplicación comunitaria **Trash Finder** de localización e compartición de obxectos abandonados.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 20+
- npm 9+

### Instalación
```bash
cd backend
npm install
cp .env.example .env
# Edita .env con tus valores
npm run dev
```

El servidor arrancará en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
src/
├── config/         # Configuración (env, DB, CORS)
├── controllers/    # Controladores HTTP (capa de presentación)
├── middlewares/    # Middlewares Express
├── models/         # Modelos Sequelize
├── repositories/   # Capa de acceso a datos
├── routes/         # Definición de rutas
├── services/       # Lógica de negocio
├── tasks/          # Tareas programadas (cron)
├── utils/          # Utilidades compartidas
├── app.ts          # Configuración Express
└── server.ts       # Punto de entrada
```

## 🛠 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor desarrollo con hot-reload (tsx) |
| `npm run build` | Compilar TypeScript a `dist/` |
| `npm start` | Ejecutar versión compilada |
| `npm test` | Ejecutar tests (Jest) |
| `npm run test:watch` | Tests en modo watch |
| `npm run test:coverage` | Tests con cobertura |
| `npm run lint` | Linting con ESLint |
| `npm run lint:fix` | Linting + auto-fix |
| `npm run db:migrate` | Ejecutar migraciones |
| `npm run db:seed` | Poblar BD con datos de prueba |

## 🔧 Variables de Entorno

Ver `.env.example` para la lista completa. Las principales:

| Variable | Descripción | Default |
|----------|-------------|---------|
| `NODE_ENV` | Entorno | `development` |
| `PORT` | Puerto servidor | `3000` |
| `DB_DIALECT` | Dialecto BD | `sqlite` |
| `DB_STORAGE` | Archivo SQLite | `./DataBase.sqlite` |
| `JWT_ACCESS_SECRET` | Secreto access token | **requerido** |
| `JWT_REFRESH_SECRET` | Secreto refresh token | **requerido** |
| `UPLOAD_DIR` | Directorio subidas | `./storage/uploads` |

## 📡 Endpoints API

### Autenticación
- `POST /api/v1/auth/register` - Registro
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Renovar access token
- `POST /api/v1/auth/logout` - Logout (revoca refresh token)

### Objetos
- `GET /api/v1/objects` - Feed con cursor pagination
- `GET /api/v1/objects/:id` - Detalle objeto
- `POST /api/v1/objects` - Crear objeto (auth)
- `PUT /api/v1/objects/:id` - Actualizar objeto (auth, owner)
- `DELETE /api/v1/objects/:id` - Eliminar objeto (auth, owner)

### Archivos
- `POST /api/v1/files/upload` - Subir imágenes (auth, max 5, 10MB)
- `GET /api/v1/files/:id` - Servir archivo

### Usuario/Perfil
- `GET /api/v1/users/me` - Perfil usuario actual (auth)
- `PUT /api/v1/users/me` - Actualizar perfil (auth)
- `GET /api/v1/userProfile` - Preferencias (auth)
- `PUT /api/v1/userProfile` - Actualizar preferencias (auth)

### Lista de Guardados
- `GET /api/v1/savedList` - Obxectos gardados (auth)
- `POST /api/v1/savedList/:objectId` - Gardar obxecto (auth)
- `DELETE /api/v1/savedList/:objectId` - Eliminar de gardados (auth)

## 🔐 Autenticación

Usa **JWT** con estrategia access/refresh token:

- **Access Token**: 15 min, en header `Authorization: Bearer <token>`
- **Refresh Token**: 7 días, en body o cookie httpOnly, almacenado en BD (`refresh_tokens`)

## 🗄 Base de Datos

### Modelos Principales
- `User` - Usuarios
- `UserProfile` - Perfil (tema, imagen, personalización)
- `Object` - Obxectos abandonados
- `Location` - Ubicación (lat/lng + descripción)
- `File` - Metadatos de imágenes
- `SavedList` - Lista de guardados por usuario
- `SavedListObject` - Tabla intermedia N:M

### Migraciones
```bash
npm run db:migrate
```

## 🧪 Tests

```bash
npm test              # Todos los tests
npm run test:watch    # Modo watch
npm run test:coverage # Con cobertura
```

## 📝 Convenciones

- **Código**: Inglés (modelos, variables, funciones)
- **API Responses**: Gallego (mensajes de usuario)
- **Base de datos**: snake_case, `underscored: true`
- **Soft delete**: `paranoid: true` en todas las tablas principales

## 📦 Despliegue

```bash
npm run build
NODE_ENV=production npm start
```

Para producción usar PostgreSQL:
```env
DB_DIALECT=postgres
DB_URL=postgres://user:pass@host:5432/dbname
```