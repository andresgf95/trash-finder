# Ruta de HALLA hasta el lanzamiento al mercado

**Revisión:** 16 de diciembre de 2026
**Estado actual:** MVP funcional, en preparación de piloto hiperlocal; no hay
validación documentada de demanda, product-market fit, acuerdos comerciales ni
operación productiva con proveedores reales.
**Horizonte:** secuencia orientativa de 9–18 meses desde el inicio de la
validación primaria y preparación de piloto. El calendario depende de los
gates, la disponibilidad de participantes, las revisiones profesionales y la
financiación. No es una fecha comprometida de lanzamiento.

## 1. Qué significa “lanzar al mercado”

Para HALLA, lanzamiento no significa publicar la URL ni abrir el registro a
cualquier ciudad. Significa abrir una zona delimitada a participantes reales,
con una propuesta comprensible, oferta suficiente, soporte y moderación
operativos, base legal revisada, infraestructura recuperable y una economía
que permita sostener el servicio.

El primer lanzamiento recomendado es **público pero geográficamente limitado
a una zona de A Coruña**, con P2P gratuito, categorías de bajo riesgo y un
equipo capaz de atender cada incidencia. No presentar el lanzamiento como
escala nacional ni como prueba automática de ajuste producto-mercado.

La North Star será el número de **trueques completados** (un acuerdo bilateral
cuenta una vez). El número de objetos transferidos se informa por separado. No
se contarán publicaciones, reservas ni registros como transacciones o impacto.

### Punto de partida y trabajo todavía pendiente

El producto ya tiene un MVP funcional y pruebas automatizadas. Se han añadido
mejoras locales de preparación —TLS de PostgreSQL, validación estricta de
CORS y readiness para DB/almacenamiento—, pero eso **no equivale a staging
productivo verificado**. Siguen sin acreditarse:

- entrevistas, pruebas de usabilidad y evidencia de demanda propia;
- comunidad colaboradora con alcance y calendario confirmados;
- despliegue contra PostgreSQL/S3 reales, backup y restauración ensayados;
- revisión legal profesional, presupuesto con costes observados y equipo de
  soporte/moderación asignado;
- operación con participantes reales, retención y disposición a pagar.

Por tanto, el trabajo empieza en las fases A–C en paralelo de forma limitada.
El trabajo de desarrollo local no debe presentarse como cierre de esos gates
externos.

## 2. Ruta y criterios de avance

Las duraciones se superponen cuando no hay dependencia. Una fase se abre solo
tras cumplir su gate; los retrasos de legal, infraestructura, socios o
seguridad desplazan el calendario, no rebajan el gate.

