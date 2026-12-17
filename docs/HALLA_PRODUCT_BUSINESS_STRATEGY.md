# Estrategia de producto y negocio de HALLA

**Versión:** 1.0
**Fecha de revisión:** 16 de diciembre de 2026
**Horizonte:** hipótesis y decisiones para 2027–2029
**Estado:** estrategia de validación; no constituye un forecast, asesoramiento legal ni evidencia de product-market fit.

## 1. Resumen ejecutivo

HALLA no debería competir como otro clasificado generalista ni expandirse por
Galicia antes de probar que puede conseguir entregas locales repetibles. La
apuesta recomendada es convertirse en una herramienta de coordinación de
reutilización de proximidad: publicar un objeto disponible, encontrar una
persona interesada, acordar la entrega y confirmar que el objeto cambió de
manos.

El producto tiene una base técnica funcional y un flujo de trueque bilateral,
pero todavía no hay datos propios de adquisición, activación, entregas,
retención, disposición a pagar ni coste de moderación. Por tanto, la oportunidad
de mercado es plausible, no demostrada. La recomendación es concentrar el
siguiente ciclo en A Coruña y un segmento/barrios acotados, validar el ciclo de
entrega y el coste operativo, y abrir monetización B2B mediante pilotos pagados
solo cuando una organización demuestre valor recurrente.

**Decisiones estratégicas propuestas**

1. **North Star:** trueques completados con confirmación bilateral, contados
   una vez por acuerdo y desglosados por zona y semana. Contar los objetos
   transferidos como una métrica secundaria distinta; no confundir ambas
   unidades ni sustituirlas por publicaciones, registros o CO₂e estimado.
2. **Lanzamiento:** una zona densa de A Coruña y categorías de bajo riesgo;
   ampliar geografía solo tras cumplir criterios de repetición y servicio.
3. **Modelo:** intercambios P2P gratuitos. Probar servicios B2B de coordinación,
   páginas de organización y reportes operativos mediante pilotos; no cobrar
   por visibilidad ni vender métricas ambientales no verificadas.
4. **Impacto:** comunicar entregas y peso únicamente con trazabilidad y
   metodología explícita. No presentar CO₂e como ahorro medido hasta disponer
   de datos y factores defendibles.
5. **Financiación:** no incorporar subvenciones o préstamos al presupuesto
   base hasta tener entidad elegible, convocatoria vigente y concesión formal.
6. **Gobernanza:** separar hechos, hipótesis y decisiones, revisarlos
   trimestralmente y mantener un registro de cambios de producto, privacidad,
   claims y riesgos.

## 2. Estado interno y límites de la evidencia

### Hechos observables en el producto

- HALLA es un monolito modular con backend Express/TypeScript/Sequelize y
  frontend React/Vite; SQLite se usa en desarrollo/pruebas y PostgreSQL se
  prevé para producción.
- Existe una aplicación B2C con publicaciones, perfiles, archivos, búsqueda,
  guardados, trueques, notificaciones, empresas e impacto.
- Un trueque completado requiere confirmación bilateral. `completedSwapsCount`
  cuenta acuerdos una vez; `objectsCount` cuenta objetos transferidos y puede
  ser mayor porque un acuerdo bilateral puede mover dos objetos.
- La validación local más reciente pasó 242 pruebas backend, 15 pruebas E2E,
  typecheck y build frontend. No equivale a validación de despliegue, seguridad
  de producción ni demanda de mercado.
- Se añadió un driver de archivos local/S3-compatible. No se ha probado todavía
  con credenciales, bucket, proveedor S3 ni PostgreSQL reales.
- La búsqueda admite texto, tipo y radio; el mapa usa coordenadas aproximadas.
  La publicación B2B inicial exige empresa propia, categoría y fecha opcional.
  Donaciones y excedentes aún no tienen un flujo de entrega confirmada y no se
  contabilizan como entregas.
- Los trueques completados con confirmación bilateral son la única base
  defendible hoy para medir acuerdos realizados. El número de objetos
  transferidos debe mostrarse por separado.
