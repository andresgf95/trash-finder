# Plan de la siguiente fase de HALLA

**Revisión:** 16 de diciembre de 2026
**Horizonte inicial:** primeros 90 días para preparar y lanzar un piloto
cerrado. El piloto de 8–12 semanas y la decisión de escala pueden extender el
ciclo total a 4–6 meses.
**Estado:** propuesta de ejecución; no implica que existan acuerdos, demanda o
financiación confirmados.

## 1. Decisión estratégica

La siguiente fase de HALLA debe preparar y ejecutar un piloto hiperlocal
controlado en A Coruña. No se recomienda ampliar ahora la cobertura geográfica,
añadir más categorías ni construir una plataforma B2B completa. El objetivo es
comprobar si un segmento local puede completar entregas repetibles con un nivel
de confianza y un coste operativo aceptables.

La métrica principal será el número y la tasa de trueques completados, por
periodo, cohorte y zona: un acuerdo que ambas partes confirman cuenta una vez.
Mantener separado el número de objetos transferidos, ya que un trueque puede
mover más de un objeto. Publicaciones, reservas y registros no son entregas.
Donaciones y excedentes empresariales no se incorporarán a esta métrica hasta
disponer de su propio flujo verificable de entrega.

La fase termina con una decisión explícita: **continuar**, **iterar una vez**,
**cambiar el segmento o flujo**, o **detener el piloto**. No presupone
product-market fit ni resultados comerciales.

## 2. Alcance y principios

### Incluido

- Validación de un segmento, una zona y un flujo principal.
- Investigación de usuarios y organizaciones, más pruebas de usabilidad.
- Preparación de reglas de confianza, moderación, privacidad y soporte.
- Staging con PostgreSQL y almacenamiento compatibles con el despliegue
  previsto, backups, restauración y observabilidad básica.
- Piloto cerrado con comunidades colaboradoras, si se cumplen los gates.
- Medición de conversión a entrega, repetición, incidencias y coste de servicio.
- Pruebas limitadas de disposición a pagar B2B, sin construir SaaS completo.

### No incluido antes de superar los gates

- Expansión a varias ciudades o adquisición de usuarios a escala.
- Pagos, logística propia, chat externo, gamificación o rankings.
- Métricas o certificados ESG, CO₂e evitado o claims ambientales no validados.
- Lanzamiento público si no están resueltas las responsabilidades legales,
  privacidad, moderación y operación.

### Principios de decisión

1. Resolver fricciones que impidan una entrega segura antes de añadir alcance.
2. Separar hechos observados, hipótesis y decisiones en las métricas y
   comunicaciones.
3. Medir solo los datos necesarios y documentar finalidad, acceso y retención
   tras la revisión de privacidad correspondiente.
4. No convertir una señal de interés o una entrevista en demanda demostrada.
5. Si un gate falla, reducir alcance o detenerse; no compensarlo con más
   publicidad ni volumen de funciones.

## 3. Fases secuenciales y gates

Las duraciones son orientativas y pueden solaparse en tareas sin dependencias.
No se debe abrir una fase posterior si no se cumple su gate de entrada. El día
90 es un hito de preparación/inicio, no una fecha prometida para declarar
validación del piloto o product-market fit.

