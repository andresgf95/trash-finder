# HALLA - Memoria técnica del proyecto

> Última actualización: 3 de noviembre de 2026.

## Punto actual

HALLA está en la fase de **cierre de la consolidación B2C y del rebranding
frontend**. El núcleo de economía circular ya está implementado y validado:
publicación, descubrimiento, guardados, reportes, empresas, impacto,
notificaciones y trueques con reserva, expiración y confirmación bilateral.

La prioridad no es añadir más endpoints de dominio. El siguiente ciclo debe
cerrar calidad y operación: pruebas end-to-end frontend, reducción de deuda de
lint, staging con PostgreSQL/TLS y revisión controlada de dependencias.

## Arquitectura vigente

- Monolito modular con dos aplicaciones npm independientes.
- Backend: Node.js, Express, TypeScript, Sequelize, JWT, Zod, Jest y
  Supertest.
- Desarrollo/pruebas: SQLite.
- Producción: PostgreSQL con TLS validado.
- Frontend: React 19, Vite, TypeScript, React Router, TanStack Query, Tailwind,
  React Hook Form y Sonner.
- Estado cliente: React Context y estado local; Zustand no está instalado ni se
  utiliza.
- Almacenamiento activo: archivos locales mediante `UPLOAD_DIR`. No existe un
  driver MinIO/S3 activo.

## Funcionalidad implementada

Rutas frontend principales:

`/`, `/search`, `/saved`, `/create`, `/object/:id`, `/profile`, `/swaps`,
`/company`, `/impact` y `/notifications`.

Reglas de trueques:

1. Los objetos no pueden reutilizarse en trueques activos.
2. Aceptar reserva los objetos dentro de una transacción.
3. Las reservas aceptadas caducan a los 7 días.
4. La limpieza automática se ejecuta cada 15 minutos.
5. Proponente y receptor confirman de forma independiente.
6. La transferencia sólo ocurre tras ambas confirmaciones.
7. Los eventos relevantes generan notificaciones persistidas respetando las
   preferencias del destinatario.

## Estado visual

El rebranding HALLA está aplicado al shell responsive, feed, búsqueda,
publicación, detalle, login, registro, guardados, perfil, avisos, impacto,
trueques y empresa. La identidad usa el wordmark `HALLA.`, paleta carbón,
crema, verde, lima, coral y azul, con `DM Sans` y `Space Grotesk`.

El preview local utilizado durante esta fase es:

```text
http://localhost:5188
```

## Validación más reciente

- Backend: `npm run typecheck` correcto.
- Backend: `npm run build` correcto.
- Backend: 15 suites y 203 tests correctos.
- Frontend: `npm run typecheck` correcto.
- Frontend: `npm run build` correcto.
- Frontend E2E: 9 pruebas Playwright correctas.
- Frontend: `npm run lint` correcto sin errores bloqueantes.
- `git diff --check` correcto.

Advertencias conocidas:

- `AuthProvider.tsx`: `set-state-in-effect` durante la restauración asíncrona de
  sesión.
- `RegisterPage.tsx`: advertencia de compatibilidad de `react-hook-form`.
- El bundle frontend usa code splitting por ruta; el chunk común sigue siendo
  superior a 500 kB minificado y requiere revisar dependencias si el rendimiento
  móvil se convierte en prioridad.
- La auditoría runtime mantiene 5 vulnerabilidades moderadas, sin críticas ni
  altas; no ejecutar `npm audit fix --force` sin revisar compatibilidad.
- Dependencias runtime actualizadas: `bcrypt` 6, `zod` 4, `uuid` 11 y
  `node-cron` 4.
- La base SQLite de desarrollo se puede poblar con `npm run db:seed`; crea tres
  usuarios funcionales con contraseña `Test123!@#` y cinco objetos de feed.

## Commits de referencia

- `0f5a01d`: primera implementación del rebranding frontend.
- `b9f9483`: refinamiento de descubrimiento e interacciones.
- `a916eed`: limpieza técnica y eliminación de artefactos obsoletos.
- `37597eb`: alineación visual de superficies secundarias.

## Cómo retomar

Antes de cambiar código:

1. Leer `README.md`, `HALLA_MASTER_PLAN.md` y este archivo.
2. Ejecutar `git status --short`.
3. Validar backend y frontend con los comandos descritos en los README.
4. No reintroducir Zustand, MinIO, YAMLJS ni módulos `.mjs` históricos.
5. No modificar contratos de negocio sin actualizar tipos, hooks, pruebas y
   documentación.

Orden recomendado:

1. Mantener y ampliar la suite E2E cuando se incorporen nuevos flujos; ya cubre
   navegación pública, autenticación, protección de rutas, feed, publicación,
   guardados y acciones principales de trueques.
2. Staging real con PostgreSQL, TLS, almacenamiento persistente y observabilidad.
3. Limpieza de warnings de lint de alto valor.
4. Revisar las vulnerabilidades moderadas restantes de Sequelize y Swagger.
5. Diseño de correo/push con consentimiento y entregas asíncronas.