- La fórmula ambiental y los pesos declarados no están validados mediante
  metodología de ciclo de vida ni auditoría externa. No existe evidencia
  propia de emisiones evitadas.

### Lo que no sabemos

No hay métricas verificadas de usuarios activos, cohortes de retención,
conversiones, densidad de oferta/demanda por barrio, coste de moderación,
fraude, no-presentaciones, ventas, intención de pago ni costes mensuales de
operación. Tampoco constan entrevistas estructuradas, pilotos con entidades,
acuerdos de distribución ni validación de precio. Hasta medirlos, no deben
presentarse como hechos en una web, pitch, convocatoria o plan financiero.

### Diagnóstico interno

**Fortalezas:** flujo de trueque con confirmación bilateral; arquitectura
modular suficientemente compacta; enfoque local compatible con alianzas;
controles de autenticación, validación de imágenes y reportes; experiencia
frontend utilizable para una prueba.

**Debilidades:** producto amplio para una etapa sin demanda probada; mapa y
filtros aún sin pruebas de usabilidad con participantes; B2B limitado a
publicación inicial, sin reclamación, entrega ni resolución de disputa;
moderación manual aún no costeada; almacenamiento S3 y PostgreSQL sin
integración real; mensajería externa no desplegada; impacto ambiental no
demostrado.

**Consecuencia:** congelar ampliaciones de dominio que no mejoren confianza,
entrega y repetición. Antes de escalar, validar búsqueda/mapa con participantes,
completar estados de entrega faltantes, proteger ubicación y probar
respaldo/restore, moderación y observabilidad.

### Estado de implantación de la estrategia (16 de diciembre de 2026)

| Eje | Integrado y verificado en código/documentación | Aún no implantado o probado |
|---|---|---|
| Producto y diseño | Sistema visual HALLA, búsqueda por tipo/texto/radio, mapa, geolocalización optativa, ubicación redondeada, publicación B2B inicial y mensajes de impacto prudentes | Entrevistas, pruebas moderadas de usabilidad, idiomas completos, seguimiento de entrega para todos los tipos y decisiones de accesibilidad verificadas |
| Sostenibilidad | API de impacto distingue acuerdos de trueque completados y objetos transferidos; retirados rankings públicos y claims ambientales; se explican exclusiones | Método de ciclo de vida, fuentes de peso, revisión independiente y medición para donaciones/excedentes |
| Privacidad y compliance | Minimización de ubicación pública, control de propiedad B2B y aviso de exposición de IP/área al proveedor de mapas | Revisión legal, registro de actividades, bases jurídicas, contratos con encargados, DPIA si procede y textos aprobados |
| Negocio y marketing | Posicionamiento, segmentos, hipótesis de precio, canales, escenarios y gates documentados; sin contar ayudas no concedidas | Disponibilidad legal de marca/dominio, entrevistas, acuerdos, ventas, costes reales, piloto y presupuesto de caja a 18 meses |
| Operación | Suite automatizada, migraciones SQLite, readiness y driver local/S3 compatible | PostgreSQL/S3 reales, backup/restore ensayado, monitorización, responsable de moderación e incidencias |

“Integrado” significa implementado en el repositorio, no desplegado ni aprobado
legalmente. Los hitos externos requieren al equipo fundador, socios, asesoría y
proveedores; no se pueden completar mediante más código ni pruebas simuladas.

## 3. Mercado, cliente y posicionamiento

### Lectura de mercado

El Censo Anual del INE sitúa España en 49.618.622 habitantes al 1 de enero de
2026. La encuesta TIC en hogares de 2025 indica que el 96,3% de la población
de 16 a 74 años utilizó Internet en los últimos tres meses y que el 59,6%
compró online en ese periodo. Son señales de acceso digital, no tasas de
adopción de reutilización ni clientes potenciales de HALLA.

El estudio 2025 de Wallapop/ISDI recoge una alta participación declarada en
compra/venta de segunda mano (80% de su muestra, según el estudio). Es una
encuesta impulsada por una empresa del sector, no una estadística oficial, y
no prueba que la gente quiera regalar, intercambiar o coordinar entregas
hiperlocales. MITECO también advierte que sus mediciones de reutilización
cubren categorías específicas y no se deben extrapolar sin cautela a toda
España.

