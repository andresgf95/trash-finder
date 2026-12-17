# Runbook de staging

## Configuración mínima

Staging debe usar `NODE_ENV=production`, PostgreSQL con TLS validado y
almacenamiento de archivos S3-compatible. Las variables sensibles deben venir del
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
FILE_STORAGE_DRIVER=s3
S3_BUCKET=halla-uploads
# S3_ENDPOINT=https://<account-or-provider-endpoint>
# Prefer runtime workload identity; otherwise inject both S3 access keys as secrets.
TRUST_PROXY=true
LOG_LEVEL=info
```

`CORS_ALLOWED_ORIGINS` debe contener únicamente orígenes HTTPS exactos (sin
rutas ni barra final), separados por comas. `FRONTEND_URL` también debe ser un
origen HTTPS exacto en producción. `TRUST_PROXY=true` sólo es válido cuando el
proceso está detrás de un reverse proxy controlado por el equipo.
`DB_SSL_CA` indica la ruta a un archivo PEM; el backend lee su contenido y lo
usa como CA de PostgreSQL. Si el proveedor no entrega una CA propia, se mantiene
la validación estricta del certificado con las CA de confianza del sistema.
Producción exige almacenamiento S3-compatible para que las imágenes sobrevivan
a la sustitución de instancias. Las credenciales estáticas son opcionales si el
entorno proporciona workload identity; si se configuran, deben suministrarse
la clave y el secreto conjuntamente. Un endpoint S3 personalizado debe usar
HTTPS.

## Despliegue

1. Construir el artefacto inmutable con `npm ci` y `npm run build`. El build
   resuelve los alias TypeScript para que Node pueda ejecutar `dist/`.
2. Ejecutar `npm run db:migrate:prod` una sola vez contra la base de staging
   antes de arrancar las réplicas; verificar el resultado con
   `npm run db:migrate:status:prod`.
3. Verificar `GET /api/v1/ready` y esperar HTTP 200 antes de enviar tráfico.
   Readiness comprueba conectividad de la base de datos y disponibilidad de
   escritura/lectura del almacenamiento; un 503 incluye solo el estado de cada
   componente, nunca detalles o credenciales.
4. Arrancar el proceso con `npm start`.
5. Mantener una sola instancia con el scheduler activo. Si se despliegan
   varias réplicas, las tareas periódicas deben moverse a un worker único o
   coordinarse mediante un lock distribuido antes de habilitarlas.

No ejecutar `npm run db:seed` en staging salvo que se haya confirmado que la
base es desechable: el seed elimina los datos existentes en `development`.

## Verificación y rollback

- El workflow de CI construye el artefacto y aplica las migraciones compiladas
  desde cero contra PostgreSQL 16. Esto detecta incompatibilidades de esquema y
  errores de ejecución del artefacto antes de integrar cambios, pero no
  sustituye validar TLS, proveedor, copias de seguridad ni restauración en
  staging.
- **Liveness:** `/api/v1/health` debe devolver HTTP 200.
- **Readiness:** `/api/v1/ready` debe devolver HTTP 200 y confirmar acceso a
  PostgreSQL y al almacenamiento de archivos configurado. Para S3, concede
  permiso `s3:ListBucket` sobre el bucket para la comprobación `HeadBucket`,
  además de los permisos de objeto necesarios para la aplicación.
- **Uploads:** crear un objeto con imagen y comprobar que el archivo persiste
  tras reiniciar el proceso.
- **Errores:** revisar respuestas 5xx, request IDs y logs del proceso.
- **Rollback:** detener el tráfico, conservar el artefacto anterior, restaurar
  la versión anterior y revertir migraciones sólo con una migración `down`
  compatible y previamente probada.

## Backups y recuperación

Configurar backups automáticos de PostgreSQL con retención definida por el
proveedor y probar una restauración periódica en una base aislada. El bucket
S3 debe tener versionado o una estrategia de recuperación acorde con la política
de retención; perder archivos o la base deja referencias de objetos incompletas.
