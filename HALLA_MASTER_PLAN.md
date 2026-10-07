# HALLA_MASTER_PLAN.md - Documento Maestro del Proyecto

Este documento es el híbrido PRD (Product Requirements Document) y ADR (Architecture Decision Record) del proyecto **HALLA**. Sirve como "fuente de la verdad" para desarrolladores y agentes de IA. Debe ser consultado al inicio de cada sesión para cargar el contexto técnico y estratégico.

---

## 1. Visión de Producto y Negocio

### 1.1 Identidad y Posicionamiento
*   **Nombre Oficial:** HALLA
*   **Idioma:** Castellano (`es-ES`) como principal en la UI, onboarding y copys. Gallego (`gl-ES`) como opción secundaria seleccionable.
*   **Concepto Core:** Un hub integral de economía circular urbana y hiperlocal.
*   **Valor Central (North Star Metric):** Impacto ecológico medible (kg de CO₂e evitados, litros de agua ahorrados, kg desviados del vertedero).

### 1.2 Tipología de Contenido (4 Pilares)
El *feed* de la aplicación unificará cuatro flujos bajo un sistema visual claro:
1.  **Hallazgos callejeros:** Descubrimiento de objetos abandonados en la calle (muebles, cajas).
2.  **Donaciones directas:** Usuarios que regalan objetos desde su casa para recogida en portal.
3.  **Trueques (Swaps):** Economía de intercambio bilateral (ej. "Cambio estantería por bicicleta").
4.  **Excedentes B2B:** Empresas y negocios locales que publican stock sobrante, mobiliario viejo o materiales (RSC).

### 1.3 Core Loop y Retención
*   **Bucle de Acción:** Encontrar/Tener objeto -> Publicar en < 30 segundos -> Confirmar Impacto Ecológico -> Gamificación.
*   **Gamificación:** Sistema de Karma (+1 por crear, +5 por objeto salvado, -1 por reporte) integrado con insignias de sostenibilidad y tableros de clasificación vecinal.

### 1.4 Monetización y Roadmap B2B2C
*   **Fase 1 (MVP actual):** Adopción de usuarios B2C, validación del core loop. Gratuito.
*   **Fase 2 (Growth & B2B):** Perfiles "Empresa Verified/Pro" de pago, generación automatizada de Certificados RSC basados en métricas de impacto reales, Marketplace de servicios circulares (transportistas, restauradores) con comisión.
*   **Fase 3 (Madurez):** Expansión nacional y alianzas de reciclaje directo con entidades gubernamentales (Ayuntamientos).

---

## 2. Diseño UX/UI y Frontend

### 2.1 Estilo Visual
*   **Estética:** Moderna, limpia, comercial y funcional (inspirada en la legibilidad de *Chollometro* pero enfocada en sostenibilidad y descubrimiento).
*   **Tema:** Soporte nativo para modo Claro/Oscuro mediante variables CSS.

### 2.2 Diferenciación en el Feed (Visual System)
Para no saturar al usuario, se establece un sistema de colores estricto por tipo de publicación (1 tag máximo visible por tarjeta):
*   🔍 **Hallazgo:** Color Verde (`#2E7D32`) | Pin mapa: Verde.
*   🎁 **Donación:** Color Azul (`#1565C0`) | Pin mapa: Azul.
*   🔄 **Trueque:** Color Naranja (`#FF8F00`) | Pin mapa: Naranja.
*   🏢 **Empresa:** Color Morado (`#7B1FA2`) | Pin mapa: Morado.

---

## 3. Arquitectura de Software y Datos