No se publican pools TAM/SAM/SOM derivados de población y una tasa general de
compra/venta de segunda mano: combinar acceso a Internet con una encuesta
patrocinada no estima usuarios de regalo/intercambio ni demanda local. Los
datos demográficos sirven para dimensionar el territorio, no para proyectar
usuarios o ingresos de HALLA.

La evidencia relevante que falta no se consigue con más extrapolación
demográfica: se consigue observando intercambios completados, repetición y
coste de coordinación en una zona concreta.

### Segmentos iniciales

| Segmento | Necesidad que probar | Oferta HALLA | Señal de validación |
|---|---|---|---|
| Residentes que quieren liberar objetos útiles | Evitar desperdicio y coordinar una recogida confiable | Publicación simple, disponibilidad clara, conversación y confirmación | Publica y completa entrega sin asistencia intensiva |
| Personas que buscan objetos gratuitos o intercambios | Encontrar oferta próxima y vigente | Feed local, filtros por tipo/distancia y estado actualizado | Contacta, recoge y vuelve a usar el servicio |
| Asociaciones, universidades y comunidades residenciales | Activar reutilización dentro de una comunidad identificable | Piloto cerrado, panel básico y moderación acordada | Aporta oferta/demanda y renueva o paga un piloto |
| Comercios/empresas con excedentes | Canal trazable para reutilización y coordinación | Flujo B2B separado con responsables, lotes y evidencia de entrega | Pago repetido por ahorro operativo o trazabilidad útil |
| Ayuntamientos y entidades públicas | Reducir fricción de campañas y conocer resultados | Piloto con métricas de actividad y salvaguardas | Presupuesto asignado y continuidad, no solo interés verbal |

El primer foco recomendado son residentes y comunidades compactas que puedan
probar entregas de bienes domésticos de bajo riesgo (libros, utensilios,
pequeño mobiliario y material de hogar). Excluir o limitar productos sujetos a
requisitos especiales de seguridad, higiene, retirada o certificación hasta
definir reglas y moderación adecuadas. Evitar inicialmente transacciones de
alto valor, alimentos perecederos, medicamentos, productos sanitarios,
asientos infantiles y aparatos con alertas de seguridad.

### Competencia y sustitutos

HALLA compite por tiempo, confianza y densidad local, no solo contra apps:

- **Wallapop y Milanuncios:** gran liquidez y hábitos existentes; orientados
  principalmente a anuncios/venta y con alcance generalista.
- **Freecycle, Buy Nothing y grupos vecinales:** cultura de regalo y comunidad;
  la coordinación depende de grupos/plataformas y moderación distribuida.
- **Too Good To Go:** demuestra una categoría específica de rescate comercial,
  no resuelve objetos domésticos.
- **WhatsApp, Telegram, tablones y asociaciones:** sustitutos inmediatos con
  baja barrera de entrada y poca estructura de estado/entrega.
- **Puntos municipales y programas de reutilización:** alternativa física y
  posible socio; pueden tener mejores capacidades logísticas y legitimidad.

La diferenciación no es “más categorías” ni una calculadora de sostenibilidad.
Debe ser una comunidad local con oferta vigente, entrega confirmada, reglas
claras y una experiencia menos ruidosa que los grupos generalistas. La ventaja
solo existirá si se alcanza densidad suficiente y se repite el uso.

### Posicionamiento y mensaje

**Propuesta:** “HALLA ayuda a que objetos útiles encuentren a alguien cerca,
con una entrega acordada y confirmada”.

**Personalidad:** local, práctica, accesible, amable y transparente. Evitar
culpabilizar a usuarios, presentar el producto como solución sistémica a
residuos o usar lenguaje de “impacto garantizado”.

**Jerarquía de mensajes:** utilidad y facilidad → confianza y proximidad →
reutilización como resultado. En B2B, hablar de coordinación, participación y
trazabilidad de entregas; no de ahorro de CO₂ o cumplimiento ESG sin evidencia.