| Fase | Duración orientativa | Trabajo y entregables | Gate de salida |
|---|---:|---|---|
| **0. Alineación** | 3–5 días | Nombrar responsables funcionales; elegir una zona candidata; acordar presupuesto máximo de prueba; crear registro de hipótesis, riesgos y decisiones; definir qué flujo se investigará, sin comprometer aún su implementación. | Alcance que el equipo puede moderar y atender; dueño de cada decisión; hipótesis y límites escritos. |
| **1. Descubrimiento** | 2–3 semanas | Entrevistar a residentes y entidades; observar soluciones actuales y casos de coordinación; mapear oferta/demanda local; registrar barreras, lenguaje y motivos de abandono. Como objetivo de investigación, usar las 20 entrevistas a residentes y 8 a organizaciones/comercios ya propuestas en la estrategia, pero priorizar diversidad y profundidad sobre cumplir una cuota. | Problema concreto repetido en un segmento y evidencia suficiente para seleccionar un flujo. Si no aparece, reformular segmento/problema antes de construir. |
| **2. Diseño y definición del piloto** | 2–3 semanas | Probar el producto/prototipos con tareas de encontrar, publicar, contactar, acordar, cancelar, confirmar y reportar. Definir categorías permitidas y excluidas, comunidad, soporte, moderación, textos, política de incidencias y datos mínimos. Crear guion de onboarding y manual operativo del piloto. | Participantes comprenden el flujo sin asistencia excesiva; al menos dos comunidades candidatas expresan intención concreta de co-diseñar o participar, pendiente de confirmación formal. Privacidad y revisión legal inicial no identifican bloqueadores abiertos. |
| **3. Preparación técnica y operativa** | 3–5 semanas, en paralelo con fase 2 | Desplegar staging con PostgreSQL real y TLS, proveedor S3-compatible, frontend estático y fallback SPA; probar migración desde cero, backup y restauración; configurar secretos, CORS, scheduler único, logs y alertas; ensayar soporte, moderación, retirada de contenido e incidentes. Automatizar métricas mínimas con eventos definidos y controles de acceso. | Restore ensayado; integración real estable; alertas verificadas; runbook y responsables accesibles; no quedan bloqueadores críticos de seguridad, privacidad o operación. Si falla, limitarse a pruebas de usabilidad no públicas. |
| **4. Piloto cerrado** | 8–12 semanas | Ejecutar en una única zona y con categorías de bajo riesgo, invitaciones por comunidades colaboradoras, soporte explícito y revisión semanal. Registrar denominadores, abandonos, cancelaciones, no-shows, confirmaciones, reportes y minutos de soporte. Entrevistar a participantes después de completar o abandonar el flujo. | Revisar los objetivos piloto propuestos en la estrategia —60 trueques completados (un acuerdo por unidad), 25% de repetición en 60 días, 80% de acuerdos con resultado explícito y mediana de moderación menor a 15 minutos por acuerdo— contra el baseline real, el tamaño de muestra y los riesgos. Son hipótesis de decisión, no cuotas que justifiquen prácticas inseguras. |
| **5. Decisión de producto y negocio** | 1–2 semanas | Analizar resultados por cohorte, segmento y categoría; calcular coste directo por entrega/piloto; revisar feedback e incidentes; entrevistar organizaciones sobre presupuesto, alternativa actual, decisión de compra y renovación. Probar como máximo 2–3 propuestas B2B acotadas con trabajo manual asistido. | Evidencia para elegir continuar, iterar una vez, pivotar o detener. B2B solo avanza si hay pago/renovación o un caso de valor cuantificado y un margen de contribución plausible. |
| **6. Replicación controlada** | Tras el gate anterior | Si el piloto funciona, repetir el playbook en una segunda comunidad/zona. Comparar liquidez, repetición, confianza, moderación y costes; documentar qué se puede estandarizar y qué depende del contexto local. | Abrir otra zona solo cuando la primera tenga operación estable y la segunda pueda recibir soporte. La expansión regional requiere repetir resultados en dos zonas distintas; no basta con registros o publicaciones. |

## 4. Líneas de trabajo transversales

### Producto y diseño

- Mantener como recorrido prioritario: oferta vigente → contacto → acuerdo
  seguro → entrega → confirmación o resultado explícito.
- Revisar móvil primero, carga, error, estado vacío, caducidad, cancelación,
  accesibilidad por teclado/lector, contraste y claridad de estados.
- No solicitar ubicación precisa antes de que sea necesaria; no mostrar
  direcciones privadas en el feed ni en analítica.
- No presionar a confirmar una entrega no realizada. Dar salida visible a
  cancelación, reporte y soporte.
- Probar en castellano y gallego las superficies críticas; no declarar
  localización completa hasta que los flujos críticos estén traducidos y
  revisados.
- Mantener mapa/filtros solo si las pruebas demuestran que ayudan a encontrar
  una oferta y no crean exposición o fricción desproporcionada.

### Empresa, mercado y marketing

- Definir un perfil inicial de participante y una comunidad de entrada, no
  campañas generalistas.
- Tratar asociaciones, residencias o universidades como socios potenciales,
  no como canales asegurados hasta tener acuerdo y responsable.
- Estimar un presupuesto mensual de 18 meses con escenarios de fundador,
  piloto asistido y equipo mínimo. Usar cotizaciones y costes observados para
  hosting, soporte, asesoría, seguros y moderación; subvenciones no concedidas
  no cuentan como caja.
- Mantener P2P gratuito durante la validación. En B2B vender primero un
  resultado acotado y medible, no una suscripción de software sin uso
  recurrente demostrado.