### 3.1 Backend (Fase B2C Inicial: Completado y Testeado)
*   **Stack:** Node.js, Express, Sequelize ORM, PostgreSQL (Producción) / SQLite (Test/Dev).
*   **Estatus:** 186 tests pasando en verde (71 unitarios, 115 integración).
*   **Configuración:** Manejo de errores estructurado, Swagger autogenerado, Auth robusto con JWT (Access/Refresh tokens) y Rate Limiting ajustado para entornos de test.
*   **Mapeo de Datos:** El backend opera con `snake_case` (usando `underscored: true` en Sequelize), pero las respuestas de las APIs y los tipos de TypeScript deben mapearse a `camelCase` para el consumo del Frontend.

### 3.2 Cambios Pendientes en el Esquema (Para soportar Economía Circular Integral)
Para evolucionar de la app de "Objetos perdidos" al "Hub Circular", se deben ejecutar las siguientes migraciones en Sequelize:
*   **Tabla `Objects` (Modificación):** Añadir columna `type` (ENUM: `street_find`, `giveaway`, `swap`, `business_excess`), FK `company_id`, e info de impacto (`estimated_weight_kg`, `estimated_co2e_kg`).
*   **Tabla `Companies` (Nueva):** Para gestionar entidades B2B (id, nombre, slug, logo, plan_pro, métricas acumuladas de donación).
*   **Tabla `Swaps` (Nueva):** Para gestionar el flujo bilateral del trueque (`proposer_id`, `receiver_id`, `offered_object_id`, `wanted_object_id`, `status`).
*   **Tabla `ImpactMetrics` (Nueva):** Tabla agregada para cuadros de mando (dashboards) de usuarios y empresas.

### 3.3 Frontend (Arquitectura y Stack)
*   **Arquitectura:** Monorepo basado en `pnpm workspaces` (gestión mediante Turborepo si aplica). Separado lógicamente entre `packages/shared` y `packages/web`.
*   **Nuevo Directorio:** `frontend-halla` (ignorar los directorios frontend legacy antiguos en la raíz).
*   **Stack Base:**
    *   Framework UI: React 18 + Vite (TypeScript).
    *   Routing: React Router v6.
    *   Estilos: Tailwind CSS.
    *   Gestión de Estado Servidor/API: TanStack Query v5.
    *   Gestión de Estado Cliente (Auth/UI): Zustand.
    *   Componentes Base: Radix UI primitives.

---

## 4. Estado Actual Exacto y Punto de Reanudación

### 4.1 Hitos Recientes
1. Se ha validado toda la arquitectura de backend y estabilizado la suite de tests (186/186 OK).
2. Se ha aprobado el modelo de negocio "Hub Circular B2B2C" y la identidad visual.
3. Se ha inicializado el entorno frontend dentro de la carpeta `frontend-halla` mediante `vite`, instalando Tailwind y creando los proveedores iniciales (`ThemeProvider`, `AuthProvider`).

### 4.2 Trabajo Interrumpido
El desarrollo del Sprint 0 de Frontend tuvo que pausarse debido a un bloqueo por exceso de límite de peticiones (Rate Limit) de la API de OpenCode, concretamente mientras se intentaba generar por herramienta (`write`) el archivo de configuración cliente-servidor: `frontend-halla/src/api/endpoints.ts`.

### 4.3 Tareas Inmediatas (Siguientes Pasos al Reanudar)
Cualquier agente o desarrollador que asuma el proyecto en este punto debe proceder estrictamente en este orden:

1.  **Reanudar el Esqueleto de la API del Frontend:**
    *   Crear con éxito `frontend-halla/src/api/endpoints.ts`.
    *   Configurar la instancia principal de Axios (`client.ts`) añadiendo los interceptores para inyectar el token de acceso y gestionar la rotación del Refresh Token de forma invisible.
2.  **Ejecutar las Migraciones del Backend:**
    *   Escribir los scripts de migración de Sequelize para añadir el ENUM `type` en los Objetos y crear las 3 nuevas tablas (`Companies`, `Swaps`, `ImpactMetrics`).
    *   Actualizar los Modelos TS de Sequelize correspondientes.