## 4. Producto, experiencia y hoja de ruta por etapas

### Ciclo principal

1. Descubrir una oferta cercana, vigente y segura.
2. Contactar y acordar una recogida sin exponer una dirección privada.
3. Cambiar disponibilidad a reservada y gestionar cancelaciones/no-show.
4. Confirmar la entrega por ambas partes o dejar un mecanismo de disputa.
5. Invitar a repetir y recoger feedback breve.

Cada etapa debería dejar un dato operacional mínimo, con propósito, acceso y
retención definidos, después de documentar su base jurídica e informar al
usuario. No incorporar analítica de terceros ni registrar contenido privado
hasta resolver esas condiciones.

### Roadmap con gates

Los siguientes umbrales son **criterios propuestos para decidir**, no resultados
observados. Ajustarlos después de entrevistas y un primer piloto.

| Etapa | Trabajo | Gate de salida |
|---|---|---|
| 0. Descubrimiento (3–4 semanas) | 20 entrevistas a residentes, 8 entrevistas a organizaciones/comercios, mapa de sustitutos y observación de 10 intercambios coordinados fuera de HALLA | Problema repetido por segmento; mínimo 3 organizaciones dispuestas a co-diseñar una prueba; ninguna dependencia de claims ambientales |
| 1. Preparación (4–6 semanas) | Validar filtros/mapa; cerrar contacto, cancelación, entrega y disputa para cada tipo; moderación, revisión legal y privacidad; probar PostgreSQL, S3, backups y restore | Checklist de seguridad/operación aprobado; prueba de restore; responsable de incidencias; piloto no depende de credenciales de desarrollador |
| 2. Piloto hiperlocal (8–12 semanas) | Una zona de A Coruña, 2–3 comunidades ancla, categorías de bajo riesgo, soporte y moderación explícitos | Como hipótesis inicial: ≥60 trueques completados (acuerdos; contar una vez cada uno), ≥80% de acuerdos que terminan en confirmación o cancelación explícita, ≥25% de usuarios que completan otro trueque en 60 días, y mediana de moderación <15 min por acuerdo |
| 3. Repetición y pago (8–12 semanas) | Mejorar retención, probar 2–3 paquetes B2B y 10 oportunidades calificadas; comparar carga manual frente a software | Al menos 2 pilotos pagados/renovados o evidencia clara de ahorro/coste evitado; margen de contribución positivo en el servicio ofrecido |
| 4. Expansión local | Abrir zonas vecinas, crear asociaciones repetibles y automatizar lo medido | Cada zona nueva alcanza densidad y calidad del piloto antes de la siguiente expansión |
| 5. Replicación regional | Evaluar otras ciudades gallegas mediante partner local y playbook | Operación, moderación, retención y unit economics repetibles en dos zonas distintas |

No invertir en funciones de escala nacional, gamificación sofisticada,
marketplace logístico o certificación ESG hasta superar los gates anteriores.

### Diseño, accesibilidad y confianza

- Diseñar para móvil y baja fricción, con estados vacíos, carga, error,
  confirmación y cancelación consistentes.
- Hacer visibles el estado del objeto, última actualización, reglas de
  recogida, denuncia y bloqueo. No prometer que una cuenta verificada garantiza
  la seguridad de una persona u objeto.
- No pedir ubicación precisa antes de necesitarla; mostrar referencia
  aproximada al público y permitir compartir detalles solo en el contacto
  privado acordado. Revisar geolocalización, logs y analítica para evitar
  reidentificación.
- Probar navegación por teclado, contraste, etiquetas, foco y lector de
  pantalla. Definir idiomas español/gallego con consistencia; no mezclar
  traducciones incompletas en estados críticos.
- Mantener contenido, moderación y mensajes neutrales; el diseño no debe
  presionar a confirmar una entrega que no ocurrió.

## 5. Modelo de negocio y estrategia de marketing

### Modelo recomendado

1. **P2P gratuito:** donación/intercambio básico sin comisión ni pago dentro de
   HALLA en la primera etapa. La liquidez y la confianza son el producto.
