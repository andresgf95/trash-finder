# HALLA_MASTER_PLAN.md - Documento Maestro del Proyecto

> **Estado consolidado: 16 de diciembre de 2026.** HALLA sigue en fase
> pre-lanzamiento: el núcleo de trueques y reutilización funciona en pruebas,
> y existe una primera publicación B2B de excedentes, pero no hay evidencia de
> demanda, retención ni operación en producción. La prioridad es validar
> almacenamiento durable, seguridad operativa y demanda local antes de monetizar.

Este documento es el híbrido PRD (Product Requirements Document) y ADR (Architecture Decision Record) del proyecto **HALLA**. Sirve como "fuente de la verdad" para desarrolladores y agentes de IA. Debe ser consultado al inicio de cada sesión para cargar el contexto técnico y estratégico.

---

## 1. Visión de Producto y Negocio

### 1.1 Identidad y Posicionamiento
*   **Nombre Oficial:** HALLA
*   **Idioma:** Castellano (`es-ES`) como principal en la UI, onboarding y copys. Gallego (`gl-ES`) como opción secundaria seleccionable.
*   **Concepto Core:** Un hub integral de economía circular urbana y hiperlocal.
*   **Valor Central (North Star Metric):** trueques completados con confirmación bilateral, contados una vez por acuerdo y medidos por zona/semana. Los objetos transferidos se cuentan por separado, porque un acuerdo puede incluir más de un objeto. Las métricas ambientales sólo podrán ser secundarias cuando exista metodología, datos y verificación; no se deben comunicar como CO₂e evitado medido mientras eso no esté validado.

### 1.2 Tipología de Contenido (4 Pilares)
El *feed* de la aplicación unificará cuatro flujos bajo un sistema visual claro:
1.  **Hallazgos callejeros:** Descubrimiento de objetos abandonados en la calle (muebles, cajas).
2.  **Donaciones directas:** Usuarios que regalan objetos desde su casa para recogida en portal.
3.  **Trueques (Swaps):** Economía de intercambio bilateral (ej. "Cambio estantería por bicicleta").
4.  **Excedentes B2B:** Empresas y negocios locales que publican stock sobrante, mobiliario viejo o materiales (RSC).

### 1.3 Core Loop y Retención
*   **Bucle de Acción:** Encontrar/Tener objeto -> publicar -> acordar una recogida segura -> confirmar la entrega -> volver a participar.
*   **Retención:** priorizar oferta vigente, respuesta, confianza, entregas repetidas y soporte. No usar rankings públicos ni recompensas por publicaciones; no convertir la actividad en claims ambientales.

### 1.4 Monetización y Roadmap B2B2C
*   **Fase 1 (MVP actual):** Adopción de usuarios B2C, validación del core loop. Gratuito.
*   **Fase 2 (prueba B2B):** piloto limitado de coordinación y reportes operativos; cobrar únicamente tras demostrar valor recurrente, coste de servicio y trazabilidad. No emitir certificados RSC/ESG ni ofrecer alcance pagado sin metodología, auditoría y revisión legal.
*   **Fase 3 (replicación):** ampliar por zonas/ciudades solo después de comprobar liquidez, repetición, moderación y economía unitaria en más de una comunidad.

---

## 2. Diseño UX/UI y Frontend

### 2.1 Estilo Visual
*   **Estética:** cercana, práctica y accesible; el diseño prioriza legibilidad, confianza, estados claros y utilidad local.
*   **Tokens actuales:** fondo crema `#F7F5EF`, tinta `#17211D`, verde HALLA `#176B4D`, lima `#C7F36B`, coral `#FF7657` y azul de confianza `#3D6EFF`; DM Sans + Space Grotesk. La fuente de verdad ejecutable está en `frontend-halla/tailwind.config.js` y `src/index.css`.
*   **Tema:** claro/oscuro disponible; verificar contraste y componentes críticos en ambos temas antes de darlo por conforme a accesibilidad.