3.  **Configurar TanStack Query y Design System:**
    *   Terminar el anclaje de `QueryClientProvider` en la web.
    *   Crear los componentes fundamentales de UI en React (ej. `Button`, los 4 tipos de `Tag` visual para el mapa, `ObjectCard`).

### 4.4 Reglas Operativas
> **Nota para IAs:** Todas las decisiones de sintaxis, reglas de linting y uso de librerías están delegadas en el archivo secundario `agents.md` o `.cursorrules`. Consultar ese archivo para detalles de implementación (ej. prohibición del tipo `any`, uso estricto de camelCase, directrices Tailwind). Nunca desviarse del modelo de arquitectura híbrida pnpm-workspace aquí descrito.

## 5. Backend: Cambios de Esquema (Análisis Rápido)

Para soportar la economía circular, necesitamos añadir una columna `type` a los objetos y crear relaciones.

### 5.1 Nuevos Campos en la Tabla `Objects`
*   `type`: ENUM (`street_find`, `giveaway`, `swap`, `business_excess`)[cite: 25].
*   `swap_wanted_description`: TEXT (Qué busca en el trueque, solo si type=swap)[cite: 25].
*   `swap_wanted_tags`: JSONB (Tags de lo que busca)[cite: 25].
*   `pickup_address`: TEXT (Dirección de recogida para donaciones/trueques)[cite: 25].
*   `pickup_instructions`: TEXT (Instrucciones, ej. "Portal 3, 2ºB")[cite: 25].
*   `company_id`: FK nullable a la tabla `companies`[cite: 25].
*   `estimated_weight_kg`: DECIMAL(6,2)[cite: 25].
*   `estimated_co2e_kg`: DECIMAL(8,2) (Auto-calculado)[cite: 25].
*   `impact_calculated_at`: TIMESTAMP[cite: 25].

### 5.2 Nuevas Tablas Core
*   **`companies` (B2B):** `id`, `name`, `slug`, `logo_url`, `website_url`, `description`, `address`, `verified`, `pro_plan`, `rsc_certificates` (JSONB), métricas totales (`total_donated_kg`, `total_co2e_kg`)[cite: 26].
*   **`swaps` (Trueques):** `id`, `proposer_id`, `receiver_id`, `offered_object_id`, `wanted_object_id`, `status` (`pending`, `matched`, `completed`, `cancelled`), timestamps y `chat_thread_id`[cite: 26, 27].
*   **`impact_metrics` (Agregados):** `id`, `entity_type` ('user' o 'company'), `entity_id`, periodos, y métricas (`objects_count`, `total_kg`, `co2e_kg`, `waste_kg`, `water_liters`, `lives_extended_years`)[cite: 26].

### 5.3 Orden de Migraciones Necesarias
1.  `11-add-type-to-objects.ts` (Columna type + campos nuevos + índices)[cite: 26].
2.  `12-create-companies-table.ts` (Tabla companies + FK en objects)[cite: 26].
3.  `13-create-swaps-table.ts` (Tabla swaps para trueques)[cite: 26].
4.  `14-create-impact-metrics-table.ts` (Tabla agregada + vistas)[cite: 26].
5.  `15-add-impact-fields-to-objects.ts` (Campos de impacto + triggers)[cite: 26].

---

## 6. Frontend: Arquitectura Actualizada (Feature-First)

### 6.1 Estructura de Features
El código se organizará en `src/features/` para mantener la modularidad:
*   `feed/`: Feed unificado + filtros + mapa[cite: 27].
*   `create/`: Sub-flujos para `hallazgo/`, `donation/`, `swap/`, `business/`[cite: 27].
*   `swap/`: Gestión de trueques y chat[cite: 27].
*   `impact/`: Dashboards de impacto para usuario y empresa[cite: 27].