2. **B2B piloto:** pago por organizar campañas o comunidades cerradas,
   herramientas administrativas, soporte y reportes de actividad/entregas.
   Probar alcance y presupuesto antes de desarrollar un SaaS completo.
3. **Suscripción de organización:** solo si se confirma recurrencia. Una
   hipótesis inicial a testear puede ser €45/mes por organización; no fijar
   tarifa final sin pilotos y entrevista de precio.
4. **Patrocinio/municipal:** fondos para una campaña delimitada, con
   independencia editorial, transparencia sobre el patrocinador y resultados
   verificables.
5. **No prioritario ahora:** anuncios, venta de datos, comisión por cada
   recogida, “badge” de impacto pagado o servicios logísticos de terceros.
   Elevan conflicto de interés, carga legal o desvían el foco antes de validar.

### Canales iniciales

- Asociaciones vecinales, universidades, residencias, mercados comunitarios,
  bibliotecas, centros cívicos, repair cafés y entidades de reutilización.
- Comercios con comunidad local y empresas que puedan probar excedentes no
  regulados, siempre con un interlocutor responsable.
- Ferias de barrio, talleres de reparación y jornadas de intercambio, con QR
  a una comunidad/zona específica y no a una campaña genérica de descargas.
- Contenido útil: cómo fotografiar, describir, entregar de forma segura,
  reparar y reutilizar. Casos reales solo con consentimiento y sin inflar
  resultados.
- Referidos después de una entrega confirmada; no premiar publicaciones
  vacías ni volumen sin calidad.

### Embudo y métricas

Medir por zona, segmento, categoría y cohorte:

- **Adquisición:** fuente, coste directo por usuario activado y organizaciones
  incorporadas.
- **Activación:** publicación válida, primer contacto y primera entrega.
- **Liquidez:** tasa de respuesta, tiempo a primer contacto, publicaciones
  vigentes, oferta/demanda por categoría y distancia.
- **Entrega:** reservas, cancelaciones, no-show, confirmación bilateral,
  incidencias y disputas.
- **Retención:** segunda entrega en 30/60/90 días, por usuario y comunidad.
- **Confianza:** reportes por 100 entregas, tiempo de respuesta, bloqueos,
  apelaciones y fraude confirmado.
- **Operación:** minutos de moderación/soporte por entrega, coste variable por
  piloto, disponibilidad y fallos de almacenamiento.
- **B2B:** oportunidad → piloto → pago → renovación, presupuesto, tiempo de
  venta, horas de soporte y margen de contribución.
- **Impacto:** transferencias confirmadas primero; peso solo si se mide o
  registra con precisión y procedencia. No sumar anuncios o reservas como
  impacto realizado.

## 6. Finanzas y viabilidad

No hay contabilidad de negocio, costes reales, salario fundador, tasa de pago ni
pipeline validado. Los importes de abajo son escenarios algebraicos para
decidir qué datos pedir, no previsiones.

| Escenario ilustrativo anual | Suscripciones organización | Patrocinios/campañas | Pilotos B2B | Ingreso bruto supuesto |
|---|---:|---:|---:|---:|
| Lean | 20 × €45/mes = €10.800 | 2 × €5.000 = €10.000 | €3.200 | **€24.000** |
| Base | 100 × €45/mes = €54.000 | 4 × €10.000 = €40.000 | €25.400 | **€119.400** |
| Upside | 400 × €45/mes = €216.000 | 12 × €10.000 = €120.000 | 4 × €33.000 = €132.000 | **€468.000** |

Estos escenarios no tienen probabilidades asignadas y los volúmenes B2B son
supuestos exigentes, no leads existentes. No incluyen IVA, impagos,
descuentos, costes de adquisición, soporte, moderación, seguros, fiscalidad,
coste de capital ni calendario de cobro.