| Fase | Horizonte orientativo | Entregables principales | Gate de avance |
|---|---:|---|---|
| **A. Descubrimiento y foco** | Meses 0–1 | Completar entrevistas y observación según `HALLA_NEXT_PHASE_PLAN.md`; seleccionar segmento, zona, categorías y tarea prioritaria. Registrar alternativas actuales, barreras y evidencia negativa. | Problema repetido y segmento al que se puede llegar; caso de uso y límites aprobados. Si no aparece, cambiar foco antes de desarrollar. |
| **B. Diseño y preparación del piloto** | Meses 1–3 | Probar el recorrido publicar → encontrar → acordar → completar/cancelar → reportar; acordar reglas de participación, manual de soporte/moderación y protocolo de incidentes; designar comunidades colaboradoras. Revisión profesional de privacidad y del encaje legal antes de cualquier prueba pública. | El flujo se entiende en pruebas; responsables y participantes confirmados; no hay bloqueadores de seguridad, privacidad o responsabilidad sin mitigación. |
| **C. Staging y ensayo operativo** | Meses 1–3, en paralelo | PostgreSQL/TLS y almacenamiento real; migraciones desde cero; backups y restauración probados; health/readiness, alertas, CORS, secretos, scheduler y recuperación; prueba de carga acorde a la escala piloto; ensayo de soporte y rollback. | Rehearsal documentado y exitoso, incluidas restauración de DB y recuperación de archivos; un operador distinto de quien desarrolló puede seguir el runbook. |
| **D. Piloto cerrado** | Meses 3–6 | Piloto de 8–12 semanas, en una zona y con invitaciones controladas. Seguimiento semanal de funnel, liquidez, repetición, incidencias, no-shows y coste de servicio. Entrevistas posteriores a entregas y abandonos. | Decisión basada en muestra y riesgos: iterar, cambiar el segmento, detener o pasar a replicación. Las referencias iniciales (60 trueques completados, 25% de repetición a 60 días, 80% de resultados explícitos, moderación mediana <15 min/acuerdo) son hipótesis, no cuotas ni garantías. |
| **E. Repetibilidad local** | Meses 6–9 | Aplicar el playbook en otra comunidad/zona de A Coruña; comparar cohortes y costes. Probar captación por canales concretos y oferta ancla. Introducir B2B solo mediante propuestas manuales y delimitadas, si existe un comprador y un problema distinto del P2P. | El flujo puede repetirse en dos zonas sin depender de soporte extraordinario; calidad, confianza y coste no empeoran de forma inaceptable. Para avanzar B2B, validar pago/renovación y margen; de otro modo mantenerlo como hipótesis. |
| **F. Preparación de lanzamiento limitado** | Meses 8–12 | Congelar alcance; cerrar hallazgos críticos; completar revisión legal y textos; validar marca/dominio; preparar web de aterrizaje, onboarding, mensajes, FAQ, reglas, canales de soporte y moderación; firmar acuerdos necesarios; presupuestar 12 meses con costes observados; definir plan de lanzamiento y rollback. | Aprobación conjunta de producto, operaciones, ingeniería y negocio; asesoría identifica obligaciones y mitigaciones; caja y responsables cubren soporte, moderación, infraestructura e incidentes. |
| **G. Lanzamiento público limitado** | Meses 10–15 | Abrir el registro y las publicaciones solo en la zona y categorías aprobadas. Activar canales locales acordados, contenido útil, referidos posteriores a un trueque completado y atención de incidencias. Revisión diaria inicial y semanal después. | Servicio estable y seguro durante la ventana acordada; liquidez y soporte dentro de límites; si las métricas de seguridad, operación o disponibilidad superan umbrales de pausa, cerrar temporalmente nuevas altas/publicaciones y corregir. |
| **H. Decisión de expansión** | Meses 12–18 o después | Revisar cohortes maduras, repetición, coste por trueque, concentración de oferta, margen/financiación y carga de moderación. Actualizar estrategia, presupuesto y playbook. | Expandir solo si se repiten resultados en dos zonas, existe capacidad operativa y la caja soporta la siguiente etapa. Si no, mantener la zona, pivotar o detener. |

El calendario puede contraerse si las dependencias se resuelven pronto, pero no
se recomienda comprimir entrevistas, revisión legal, prueba de restauración ni
el periodo mínimo necesario para observar repetición.

## 3. Qué debe estar listo en cada dimensión

### Producto y diseño

- Definición explícita de usuario inicial, propuesta y alcance geográfico;
  onboarding que explique qué se puede publicar y cómo funciona un trueque.
- Oferta vigente y estados inequívocos; cancelación y reporte accesibles;
  confirmación bilateral que no presione a nadie.
- Accesibilidad móvil, teclado, contraste, lector de pantalla y estados de
  carga/error; castellano y gallego revisados para los flujos críticos.
- Ubicación pública aproximada, separación de dirección privada, política
  visible de seguridad y objetos prohibidos.
- Pruebas de usabilidad en las rutas principales y corrección de fallos que
  impidan completar la tarea.

### Negocio y marketing

- Un segmento y canal de adquisición iniciales; no una campaña amplia basada
  en descargas. Los socios potenciales no se consideran acuerdos hasta que
  exista responsable, fecha y alcance confirmados.
- Mensaje: encontrar y reutilizar objetos localmente con coordinación clara.
  No usar claims de impacto neto, CO₂e evitado, neutralidad o ESG sin
  metodología y revisión aplicables.
- Modelo de entrada: P2P gratuito durante la validación. B2B limitado a
  campañas/servicios cuya compra, coste de entrega y renovación se prueben.