### 2.2 Diferenciación en el Feed (Visual System)
El color y la etiqueta del tipo se comparten entre tarjetas, filtros y pines. La
forma/etiqueta acompaña siempre al color, para no depender solo de la percepción
cromática:
*   🔍 **Hallazgo:** verde (`#2E7D32`).
*   🎁 **Donación:** azul (`#1565C0`).
*   🔄 **Trueque:** naranja oscuro (`#A34A00`).
*   🏢 **Empresa:** morado (`#6A1B9A`).

---

## 3. Arquitectura de Software y Datos

### 3.1 Backend (Fase B2C Inicial: Completado y Testeado)
*   **Stack:** Node.js, Express, Sequelize ORM, PostgreSQL (Producción) / SQLite (Test/Dev).
*   **Estatus actual:** 242 pruebas backend y 15 pruebas E2E frontend pasaron en la última validación local. El backend usa SQLite en desarrollo/pruebas; PostgreSQL de producción aún requiere validación operativa real.
*   **Configuración:** Manejo de errores estructurado, Swagger autogenerado, Auth robusto con JWT (Access/Refresh tokens) y Rate Limiting ajustado para entornos de test.
*   **Mapeo de Datos:** El backend opera con `snake_case` (usando `underscored: true` en Sequelize), pero las respuestas de las APIs y los tipos de TypeScript deben mapearse a `camelCase` para el consumo del Frontend.

### 3.2 Cambios de Esquema Ejecutados
La evolución desde la aplicación inicial de objetos perdidos al hub circular ya
está reflejada en 26 migraciones:
*   **Tabla `Objects` (Modificación):** columna `type` (`street_find`, `giveaway`, `swap`, `business_excess`), FK `company_id`, categoría y fecha de caducidad para excedentes, y campos históricos opcionales de peso/CO₂e. Su existencia no valida una metodología ni permite afirmar emisiones evitadas.
*   Las migraciones finales registran confirmación de transferencia, hacen opcionales las coordenadas públicas y añaden categoría/fecha a excedentes empresariales.
*   **Tabla `Companies` (Nueva):** Para gestionar entidades B2B (id, nombre, slug, logo, plan_pro, métricas acumuladas de donación).
*   **Tabla `Swaps` (Nueva):** Para gestionar el flujo bilateral del trueque (`proposer_id`, `receiver_id`, `offered_object_id`, `wanted_object_id`, `status`).
*   **Tabla `ImpactMetrics` (Nueva):** Tabla agregada para cuadros de mando (dashboards) de usuarios y empresas.

### 3.3 Frontend (Arquitectura y Stack)
*   **Arquitectura:** Aplicación web independiente dentro del repositorio, separada lógicamente del backend y compilada como bundle estático de Vite.
*   **Directorio activo:** `frontend-halla` (ignorar los directorios frontend legacy antiguos en la raíz).
*   **Stack Base:**
    * Framework UI: React 19 + Vite (TypeScript).
    * Routing: React Router 7.
    *   Estilos: Tailwind CSS.
    *   Gestión de Estado Servidor/API: TanStack Query v5.
    *   Gestión de Estado Cliente: React Context para autenticación/tema y estado
        local de componentes. Zustand no forma parte de las dependencias activas.
    * Formularios: React Hook Form.
    * Notificaciones visuales: Sonner.

---

## 4. Estado Actual Exacto y Punto de Reanudación