### 6.2 Tipos Compartidos (`shared/types/domain.ts`)
```typescript
export type ObjectType = 'street_find' | 'giveaway' | 'swap' | 'business_excess';

export interface BaseObject {
  id: number;
  type: ObjectType;
  title: string;
  description: string;
  images: Image[];
  location: Location;
  tags: string[];
  userId: number;
  companyId?: number;
  status: 'active' | 'reserved' | 'completed' | 'deleted';
  estimatedWeightKg: number;
  estimatedCo2eKg: number;
  impactCalculatedAt: string;
  createdAt: string;
}

// Extensión de interfaces específicas
export interface StreetFind extends BaseObject { type: 'street_find'; foundAt: string; }
export interface Giveaway extends BaseObject { type: 'giveaway'; pickupAddress: string; ... }
export interface Swap extends BaseObject { type: 'swap'; offered: SwapItem; wanted: SwapWanted; ... }
export interface BusinessExcess extends BaseObject { type: 'business_excess'; companyId: number; ... }

export type AnyObject = StreetFind | Giveaway | Swap | BusinessExcess;
```

## 7. Sprint 0 — Setup Frontend (Lista de Tareas)

| # | Tarea | Descripción | Done |
| :--- | :--- | :--- | :--- |
| **1** | **Repo init** | `npm create vite@latest halla -- --template react-ts` + Tailwind + TanStack Query + React Router + Zustand | ◻ |
| **2** | **Design System** | Storybook + `Button`, `Card`, `Input`, `Modal`, `Toast`, `FAB`, `BottomNav`, `Tag`, `Pin`, `Badge`, `Avatar`, `Chip`, `MapPin` | ◻ |
| **3** | **Config API** | Axios instance + interceptors (auth, error handling) + TanStack Query setup + Query Keys factory | ◻ |
| **4** | **Auth Flow** | Login/Register + JWT storage (access + refresh) + `useAuth` hook + Protected routes | ◻ |
| **5** | **Layout Shell** | `AppLayout` (Header + BottomNav + Outlet) + Providers (Query, Auth, Theme, Toaster) | ◻ |
| **6** | **Feed Feature** | `ObjectCard` (4 tipos visuales), `FeedList` (infinite scroll), `FeedFilters` (chips + mapa toggle), `useFeed` hook | ◻ |
| **7** | **Create Feature** | 4 sub-flujos: `HallazgoFlow`, `DonationFlow`, `SwapFlow`, `BusinessFlow` + `LocationPicker` + `ImagePicker` | ◻ |
| **8** | **Map Feature** | `MapView` (Leaflet + clusters) + `FilterSheet` + `Pin` components por tipo | ◻ |
| **9** | **Impact Dashboard** | `ImpactCard` (usuario), `CompanyImpactDashboard` (empresa), `ImpactLeaderboard` | ◻ |
| **10** | **Swap Feature** | `SwapCard`, `SwapList`, `SwapDetail`, `Chat` (básico) | ◻ |
| **11** | **Company Feature**| `CompanyProfile`, `VerificationFlow`, `Certificates`, `Analytics` | ◻ |
| **12** | **CI/CD** | GitHub Actions (lint, typecheck, test, build, deploy preview) + Sentry + Playwright | ◻ |

---

### 7.1 Checklist de Cierre (Definition of Ready para Sprint 1)

| Área | Criterio | Estado |
| :--- | :--- | :--- |
| **Naming** | `HALLA` validado + dominios reservados | ✅ |
| **Brief** | Core loop, 3 tipos, feed, impacto, monetización B2B | ✅ |
| **Backend** | Migraciones 11-15 listas + seeds empresas | ◻ |
| **Frontend** | Repo inicializado + Design System + Auth + Feed skeleton | ◻ |
| **API Contract**| Endpoints tipados + OpenAPI spec generado | ◻ |
| **CI/CD** | Pipeline passing (lint, typecheck, test, build) | ◻ |
| **Storybook** | Design System documentado (Button, Card, Tag, Pin, FAB) | ◻ |