- Presupuesto mensual de 12–18 meses que incluya hosting, base de datos,
  almacenamiento, correo si se incorpora, dominios, asesoría, seguros,
  soporte, moderación, adquisición y contingencia. Separar subvenciones
  solicitadas de caja concedida.
- Identidad de marca, dominio y materiales comprobados antes de comunicar
  disponibilidad pública.

### Ingeniería y operaciones

- Staging/prod con proveedores reales; TLS estricto; secretos fuera del repo;
  despliegue repetible y migraciones ejecutadas una sola vez.
- Backups de DB y archivos, restauración probada y responsables/RPO/RTO
  explícitos; el backup no se considera válido hasta recuperar datos.
- Alertas, request IDs, logs sin información sensible, límites de gasto y
  cuotas, readiness para DB+storage y procedimiento de incidente.
- Scheduler en instancia única; permisos mínimos en S3; carga, lectura y
  borrado de archivos comprobados tras reinicio.
- Matriz de versiones, rollback y pausa de altas. Umbrales de carga y
  disponibilidad definidos para el tamaño real del piloto, no para una escala
  hipotética.
- Cobertura de casos críticos: autenticación, permisos, trueque completo,
  cancelación/expiración, reportes, imágenes, degradación de proveedores y
  navegación clave.

### Legal, confianza y seguridad

- Dictamen profesional sobre términos, privacidad, DSA/DAC7, consumo,
  seguridad de producto, residuos, accesibilidad y papel de HALLA según los
  flujos exactos que se lanzan.
- Responsable del tratamiento y contratos/roles con proveedores; inventario
  de datos, finalidad, base jurídica, retención, derechos y gestión de
  incidentes.
- Condiciones de uso, contacto y reclamaciones; flujo de notice-and-action,
  moderación y retirada; política de categorías permitidas y artículos
  retirados/recalls.
- Procedimientos para fraude, acoso, daños, disputas y no-shows, incluida
  escalada humana. Verificación de empresa no implica garantía de seguridad.
- Visto bueno legal de textos, privacidad y claims antes de campañas públicas.

## 4. Métricas que deciden el lanzamiento

Revisar definiciones, denominadores, tamaño de muestra y ventanas temporales
antes de empezar a medir. No exponer analítica de terceros ni telemetría
innecesaria.

| Dimensión | Señales a observar | Condición de apertura/continuidad |
|---|---|---|
| Liquidez | Tiempo hasta contacto, tasa de respuesta, oferta/demanda por categoría y zona | Existe suficiente oferta reciente y se atienden contactos; definir umbral con los datos del piloto. |
| Conversión | Publicación válida → contacto → acuerdo → trueque completado | Tendencia coherente entre cohortes; investigar abandonos antes de aumentar adquisición. |
| Repetición | Segundo trueque a 30/60/90 días | Revisar cohortes maduras. El 25% a 60 días es una hipótesis inicial que debe reinterpretarse según muestra y segmento. |
| Confianza | Incidentes, reportes, no-shows, disputas, tiempo de respuesta y resultado | Ningún riesgo grave sin respuesta; pausa inmediata si el equipo no puede atender incidentes críticos. |
| Operación | Minutos de soporte/moderación por acuerdo, coste por trueque, disponibilidad y errores | Capacidad y presupuesto reales para cubrir la zona; objetivo preliminar <15 minutos de moderación por acuerdo, a validar. |
| Economía | Coste de adquisición activada, coste de servicio, margen de B2B y caja | Plan financiable con costes observados; no contabilizar ayudas ni ingresos no firmados. |
| Producto | Tasa de error en tareas críticas, accesibilidad y satisfacción cualitativa | Sin defectos críticos en publicar, contactar, cancelar/reportar y confirmar. |

Las cifras no compensan riesgos graves. Una tasa alta de completitud no habilita
el lanzamiento si hay fallos de privacidad, fraude sin respuesta, restauración
no probada o soporte insuficiente.

## 5. Plan de salida al mercado

### Antes de abrir (4–8 semanas)

1. Seleccionar barrio/zona, categorías y límites; estimar capacidad máxima de
   nuevas altas por semana con base en moderación y soporte.