Como sensibilidad: con costes fijos anuales supuestos de €140.000, una
contribución del 85% y €45/mes por organización, el equilibrio requeriría
aproximadamente 305 cuentas equivalentes (€140.000 / (€45 × 12 × 0,85)).
Esto muestra que una suscripción barata por sí sola puede no sostener un
equipo; patrocinios, servicios de mayor valor o un modelo operativo más ligero
podrían ser necesarios. La cifra de costes fijos debe reemplazarse por un
presupuesto real antes de tomar decisiones.

### Presupuesto y control de caja

Preparar un presupuesto mensual de 18 meses con tres niveles (solo fundador,
piloto con apoyo parcial, equipo mínimo) y partidas separadas: personal,
hosting/DB/storage/monitorización, seguros/asesoría, moderación, comunicación,
desplazamientos, herramientas y contingencia. Priorizar contratos mensuales
cancelables y servicios con límites de gasto; medir coste por entrega y coste
por zona. No contratar por proyecciones de usuarios ni asumir servicios
gratuitos permanentes.

**Financiación a explorar, no a contabilizar como caja disponible:**

- **ENISA:** préstamo participativo, no subvención; la ficha consultada publica
  importes de €25.000 a €1.500.000 para startups/pyme y condiciones de
  viabilidad e innovación. Revisar fondos propios, deuda, calendario y coste
  financiero con asesoría antes de aplicar.
- **NEOTEC 2026:** convocatoria de CDTI orientada a pequeñas empresas
  innovadoras con tecnología propia; la ficha 2026 describe requisitos de
  antigüedad, capital social, presupuesto financiable y porcentajes máximos.
  No asumir que una app de reutilización cumple la exigencia de innovación
  tecnológica ni que la convocatoria sigue abierta.
- **IGAPE/Xunta, LIFE, programas municipales/universitarios:** seguir
  convocatorias vigentes y gastos elegibles. Son vías competitivas y variables,
  no financiación recurrente.
- **Pilotos pagados:** preferibles a subvenciones para probar disposición a
  pagar y valor operativo.

Mantener caja separada de premios o subvenciones solicitados; reconocerlos en
el plan solo cuando haya resolución y calendario formal.

## 7. Sostenibilidad, medición y comunicación

### Política de claims

Hasta cerrar metodología, distinguir “trueques completados” de “objetos
transferidos” e indicar periodo y definición. Cuando se disponga, comunicar
“peso declarado/medido por X método”. No decir “X kg de CO₂ evitados”,
“impacto neutral”, “salva el planeta” ni convertir anuncios en residuos
evitados. En la UI actual, mantener visible que la metodología ambiental está
en validación.

Una futura estimación debe documentar: unidad funcional, categorías, baseline
de compra/vertedero, tasa de sustitución (si la entrega evita una compra),
distancia y modo de transporte, reparación/preparación, vida útil adicional,
factores de emisión y año, fuentes de peso, incertidumbre, límites del sistema,
doble conteo y tratamiento de intercambios fallidos. Someter la metodología a
revisión externa y publicar versión/fecha antes de comunicar agregados.

La reutilización puede producir impactos adversos: viajes largos, objetos
inseguros, almacenamiento, embalaje, demanda inducida o concentración en
zonas acomodadas. Medir distancia y cancelaciones de manera compatible con la
privacidad; favorecer entregas agrupadas/locales y reparación cuando sea
pertinente. No atribuir beneficio neto sin comparar esos efectos.

La Directiva (UE) 2024/825 tiene fecha de aplicación de medidas nacionales desde
el 27 de septiembre de 2026. Comprobar transposición y aplicación española
vigente antes de publicar claims o funcionalidades de etiquetas. La
comunicación ecológica debe ser específica, demostrable y entendible.

## 8. Legal, privacidad, seguridad y compliance

Este bloque es una lista para asesoría profesional, no una conclusión legal de
aplicabilidad.

