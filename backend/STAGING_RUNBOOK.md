# Runbook de staging

## Configuración mínima

Staging debe usar `NODE_ENV=production`, PostgreSQL con TLS validado y un
directorio de uploads persistente. Las variables sensibles deben venir del
gestor de secretos del proveedor, no de un archivo versionado:

```dotenv
NODE_ENV=production
DB_DIALECT=postgres
DB_URL=postgres://usuario:contraseña@host:5432/halla
DB_SSL_CA=/ruta/a/provider-ca.pem
JWT_ACCESS_SECRET=<secreto-aleatorio>
JWT_REFRESH_SECRET=<secreto-aleatorio>
FRONTEND_URL=https://staging.example.com
CORS_ALLOWED_ORIGINS=https://staging.example.com
UPLOAD_DIR=/var/lib/halla/uploads
TRUST_PROXY=true
LOG_LEVEL=info
```

`CORS_ALLOWED_ORIGINS` debe contener únicamente orígenes completos y exactos,
separados por comas. `TRUST_PROXY=true` sólo es válido cuando el proceso está
detrás de un reverse proxy controlado por el equipo.

## Despliegue

1. Construir una imagen o artefacto inmutable con `npm ci` y `npm run build`.
2. Ejecutar `npm run db:migrate` una sola vez contra la base de staging antes
   de arrancar las réplicas.
3. Verificar `GET /api/v1/ready` y esperar HTTP 200 antes de enviar tráfico.
4. Arrancar el proceso con `npm start`.
5. Mantener una sola instancia con el scheduler activo. Si se despliegan
   varias réplicas, las tareas periódicas deben moverse a un worker único o
   coordinarse mediante un lock distribuido antes de habilitarlas.

No ejecutar `npm run db:seed` en staging salvo que se haya confirmado que la
base es desechable: el seed elimina los datos existentes en `development`.

## Verificación y rollback

- **Liveness:** `/api/v1/health` debe devolver HTTP 200.
- **Readiness:** `/api/v1/ready` debe devolver HTTP 200 y confirmar acceso a
  PostgreSQL.
- **Uploads:** crear un objeto con imagen y comprobar que el archivo persiste
  tras reiniciar el proceso.
- **Errores:** revisar respuestas 5xx, request IDs y logs del proceso.
- **Rollback:** detener el tráfico, conservar el artefacto anterior, restaurar
  la versión anterior y revertir migraciones sólo con una migración `down`
  compatible y previamente probada.

## Backups y recuperación

Configurar backups automáticos de PostgreSQL con retención definida por el
proveedor y probar una restauración periódica en una base aislada. El volumen
de `UPLOAD_DIR` debe tener snapshots o replicación independientes de la base;
perder uno de los dos deja referencias de objetos incompletas.
