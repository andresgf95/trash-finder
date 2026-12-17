# HALLA Frontend

Aplicación web de HALLA construida con React, Vite, TypeScript y TanStack
Query. Se desarrolla y compila de forma independiente del backend.

**Estado actual:** frontend principal rediseñado con el sistema visual HALLA y
conectado a los flujos B2C de feed, publicación, guardados, perfil, avisos,
impacto, trueques y empresa. Las pantallas se cargan por ruta mediante code
splitting y cuentan con una suite E2E de navegación, autenticación, feed,
protección de rutas, publicación guiada, guardados y acciones de trueques.

## Requisitos

- Node.js 20 o superior.
- npm 9 o superior.
- Backend HALLA accesible desde la URL configurada.

## Desarrollo local

```bash
cd frontend-halla
npm ci
```

Crea `.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000/api/v1
VITE_MAP_TILE_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

Arranca Vite:

```bash
npm run dev
```

El frontend queda disponible normalmente en `http://localhost:5173`. Si el
backend usa otro puerto, actualiza `VITE_API_URL`. Estas variables se
incorporan al bundle y no deben contener secretos. El mapa usa teselas de
OpenStreetMap por defecto y envía al proveedor la IP y la zona visible; en
producción configura un proveedor cuyas condiciones, límites y prácticas de
privacidad sean adecuados. Mantén la atribución visible.

## Producción

Define la API pública antes de compilar:

```bash
npm ci
printf 'VITE_API_URL=https://api.example.com/api/v1\n' > .env.production
npm run build
```

Publica el contenido de `dist/` en un servidor web o CDN con HTTPS. Configura
fallback de rutas SPA a `index.html`, porque React Router gestiona rutas como
`/profile`, `/swaps`, `/company`, `/impact` y `/notifications`.

El backend debe permitir el origen público mediante `FRONTEND_URL`. La
aplicación no requiere variables privadas en el navegador; todas las llamadas
usan el endpoint HTTP configurado en `VITE_API_URL`.

Para comprobar localmente el bundle generado:

```bash
npm run preview
```

## Scripts

| Script | Uso |
| --- | --- |
| `npm run dev` | Servidor Vite con hot reload |
| `npm run typecheck` | Validar TypeScript sin generar archivos |
| `npm run build` | Typecheck y build de producción |
| `npm run preview` | Servir localmente el bundle generado |
| `npm run lint` | Ejecutar Oxlint |
| `npm run test:e2e` | Ejecutar pruebas E2E con Playwright |

## Estructura principal

```text
src/
├── api/          # Cliente Axios, endpoints y hooks TanStack Query
├── components/  # Componentes reutilizables
├── pages/        # Pantallas y rutas
├── providers/    # Auth y tema
├── types/        # Contratos TypeScript
├── App.tsx       # Router y composición principal
└── main.tsx      # Punto de entrada
```