| Área | Trabajo necesario antes de piloto público |
|---|---|
| RGPD/LOPDGDD | Definir responsable/encargados, bases jurídicas, privacidad por diseño, derechos, retención, borrado, analítica, gestión de incidentes y contratos con proveedores. La ubicación puede revelar domicilio/hábitos; minimizar precisión y acceso. Evaluar DPIA según escala/riesgo real. |
| DSA | Determinar si HALLA es hosting/online platform o facilita contratos a distancia; implementar condiciones, contacto, notice-and-action, motivación de moderación y transparencia que correspondan. La exención de obligaciones adicionales para micro/pequeñas plataformas no elimina automáticamente obligaciones DSA generales ni otras leyes. Reevaluar al crecer o añadir comercio B2B. |
| DAC7 | Analizar si HALLA “facilita” actividades relevantes de venta de bienes, pagos/contraprestación, trueque y quién es vendedor reportable. La exclusión de ciertos vendedores con menos de 30 ventas y ≤€2.000 de contraprestación tiene condiciones; no es una exención general de la plataforma. La donación gratuita no debe confundirse con ventas, pero trueques y excedentes requieren asesoría fiscal específica. |
| LSSI/consumo | Revisar identificación del prestador, términos, atención de reclamaciones, información al consumidor y reglas de intermediación según el flujo real. |
| Seguridad de productos | Definir prohibiciones, recalls, artículos de alto riesgo, denuncia y retirada. No asumir que “gratuito” elimina responsabilidades de seguridad o consumo. |
| Residuos y logística | Distinguir objeto reutilizable de residuo; revisar obligaciones si HALLA almacena, transporta, trata o coordina materiales que ya se consideran residuos. |
| Accesibilidad | Verificar obligaciones españolas/europeas aplicables según servicio, tamaño y excepciones vigentes; aplicar WCAG como estándar de producto desde el diseño, sin depender de una exención. |
| Seguridad técnica | Revisar autenticación/autorización, rate limits, dependencias, secretos, TLS, backups probados, logging sin datos sensibles, controles de carga y restauración ante pérdida de bucket o DB. |
| B2B/ESG | Contratos, responsabilidad por inventario, consentimientos y evidencia de entrega; distinguir actividad de la plataforma de declaraciones ambientales del cliente. No emitir certificados RSC verificables hasta definir controles y auditoría. |

Antes de un piloto abierto, contratar revisión legal española de términos,
privacidad, DSA/DAC7 y normativa de productos/consumo. Registrar la decisión,
supuestos y fecha de revisión.

## 9. Riesgos principales y mitigaciones

| Riesgo | Indicador temprano | Mitigación y decisión |
|---|---|---|
| Efecto de mercado vacío | Pocas respuestas y largos tiempos a primer contacto | Limitar zona/categorías, conseguir oferta ancla y no comprar alcance amplio |
| No-shows y mala experiencia | Reservas sin entrega, quejas y usuarios inactivos | Confirmación/cancelación sencilla, recordatorios consentidos y reglas |
| Daño/fraude/objeto inseguro | Reportes por entrega o producto prohibido | Categorías limitadas, notice-and-action, escalado y política de retirada |
| Coste manual excesivo | Minutos de soporte/entrega en aumento | Medir coste; cambiar proceso o cerrar segmentos que no cubren coste |
| Exposición de ubicación | Direcciones en anuncios, logs o analítica | Difuminar ubicación pública, controlar permisos y borrar metadatos |
| Greenwashing | Marketing cita CO₂ sin evidencia | Bloquear claims, versionar metodología y revisión legal/técnica |
| Dependencia de proveedor gratis | Suspensión, cuotas, almacenamiento efímero | Alertas de cuota, exportabilidad, backups y presupuesto de salida |
| Monetización prematura | Poca repetición, baja conversión B2B | Mantener P2P gratuito; vender pilotos con problema/ROI demostrado |
| Complejidad B2B | Publicaciones sin reclamación, entrega confirmada, disputas ni valor pagado demostrado | Mantener el flujo como piloto interno; limitar categorías y no ofrecer informes ESG/certificados |

## 10. Gobierno y cadencia de decisiones

- Revisión quincenal durante piloto: seguridad, entregas, oferta/demanda y
  feedback.
- Revisión mensual: cohortes, coste operativo, incidencias, concentración por
  zona y runway.
- Revisión trimestral: continuar, pivotar o cerrar segmento; revisar competencia
  y regulación.
