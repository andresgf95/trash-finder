# Moderación B2B de HALLA

## Alcance y reglas

La moderación B2B tiene dos colas separadas: verificación de empresas y
excedentes empresariales. Sólo usuarios con rol `moderator` o `admin` pueden
consultarlas o resolverlas; los cambios se atribuyen al revisor y guardan fecha
y motivo de rechazo.

1. Una empresa envía la solicitud de verificación. Sólo una solicitud pendiente
   entra en cola. El equipo puede aprobarla o rechazarla con un motivo obligatorio.
   Una empresa rechazada puede corregir sus datos y volver a solicitar revisión;
   una empresa aprobada no vuelve a la cola mediante una nueva solicitud.
2. Sólo una empresa aprobada puede publicar un excedente. El anuncio se crea en
   estado `pending` y no aparece en feed, búsqueda, mapa ni detalle público hasta
   su aprobación. El equipo aprueba o rechaza con motivo obligatorio para el
   rechazo.
3. La persona propietaria puede consultar sus anuncios pendientes o rechazados.
   Editar un anuncio empresarial aprobado lo devuelve a `pending` para revisar
   de nuevo el contenido actualizado. Los objetos no empresariales mantienen su
   comportamiento actual.
4. El revisor no puede resolver anuncios ya revisados ni empresas que no estén
   pendientes. La decisión registra el usuario y el instante de revisión; el
   rechazo registra también el motivo mostrado a la empresa.

## Operación en la aplicación

Moderadores y administradores encuentran las dos colas en **Moderación B2B**.
El panel no se muestra a otros roles y la API vuelve a comprobar el rol en cada
solicitud. La asignación de estos roles se debe hacer por el equipo operativo;
no existe una acción de autoasignación desde la aplicación.

Las rutas para integrar clientes adicionales son:

- `GET /api/v1/companies/moderation/verifications`
- `POST /api/v1/companies/:id/verification-review`
- `GET /api/v1/objects/moderation/business-excess`
- `POST /api/v1/objects/:id/moderation-review`

Las decisiones aceptan `{"decision":"approved"}` o
`{"decision":"rejected","reason":"..."}`. El motivo es obligatorio al
rechazar. La persona propietaria consulta el resultado desde el panel de empresa
o el detalle privado de su anuncio.

## Límite operativo

El estado y la última decisión quedan persistidos en el registro de empresa o
anuncio. Este flujo no sustituye un historial append-only, un sistema de
apelaciones, ni políticas externas de contenido/retención. Antes de abrirlo a
empresas reales, el equipo debe designar revisores, tiempos de respuesta,
criterios de prueba documental y un canal de apelación.