- Comunicar utilidad, proximidad y trueques completados, distinguiéndolos del
  número de objetos transferidos. No anunciar impacto
  ambiental neto, CO₂e evitado, ahorro ESG ni disponibilidad legal de marca
  hasta verificar cada afirmación.
- Revisar términos, privacidad, DSA/DAC7, consumo, seguridad de productos,
  residuos, accesibilidad y contratos con asesoría española antes del piloto
  abierto; el checklist no sustituye dictamen profesional.

### Desarrollo y operaciones

**P0 — bloqueadores para piloto**

- Validar proveedor PostgreSQL, TLS, migraciones y conexión en staging.
- Validar proveedor S3-compatible con cargas, lectura, borrado y errores
  reales; fijar política de acceso privado.
- Separar el evento de trueque bilateral completado del número de objetos
  transferidos; no usar `objectsCount` como equivalente automático a entregas.
- Ensayar backup y restauración de base de datos y archivos; registrar
  RPO/RTO objetivo y límites conocidos.
- Comprobar CORS, secretos, rate limits, scheduler único, cierre ordenado,
  health/readiness y alertas de errores/cuotas.
- Definir y probar proceso de moderación, retirada, escalado y recuperación
  ante fallo del proveedor.

**P1 — necesarios según el flujo seleccionado**

- Si el piloto incluye donaciones o excedentes, implementar estados de reserva,
  cancelación y entrega confirmada para esos flujos antes de contarlos como
  entregas; incluir permisos, auditoría y pruebas.
- Si requiere comunicación externa, seleccionar proveedor después de validar
  canal y consentimiento; implementar entrega asíncrona, reintentos,
  idempotencia, preferencias y observabilidad.
- Añadir analítica propia mínima solo después de aprobación de finalidad,
  retención y permisos; no registrar texto privado ni ubicación precisa.
- Resolver avisos de lint que afecten a restauración de sesión o a formularios
  críticos; mantener typecheck, pruebas de regresión y E2E como gates.

**P2 — diferidos**

- Panel SaaS de empresas, pagos integrados, logística, gamificación,
  arquitectura distribuida y refactor amplio a estructura feature-first.
- Ejecutar estos trabajos únicamente si el piloto aporta evidencia de que
  reducen coste o aumentan repetición/ingresos, no como preparación abstracta
  para una escala aún no validada.

## 5. Métricas y definiciones

Antes de medir, documentar evento, momento de emisión, denominador, zona,
cohorte, retención y permisos. Los datos se recogen con minimización y revisión
de privacidad; no se lanzará telemetría invasiva para acelerar el plan.

| Métrica | Definición operativa |
|---|---|
| Trueque completado | Un acuerdo de trueque con confirmación independiente de ambas partes y los objetos correspondientes marcados como transferidos; cuenta una vez por acuerdo. No contar publicaciones ni reservas. |
| Objetos transferidos | Número de objetos que pasan al estado transferido. Mantenerlo separado del número de trueques completados, porque un acuerdo puede transferir más de un objeto. |
| Tasa de resultado explícito | Acuerdos iniciados que terminan en confirmación o cancelación explícita / acuerdos iniciados que ya alcanzaron la ventana de cierre definida. |
| Repetición a 60 días | Participantes que completan otra entrega en los 60 días posteriores a su primera entrega / participantes cuya ventana de 60 días ya finalizó. |
| Tiempo hasta primer contacto | Tiempo desde publicación elegible hasta primer contacto válido, reportado como mediana y percentiles por zona/categoría. |
| Tasa de no-show | Acuerdos con inasistencia reportada por una o ambas partes / acuerdos con recogida programada y ventana de evaluación finalizada. Separar disputa de confirmación. |
| Incidencias | Reportes y disputas por cada 100 acuerdos y por cada 100 entregas, con severidad y resultado. No usar una tasa baja si el canal de reporte no es visible. |
| Esfuerzo operativo | Minutos de soporte/moderación por trueque completado y por acuerdo fallido, junto con coste directo del piloto. |
| Conversión B2B | Organizaciones entrevistadas → calificadas → piloto acordado → pago → renovación; añadir horas de venta/soporte y margen de contribución. |

Los indicadores deben publicarse internamente con tamaño de muestra y periodo.
No comparar zonas o cohortes pequeñas sin declarar su incertidumbre. No tratar
metas iniciales como prueba estadística ni como promesa de marketing.

## 6. Gobierno, responsables y cadencia

Los responsables se asignan por rol y pueden recaer en una persona en un
equipo pequeño:

- **Producto:** alcance, hipótesis, métricas y decisión de continuar/pivotar.
- **Diseño/investigación:** entrevistas, pruebas, accesibilidad y síntesis de
  hallazgos.
- **Ingeniería/operaciones:** staging, datos, seguridad, backups,
  observabilidad y fiabilidad.
- **Comunidad/operación:** incorporación, moderación, soporte y registro de
  tiempos/incidencias.
- **Negocio:** socios, presupuesto, propuestas B2B y disposición a pagar.
- **Asesoría profesional:** revisión legal/fiscal y claims cuando corresponda.

Cadencia propuesta:

- Semanal: entregas, embudo, soporte, incidencias y bloqueadores del piloto.
- Quincenal: revisión con comunidades y decisiones de UX.
- Mensual: caja, coste por entrega, cohortes, seguridad y carga operativa.
- Al cierre de cada gate: decisión registrada con evidencia, incertidumbres,
  responsable y fecha de revisión.

## 7. Riesgos y respuestas

| Riesgo | Señal | Respuesta |
|---|---|---|
| No hay densidad de oferta/demanda | Pocos contactos o espera larga | Reducir zona/categorías, captar oferta ancla o cambiar segmento; no comprar alcance amplio. |
| Entregas fallidas o inseguras | No-shows, disputas o reportes | Pausar categoría/canal, revisar reglas y soporte; priorizar seguridad sobre volumen. |
| Moderación cara | Aumentan minutos por entrega | Simplificar flujo, acotar participantes y reevaluar viabilidad antes de automatizar todo. |
| Socios no convierten interés en participación | No nombran responsable ni fecha | No contabilizarlos como socios; mantener pruebas pequeñas o revisar canal. |
| Infraestructura no es recuperable | Restore fallido o archivos no accesibles | No abrir piloto; resolver restauración y volver a ensayar. |
| La métrica incentiva conductas incorrectas | Confirmaciones dudosas o presión a usuarios | Auditar incentivos, permitir disputa, no premiar volumen y corregir el indicador. |
| B2B necesita mucho servicio no pagado | Muchas horas y sin presupuesto | Limitar el piloto, cobrar por el siguiente alcance o detener esa línea. |
| Claims ambientales/compliance sin evidencia | Marketing excede datos disponibles | Retirar afirmación, mantener comunicación factual y pedir revisión profesional. |

## 8. Resultado esperado y horizonte

### Alrededor del día 90

El objetivo es haber completado descubrimiento y diseño, resuelto los
bloqueadores legales/operativos, validado staging y restauración, y lanzado un
piloto cerrado si se han superado los gates. Si la revisión profesional, los
proveedores o los socios se retrasan, el piloto no debe abrirse solo para
cumplir una fecha.

### Al cierre del piloto (normalmente 4–6 meses desde el inicio)

Al finalizar el ciclo se debe disponer de:

1. Una decisión de producto basada en investigación y uso real, con una
   prioridad de segmento/flujo o una decisión de no continuar.
2. Un informe del piloto con definiciones, muestra, entregas, repetición,
   cancelaciones, incidencias, esfuerzo y limitaciones.
3. Un staging recuperable con proveedores reales o una lista explícita de
   bloqueadores técnicos pendientes.
4. Un playbook de incorporación, moderación y soporte, probado por responsables
   distintos de quien desarrolla.
5. Un presupuesto actualizado con costes observados y estado de caja; sin
   ayudas hipotéticas como ingresos comprometidos.
6. Una revisión de compliance profesional o, si no se obtuvo, una declaración
   clara de que el piloto público sigue bloqueado.
7. Una lista priorizada de cambios de software vinculada a problemas
   observados, no a una expansión especulativa.

El éxito de la fase no es necesariamente crecer. Obtener evidencia suficiente
para corregir, cambiar de dirección o detener inversión también es un resultado
válido.

## 9. Relación con la estrategia existente

Este plan operacionaliza el roadmap y los primeros 90 días de
[`HALLA_PRODUCT_BUSINESS_STRATEGY.md`](./HALLA_PRODUCT_BUSINESS_STRATEGY.md).
Si los umbrales o decisiones difieren, prevalecen los datos del piloto y las
revisiones profesionales; cualquier cambio debe registrarse y actualizar la
estrategia. La ruta posterior desde piloto hasta lanzamiento público limitado
está en [`HALLA_MARKET_LAUNCH_ROADMAP.md`](./HALLA_MARKET_LAUNCH_ROADMAP.md).