- Un documento de hipótesis con: pregunta, evidencia, confianza, decisión,
  responsable y fecha de revalidación. No convertir una métrica de vanity en
  objetivo solo porque sea fácil de medir.
- Publicar resultados agregados solo con denominadores, periodo, definición y
  límites. Obtener consentimiento para testimonios/fotos.

## 11. Primeros 90 días

El día 90 es un gate de preparación/inicio, no una promesa de haber validado
repetición ni product-market fit. La ejecución por fases y sus entregables están
detallados en [`HALLA_NEXT_PHASE_PLAN.md`](./HALLA_NEXT_PHASE_PLAN.md).

1. **Semanas 1–2 (descubrimiento):** entrevistar usuarios y organizaciones; fijar
   zona y categorías; comprobar si la necesidad prioritaria es regalo,
   intercambio o gestión de excedentes. Definir inventario de datos y revisión
   legal preliminar.
2. **Semanas 3–6 (diseño y operación):** probar el flujo con participantes;
   definir categorías, reserva, entrega, cancelación, reportes y moderación;
   confirmar comunidades colaboradoras; preparar revisión de privacidad y
   legal.
3. **Semanas 3–10 (preparación técnica en paralelo):** validar staging con
   PostgreSQL/TLS/S3 reales, monitorización, backups y restore; documentar
   responsables de incidentes y probar el playbook de moderación.
4. **Día 90 (gate):** iniciar el piloto cerrado solo si se han superado los
   gates de seguridad, privacidad, operación y socios. Si no, mantener pruebas
   de usabilidad no públicas y resolver bloqueadores.
5. **Después del gate:** ejecutar el piloto durante 8–12 semanas; revisar
   semanalmente los datos de entrega, repetición y carga operativa. Decidir
   continuar, iterar, cambiar el segmento o detenerlo, y actualizar escenarios
   financieros con costes e ingresos observados. El ciclo completo puede
   extenderse a 4–6 meses.

## 12. Fuentes consultadas

Fuentes consultadas el 16 de diciembre de 2026, salvo fecha indicada:

1. INE, *Censo Anual de Población. Primeros resultados 2026*:
   <https://www.ine.es/dyngs/Prensa/Censo22026.htm>
2. INE, *Encuesta sobre Equipamiento y Uso de TIC en los Hogares, 2025*:
   <https://ine.es/dyngs/Prensa/es/TICH2025.htm>
3. Xunta de Galicia, datos de competencias digitales y compras online en
   Galicia (2026):
   <https://www.xunta.gal/es/notas-de-prensa/-/nova/030265/>
4. Wallapop/ISDI, *La Red del Cambio 2025* (estudio patrocinado; muestra y
   metodología del informe, no estadística oficial):
   <https://lareddelcambio.wallapop.com/wp-content/uploads/2025/04/LRDC25-V.-23.04.25.pdf>
5. MITECO, *Documento resumen sobre la medición de la reutilización en
   España*:
   <https://libreria.miteco.gob.es/libro/documento-resumen-sobre-la-medicion-de-la-reutilizacion-en-espana_4742/>
6. Reglamento de Servicios Digitales, Reglamento (UE) 2022/2065:
   <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065>
7. DAC7, Directiva (UE) 2021/514:
   <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32021L0514>
8. Directiva sobre empoderamiento de consumidores para la transición verde,
   Directiva (UE) 2024/825:
   <https://eur-lex.europa.eu/eli/dir/2024/825/oj/eng>
9. ENISA, financiación para startups y pymes (importes/condiciones publicados;
   verificar elegibilidad y situación vigente):
   <https://www.enisa.es/servicios/financiacion/startups-y-pymes/>
10. Plataforma ONE, ficha de ayudas NEOTEC 2026:
    <https://www.one.gob.es/es/ayudas-y-convocatorias/ayudas-neotec-2026>

La investigación disponible no incluye estudios primarios de usuarios de
HALLA, acceso a ventas de competidores, entrevistas, acuerdos municipales ni
cotizaciones operativas. Las decisiones comerciales deben tratarse como
hipótesis hasta completar el piloto.