### 4.1 Hitos Recientes
1. Se ha auditado y estabilizado la arquitectura backend/frontend, incluyendo contratos HTTP, autenticación, migraciones y configuración de calidad.
2. Se ha verificado la suite funcional backend: 242 pruebas correctas y 15 pruebas E2E frontend; las regresiones de objetos, economía circular, notificaciones, preferencias, mapa y publicación B2B permanecen cubiertas.
3. Las 26 migraciones SQLite se ejecutan desde una base limpia, sin migraciones pendientes; PostgreSQL real aún no se ha validado operativamente.
4. La subida de archivos valida firmas binarias y usa nombres seguros. Se implementó un driver local/S3-compatible; el proveedor S3 real y PostgreSQL aún no se han probado operativamente.
5. PostgreSQL exige validación de certificados TLS en producción mediante `rejectUnauthorized: true`; `DB_SSL_CA` permite configurar la CA del proveedor.
6. El frontend compila correctamente y su lint no presenta errores, sólo advertencias no bloqueantes.
7. El backend expone liveness en `/health`, readiness con comprobación de base de datos en `/ready`, propaga `x-request-id` y registra errores en formato estructurado.
8. La cobertura backend se ejecuta con una configuración dedicada; el último dato histórico es 79,60% de statements y 81,14% de líneas sobre 203 pruebas. Debe recalcularse con la suite actual antes de usarlo como indicador.
9. `companyService` y los hooks frontend de swaps, empresas e impacto usan contratos explícitos; se añadieron operaciones de completar, cancelar y solicitar verificación en el cliente.
10. El frontend ya expone las superficies principales del producto circular: `/swaps`, `/company` y `/impact`, con acciones conectadas a la API y navegación desde el layout.
11. Los swaps aceptados caducan tras 7 días si no se confirman; la tarea de limpieza se ejecuta cada 15 minutos y libera las reservas.
12. Completar un swap requiere confirmación independiente del proponente y del receptor; los objetos sólo pasan a `transferred` después de ambas confirmaciones.
13. Las notificaciones de swaps se persisten y exponen mediante `/notifications`; el backend también expone métricas de conversión en `/swaps/metrics` y el frontend las muestra en la vista de trueques.
14. Las preferencias por categoría se almacenan en `user_profiles.notification_preferences`; los usuarios pueden desactivar avisos internos desde su perfil sin afectar el registro de eventos de dominio.
15. Las preferencias se editan desde el perfil y se respetan al crear notificaciones; el próximo paso externo requiere proveedor y consentimiento de canal.
16. La métrica `completedSwapsCount` cuenta acuerdos completados con confirmación bilateral; `objectsCount` cuenta objetos transferidos y se presenta por separado. La metodología de CO₂e sigue sin validación y la interfaz mantiene esa advertencia.
17. El resultado actual no acredita tracción comercial ni ajuste producto-mercado; la estrategia y las hipótesis de validación se mantienen en [`docs/HALLA_PRODUCT_BUSINESS_STRATEGY.md`](./docs/HALLA_PRODUCT_BUSINESS_STRATEGY.md), el siguiente ciclo en [`docs/HALLA_NEXT_PHASE_PLAN.md`](./docs/HALLA_NEXT_PHASE_PLAN.md) y los gates hasta lanzamiento en [`docs/HALLA_MARKET_LAUNCH_ROADMAP.md`](./docs/HALLA_MARKET_LAUNCH_ROADMAP.md).

### 4.2 Estado de implementación
La aplicación B2C principal está implementada en `frontend-halla` y conectada
con las rutas backend existentes. Las APIs de `swaps`, `companies` e `impact`
disponen de rutas, controladores, servicios, hooks, pantallas y pruebas de
integración. El rebranding visual se ha aplicado al shell, feed, publicación,
detalle, login, registro, guardados, perfil, avisos, impacto, trueques y
empresa.

La limpieza técnica reciente eliminó módulos históricos `.mjs`, dependencias no
utilizadas y referencias a MinIO/YAMLJS sin implementación activa. El servicio
de archivos soporta almacenamiento local para desarrollo y almacenamiento
compatible con S3 para producción mediante `FILE_STORAGE_DRIVER`; el bucket
privado se sirve a través de la API. Producción rechaza el driver local. El
adapter requiere validación con un proveedor real antes del despliegue.

### 4.3 Siguientes pasos
Cualquier agente o desarrollador que asuma el proyecto debe proceder en este orden:

El plan operativo secuencial, con fases, entregables, gates y métricas, está
detallado en [`docs/HALLA_NEXT_PHASE_PLAN.md`](./docs/HALLA_NEXT_PHASE_PLAN.md).
La siguiente fase es preparación y piloto hiperlocal, no expansión de alcance.
La ruta desde piloto hasta lanzamiento público limitado está en
[`docs/HALLA_MARKET_LAUNCH_ROADMAP.md`](./docs/HALLA_MARKET_LAUNCH_ROADMAP.md);
el lanzamiento requiere superar sus gates de demanda, cumplimiento y operación.

