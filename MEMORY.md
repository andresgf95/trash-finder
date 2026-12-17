# HALLA - Memoria técnica del proyecto

> Última actualización: 16 de diciembre de 2026.

## Punto actual

HALLA está en la fase de **cierre de la consolidación B2C y del rebranding
frontend**. El núcleo de economía circular ya está implementado y validado:
publicación, descubrimiento, guardados, reportes, empresas, impacto,
notificaciones y trueques con reserva, expiración y confirmación bilateral.

La prioridad no es añadir más endpoints de dominio. El siguiente ciclo debe
cerrar calidad y operación: staging con PostgreSQL/TLS, validación con un
proveedor S3, reducción de deuda de lint y validación hiperlocal de demanda.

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
- Almacenamiento: `FILE_STORAGE_DRIVER=local` o compatible con S3. El driver
  S3 se ha probado por configuración y tipos, no con un proveedor real.
- Búsqueda: filtros por tipo, texto y radio; compartir coordenadas es optativo
  y se redondean a tres decimales. El mapa usa teselas OSM por defecto y el
  proveedor recibe IP y área visible.
- Excedentes B2B: publicación vinculada a una empresa propiedad del usuario,
  con categoría y fecha de expiración opcional.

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
- Backend: 18 suites y 218 tests correctos.
- Frontend: `npm run typecheck` correcto.
- Frontend: `npm run build` correcto.
- Frontend E2E: 12 pruebas Playwright correctas.
- Frontend: `npm run lint` correcto sin errores bloqueantes.
- `git diff --check` correcto.

Advertencias conocidas:

- `AuthProvider.tsx`: `set-state-in-effect` durante la restauración asíncrona de
  sesión.
- `RegisterPage.tsx`: advertencia de compatibilidad de `react-hook-form`.
- El bundle frontend usa code splitting por ruta; el chunk común sigue siendo
  superior a 500 kB minificado y requiere revisar dependencias si el rendimiento
  móvil se convierte en prioridad.
- La auditoría runtime del backend mantiene 10 vulnerabilidades moderadas, sin
  críticas ni altas; la auditoría runtime frontend está limpia. No ejecutar
  `npm audit fix --force` sin revisar compatibilidad.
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
4. No reintroducir Zustand, MinIO, YAMLJS ni módulos `.mjs` históricos; el
   soporte de almacenamiento remoto implementado usa el SDK S3.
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