2. Conseguir oferta inicial suficiente de residentes y comunidades. No comprar
   campañas amplias antes de tener inventario vigente y capacidad de respuesta.
3. Preparar landing page con propuesta clara, límites geográficos, reglas,
   privacidad, contacto y enlace a condiciones.
4. Crear guías prácticas: publicar un objeto, coordinar una recogida segura,
   cancelar, reportar y confirmar. Casos y fotos solo con consentimiento.
5. Ensayar soporte, moderación, incidentes, restore, rollback y pausa de
   registros; repartir guardias y escalado.
6. Confirmar disponibilidad operativa, jurídica y financiera en una reunión
   go/no-go con responsables nombrados y decisión registrada.

### Lanzamiento (primeras 2–4 semanas)

- Abrir por cohortes o invitaciones escalonadas para controlar densidad y
  soporte; mantener las zonas no preparadas cerradas.
- Activar canales de comunidades colaboradoras solo con su autorización y
  calendario. Evitar prometer cobertura donde no haya oferta.
- Monitorizar a diario disponibilidad, errores, moderación, reportes y
  tiempos de respuesta; revisar semanalmente funnel y experiencia.
- Probar una sola hipótesis de canal por vez; atribuir altas/activación sin
  recopilar más datos de los necesarios.
- No lanzar a la vez pagos, anuncios, expansión B2B y expansión geográfica.

### Primeros 90 días tras abrir

- Semanal: salud del servicio, entregas, incidentes, no-shows, densidad y
  soporte.
- Mensual: cohortes maduras, repetición, coste por trueque, costes de canal,
  caja y carga de moderación.
- Día 30: corregir fricción de onboarding/liquidez; limitar altas si el soporte
  está saturado.
- Día 60: revisar repetición inicial, incidentes y economía; detener canales
  con coste alto y bajo uso.
- Día 90: decidir mantener zona, iterar, pivotar o abrir la siguiente zona.
  No declarar PMF por el mero hecho de haber lanzado.

## 6. Go/no-go y pausa

**GO** solo si todos estos bloques tienen evidencia y un responsable:

- Demanda local observada y oferta inicial comprometida.
- Recorrido probado y canales de cancelación, reporte y soporte visibles.
- Revisión legal profesional completada para el flujo público concreto.
- Producción/staging validado con PostgreSQL y almacenamiento reales.
- Backup y restore de DB y archivos ensayados; rollback disponible.
- Presupuesto y capacidad de moderación/soporte para el volumen habilitado.
- Métricas, umbrales de pausa y canal de incidentes definidos.

**NO-GO / PAUSA** ante incidente grave sin resolver, pérdida o exposición de
datos, fallos repetidos de entrega/archivos, restore fallido, soporte por
encima de capacidad, falta de liquidez sostenida o ausencia de responsable de
moderación. La respuesta puede ser desactivar nuevas publicaciones, limitar
categorías o cerrar temporalmente la zona mientras se corrige.

## 7. Decisiones que no se deben dar por tomadas

- La zona exacta, el segmento final y el flujo de regalo frente a trueque se
  eligen con investigación, no por conveniencia técnica.
- Las comunidades ancla, acuerdos, marcas, dominio, proveedores y tarifas
  requieren confirmación externa.
- No está decidido que HALLA deba monetizar al usuario final ni que la línea
  B2B sea viable.
- El presupuesto gratuito de estudiante es una opción a comprobar, no una
  condición garantizada para producción ni sustituto de control de costes.
- Los umbrales de piloto son hipótesis revisables, no evidencia actual.

## 8. Documentos relacionados

- [`HALLA_NEXT_PHASE_PLAN.md`](./HALLA_NEXT_PHASE_PLAN.md): ejecución de
  preparación y piloto hiperlocal.
- [`HALLA_PRODUCT_BUSINESS_STRATEGY.md`](./HALLA_PRODUCT_BUSINESS_STRATEGY.md):
  hipótesis de mercado, producto, modelo y compliance.
- [`../backend/STAGING_RUNBOOK.md`](../backend/STAGING_RUNBOOK.md):
  configuración y operación de staging.