1. **Completar staging seguro:** validar PostgreSQL con TLS y el driver S3 con
   proveedor real, respaldos/restauración, frontend estático con fallback SPA,
   CORS explícito, secretos y scheduler único.
2. **Validar demanda en A Coruña:** entrevistas, piloto en una zona acotada,
   medir trueques completados, objetos transferidos, repetición, moderación y densidad antes de
   expandir o vender.
3. **Reducir deuda de lint:** resolver la restauración de sesión en
   `AuthProvider`, evaluar la advertencia de `react-hook-form` en
   `RegisterPage`, y continuar con tipos `any` de alto impacto.
4. **Revisar dependencias moderadas restantes:** concentradas en Sequelize,
   Swagger y cadenas transitivas, sin usar `npm audit fix --force`.
5. **Diseñar canales externos:** proveedor de correo/push, consentimiento,
   entregas asíncronas, reintentos e idempotencia.
6. **Validar superficies implementadas:** pruebas de usabilidad de filtros y
   mapa, divulgación del proveedor de teselas y control del ciclo B2B. La
   publicación de excedentes ya valida la empresa propietaria; falta completar
   reclamación, entrega y disputas.
7. **Validar métricas de producto:** mantener como North Star los trueques
   completados, contados una vez por acuerdo, y reportar objetos transferidos
   como métrica separada mientras otros tipos carezcan de confirmación;
   API de impacto sin rankings personales ni métricas ambientales hasta validar
   metodología independiente.
8. **Completar preparación empresarial:** entrevistas de descubrimiento,
   presupuesto mensual de 18 meses con costes reales, revisión legal española,
   control de marca/dominio y diseño del piloto con socios identificados.

### 4.4 Reglas Operativas
> **Nota para IAs:** Todas las decisiones de sintaxis, reglas de linting y uso de librerías están delegadas en el archivo secundario `agents.md` o `.cursorrules`. Consultar ese archivo para detalles de implementación (ej. prohibición del tipo `any`, uso estricto de camelCase, directrices Tailwind). El estado real del repositorio se compone de aplicaciones npm independientes (`backend` y `frontend-halla`); no asumir una configuración pnpm-workspace que no exista en el árbol actual.

### 4.5 Puesta en marcha y configuración
*   **Desarrollo:** el backend usa SQLite local (`DataBase.sqlite`) y carga
    automáticamente `backend/.env` mediante `dotenv`; se deben aplicar las
    migraciones antes de `npm run dev`. El frontend usa `frontend-halla/.env.local`
    y `VITE_API_URL` para localizar la API.
*   **Producción:** el backend debe ejecutarse compilado con `npm start`,
    PostgreSQL y TLS validado; el frontend se construye con Vite y se publica
    como contenido estático desde `dist/`. Las credenciales, secretos JWT,
    certificados y rutas de almacenamiento deben inyectarse fuera del
    repositorio.
*   **Operación:** `FRONTEND_URL` debe coincidir con el origen público del
    frontend. `/health` y `/ready` son los endpoints de comprobación. Swagger
    sólo está disponible fuera de producción.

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
*   `estimated_co2e_kg`: DECIMAL(8,2) (campo legado/opcional, no comunicado como impacto validado)[cite: 25].
*   `impact_calculated_at`: TIMESTAMP[cite: 25].

### 5.2 Nuevas Tablas Core
*   **`companies` (B2B):** perfil empresarial, propietario, estado de verificación y campos B2B. No se emiten certificados RSC/ESG ni métricas de CO₂e verificadas.
*   **`swaps` (Trueques):** `id`, `proposer_id`, `receiver_id`, `offered_object_id`, `wanted_object_id`, `status` (`pending`, `accepted`, `rejected`, `completed`, `cancelled`), timestamps y `chat_thread_id`.
*   **`impact_metrics` (Agregados):** `id`, `entity_type` ('user' o 'company'), `entity_id`, periodos, y métricas (`objects_count`, `total_kg`, `co2e_kg`, `waste_kg`, `water_liters`, `lives_extended_years`)[cite: 26].

### 5.3 Orden de Migraciones Necesarias
1.  `11-add-type-to-objects.ts` (Columna type + campos nuevos + índices)[cite: 26].
2.  `12-create-companies-table.ts` (Tabla companies + FK en objects)[cite: 26].
3.  `13-create-swaps-table.ts` (Tabla swaps para trueques)[cite: 26].
4.  `14-create-impact-metrics-table.ts` (Tabla agregada + vistas)[cite: 26].
5.  `15-add-deferred-foreign-keys.ts` (FKs diferidas para compatibilidad SQLite/PostgreSQL).
6.  `16-add-company-owner.ts` (Propietario de empresa).
7.  `17-add-object-availability.ts` (Disponibilidad `available`, `reserved`, `transferred`).
8.  `18-add-roles-and-company-verification.ts` (Roles y flujo administrativo de verificación).
9.  `19-add-swap-confirmations.ts` (Confirmación bilateral y finalización segura).
10. `20-create-notifications.ts` (Notificaciones internas persistidas).
11. `21-add-notification-preferences.ts` (Preferencias de comunicación por usuario).

---

## 6. Frontend: Arquitectura Actualizada (Feature-First)

### 6.1 Evolución futura de Features
La aplicación actual mantiene una estructura estable por páginas, componentes,
providers y hooks. Una migración futura a `src/features/` puede evaluarse cuando
el volumen de producto lo justifique, pero no es una tarea inmediata:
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
| **1** | **Repo init** | Vite + Tailwind + TanStack Query + React Router | ✅ |
| **2** | **Design System** | Sistema visual HALLA en Tailwind, tokens, botones, tarjetas, navegación y patrones de estado; Storybook aún pendiente | ◐ |
| **3** | **Config API** | Axios instance + interceptors (auth, error handling) + TanStack Query setup + Query Keys factory | ✅ |
| **4** | **Auth Flow** | Login/Register + JWT storage (access + refresh) + `useAuth` hook + Protected routes | ✅ |
| **5** | **Layout Shell** | Header + BottomNav + Outlet + providers de Query, Auth, Theme y Toaster | ✅ |
| **6** | **Feed Feature** | ObjectCard, feed, búsqueda, filtros, guardados y mapa | ✅ |
| **7** | **Create Feature** | Publicación guiada con tipo, imágenes, ubicación y FormData | ✅ |
| **8** | **Map Feature** | Vista de mapa integrada en feed y navegación de retorno; clustering avanzado pendiente | ◐ |
| **9** | **Impact Dashboard** | Trueques completados y objetos transferidos por separado, con criterios de cómputo y límites de claims; sin ranking público por ID | ✅ |
| **10** | **Swap Feature** | Lista, métricas, aceptar, rechazar, cancelar y completar | ✅ |
| **11** | **Company Feature**| Perfil/dashboard y solicitud de verificación | ✅ |
| **12** | **CI/CD** | Pipeline de calidad con E2E; staging y observabilidad externa pendientes | ◐ |

---

### 7.1 Checklist de Cierre (Definition of Ready para Sprint 1)

| Área | Criterio | Estado |
| :--- | :--- | :--- |
| **Naming** | `HALLA` validado + dominios reservados | ✅ |
| **Brief** | Core loop, 4 tipos, feed, impacto prudente y monetización B2B por validar | ✅ |
| **Backend** | Migraciones 11-15 ejecutables + modelos B2C y circulares | ✅ |
| **Frontend** | Repo inicializado + Auth + Feed + páginas base | ✅ |
| **API Contract**| Endpoints B2C tipados + OpenAPI backend | ✅ |
| **CI/CD** | Pipeline de calidad y E2E passing; deploy preview, staging y observabilidad externa pendientes | ◐ |
| **Storybook** | Design System documentado (Button, Card, Tag, Pin, FAB) | ◻ |
