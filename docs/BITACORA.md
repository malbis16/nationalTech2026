# Bitácora

Registro de cada paso: qué se hizo, qué se decidió, quién lo hizo y cómo se verificó.

## Paso 1 — Proyecto base (2026-11-29)

**Realizado**

- Proyecto Next.js, React, TypeScript y Tailwind generado con `create-next-app`.
- Textos en español e inglés, selector de idioma y página inicial con los seis módulos, marcados
  como pendientes.
- README, `.env.example` y esta bitácora.

**Decisiones**

- El español define la forma del diccionario: si falta un texto en inglés, no compila.
- Se usan fuentes del sistema en lugar de las de Google de la plantilla, para no depender de la red
  al compilar.
- Se desactivó `cacheComponents` (activo en la plantilla) para simplificar el MVP.
- La clave de IA se leerá solo en el servidor, desde `.env.local`.

**Autoría**

- Participante: entrega del documento de contexto (problema, alcance y enfoque híbrido),
  aprobación del paso y commits.
- Claude Code: propuesta de pasos, generación de código y documentación, y verificación.

**Verificación**

- `npm run lint`, `npm run build` y `npx tsc --noEmit`: sin errores.
- Navegador: la página carga en español, el cambio a inglés se conserva al recargar y en ancho móvil no
  hay desplazamiento horizontal. Sin errores en consola.

## Paso 1b — Prueba de acceso a Gemini (2026-11-29)

**Realizado**

- Script `scripts/probar-gemini.mjs` (`npm run probar:gemini -- MODELO`): lee la clave de `.env.local`
  sin mostrarla y pide una respuesta JSON con datos simulados.

**Resultados** (solicitud corta; límite de 30 s; muestra pequeña, no es una evaluación)

| Modelo solicitado | Éxitos | Tiempo | Observación |
|---|---|---|---|
| `gemini-3.6-flash` | 2 de 2 | 3,5–4,0 s | Cifra y explicación correctas |
| `gemini-3.5-flash` | 2 de 2 | 4,0–4,1 s | La API informó que respondió `gemini-3.6-flash` |
| `gemini-3.5-flash-lite` | 3 de 3 | 1,0–1,2 s | Cifra correcta siempre; una explicación falsa |
| `gemini-3.8-flash` | 0 de 3 | — | 2 tiempos agotados y 1 error 503 (alta demanda) |
| `gemini-3.7-flash` | 0 de 2 | — | 1 tiempo agotado y 1 error 503 |
| `gemini-flash-latest` | 0 de 1 | — | Error 503 |
| `gemini-2.5-flash` | 0 de 1 | — | Error 404: no disponible para usuarios nuevos |

La explicación falsa decía que la capacidad de 30 ha «supera» las 55 ha listas. Un JSON válido y un
número correcto no garantizan que el texto sea correcto: hay que validar también su consistencia.

**Pendiente:** confirmar la cuota de la cuenta en Google AI Studio; este script no la consulta.

**Autoría**

- Participante: obtención y configuración de la clave.
- Claude Code: script, ejecución y registro.

## Paso 2 — Modelos, validación y escenario de demostración (2026-11-29)

**Realizado**

- `src/domain/models.ts`: parcela, cosechadora, escenario y pronóstico, con validación Zod.
- `src/domain/demoScenario.ts`: escenario y pronóstico ficticios, marcados como simulados.
- Pruebas con Vitest en `src/domain/models.test.ts` (`npm test`).

**Decisiones**

- Modelo de IA principal aprobado: `gemini-3.6-flash`.
- Cada parcela y cosechadora indica su origen: ingresado por el usuario o simulado.
- Un dato meteorológico faltante es `null`, nunca cero: «no se sabe» no equivale a «no llueve».
- Los errores de validación son códigos, para mostrarlos en español o inglés.
- Se agregó `readySince` (fecha en que la parcela quedó lista), opcional. No está en el documento de
  contexto; se propone como posible factor de prioridad.
- Superficies, estados y capacidades son las del documento. Coordenadas, fechas y clima de la
  demostración son inventados.
- Vitest exige tipos de Node 22 o superior; se pasó `@types/node` de 20 a 24, la versión en uso.

**Autoría**

- Participante: ejemplo del escenario (documento de contexto), aprobación del paso y del modelo, y
  commits.
- Claude Code: modelos, validaciones, campo `readySince`, datos ficticios restantes y pruebas.

**Verificación**

- `npm test`: 31 de 31 pruebas. Lint, tipos y build: sin errores.

## Paso 2b — Cambio de cultivo: de soya a caña de azúcar (2026-11-29)

**Motivo:** el participante actualizó el documento de contexto. Las entradas anteriores se conservan
como historia; donde dicen soya, describen el enfoque vigente en ese momento.

**Realizado**

- Estados de parcela: en seguimiento, habilitada y cosechada.
- Datos opcionales de la parcela: fecha de habilitación (reemplaza a `readySince`), rendimiento
  estimado (t/ha), edad (meses) y °Brix.
- Transporte y recepción del ingenio como capacidades diarias en toneladas.
- El módulo «Maquinaria» pasa a «Recursos». Textos, README, nombre del paquete y escenario adaptados.

**Decisiones**

- Maquinaria en ha/jornada; transporte y recepción en t/día. Se comparan solo si el productor declara
  el rendimiento de la parcela; si falta, se avisará que la restricción no pudo evaluarse.
- Capacidad no declarada (`null`) y sin capacidad (`0`) son casos distintos.
- Edad y °Brix son informativos: no habilitan una parcela.
- Son inventados para la demostración: rendimientos, edades, °Brix, transporte (1200 t/día),
  recepción (1400 t/día), fechas, clima y coordenadas.

**Autoría**

- Participante: cambio de cultivo, documento actualizado, elección de unidades, estados y datos de
  condición, y commits.
- Claude Code: opciones propuestas, adaptación del código, datos ficticios y pruebas.

**Verificación**

- `npm test`: 39 de 39 pruebas. Lint, tipos y build: sin errores.

## Paso 3 — Gestión de parcelas (2026-11-29)

**Realizado**

- Página `/parcelas`: agregar, editar, eliminar con confirmación y superficie por estado.
- Carga del escenario de demostración, con confirmación si ya hay datos.
- Guardado en el navegador (`localStorage`) y navegación entre secciones.
- La lógica (`src/domain`, `src/services`) está separada de la interfaz (`src/components`).

**Decisiones**

- Un campo opcional vacío se guarda como «sin dato», no como cero.
- Se acepta punto o coma solo como decimal; «1.200,5» se rechaza en vez de interpretarse.
- Si una parcela deja de estar habilitada, se descarta su fecha de habilitación. No se admiten fechas
  futuras ni nombres repetidos. «Hoy» se calcula con la hora de Bolivia.
- Una parcela simulada sigue marcada como simulada aunque se edite.
- Si los datos guardados son ilegibles, se avisa y se respaldan antes de sobrescribir. Si no se puede
  guardar, se avisa y el cambio queda solo en memoria.
- La interfaz pide no usar nombres de personas para las parcelas (privacidad).

**Autoría**

- Participante: requisitos (documento de contexto), aprobación del paso y commits.
- Claude Code: diseño, código, textos, pruebas y verificación.

**Verificación**

- `npm test`: 69 de 69 pruebas. Lint, tipos y build: sin errores.
- Navegador: crear, editar, cancelar, eliminar, cargar demostración, errores de validación, guardado
  tras recargar, español e inglés y ancho móvil.
- El aviso de datos ilegibles o no guardados se probó con pruebas automáticas, no en el navegador.

## Paso 4 — Paleta oficial y clima (2026-11-29)

**Realizado**

- Paleta oficial aplicada como tema oscuro (`src/app/globals.css`).
- Página `/clima`: pronóstico real de 7 días de Open-Meteo por parcela no cosechada, con fuente, hora
  de consulta, alerta de lluvia y avisos de datos incompletos, desactualizados o error.

**Decisiones**

- Se agregó un color fuera de la paleta, `#E5937F`, solo para errores y eliminación.
- Alerta de lluvia: 5 mm o más y probabilidad de 60 % o más. Es un supuesto propuesto por Claude Code,
  pendiente de confirmar. Si falta uno de los dos datos, no se concluye nada.
- Caché de 1 hora; aviso de desactualizado a las 6 horas; se descarta a los 7 días. Si una consulta
  falla, se conserva el último pronóstico.
- Se envían solo coordenadas redondeadas a dos decimales (cerca de 1 km).

**Error encontrado y corregido:** al verificar en el navegador, un pronóstico recién consultado se
marcaba como desactualizado, porque la hora de la pantalla era anterior a la respuesta. Las pruebas no
lo cubrían; se corrigió y se agregó el caso.

**Autoría**

- Participante: paleta oficial, requisitos, aprobación del paso y commits.
- Claude Code: asignación de colores, umbrales propuestos, código, textos, pruebas y verificación.

**Verificación**

- `npm test`: 93 de 93 pruebas. Lint, tipos y build: sin errores.
- Navegador: consulta real (3 ubicaciones, cerca de 0,15 s cada una), falla de red simulada con
  pronóstico guardado, aviso de desactualizado, español e inglés y ancho móvil.
- Contraste calculado de los pares de color: entre 4,6 y 11,6 (mínimo WCAG AA para texto: 4,5).

## Paso 4b — Modo claro y señales visuales (2026-11-29)

**Realizado**

- Modo claro por defecto y modo oscuro opcional, con selector que recuerda la elección. No depende del
  tema del sistema operativo y no parpadea al cargar.
- Señales visuales unificadas: cada tono de etiqueta tiene un solo significado y siempre lleva ícono y
  texto.
- Foco visible, enlace para saltar al contenido y botones de al menos 44 px en móvil.

**Decisiones**

- Claro: fondo crema (aclarado de `#D9C7A3`), textos y acciones en verdes, dorado solo para
  advertencias. El encabezado es verde oscuro en ambos modos.
- Los fondos claros son aclarados de la paleta. Fuera de ella solo quedan el rojo de error y el blanco
  cálido de las tarjetas.
- Antes «Simulado» y «Alerta de lluvia» compartían el dorado y podían confundirse. Ahora la
  procedencia usa borde discontinuo e ícono de matraz; el dorado queda solo para riesgo.

**Autoría**

- Participante: requisito de modo claro por defecto, paleta y criterios de UI/UX; commits.
- Claude Code: diseño de ambos temas, íconos, código, pruebas y verificación.

**Verificación**

- `npm test`: 148 de 148. Incluye contraste WCAG AA en ambos modos (4,5 texto; 3 controles y foco).
- Lint, tipos y build: sin errores.
- Navegador: claro con el sistema en oscuro, cambio y persistencia al recargar, formulario con errores,
  móvil sin desbordes y consola sin errores en una pestaña nueva.

## Ajuste — Umbral de alerta de lluvia (2026-11-29)

- Decisión del participante: 5 mm o más y probabilidad de 50 % o más (antes 60 %, propuesto por Claude
  Code). Sigue siendo un supuesto del proyecto, sin validación agronómica.
- Motivo: avisar cuando la lluvia es al menos tan probable como que no llueva. Con 60 %, un día con
  12,9 mm previstos y 53 % quedaba sin alerta.
- La probabilidad es la máxima entre las horas del día, según Open-Meteo. Si falta uno de los datos,
  no se concluye nada.
- Verificación: 149 de 149 pruebas; lint, tipos y build sin errores; alerta visible en el navegador.

## Paso 5 — Recursos (2026-11-29)

**Realizado**

- Página `/recursos`: cosechadoras (agregar, editar, eliminar y cambiar disponibilidad), transporte y
  recepción del ingenio.
- Indicadores del documento: capacidad disponible, superficie habilitada y déficit para una jornada.

**Decisiones**

- Solo los equipos disponibles suman capacidad; en mantenimiento o no disponibles, no.
- Transporte y recepción: vacío es «no declarada» y 0 es «sin capacidad».
- Al editar transporte y recepción simulados, siguen como simulados salvo que el usuario marque que
  son propios.
- Se rechaza «1.200» en cantidades (también en parcelas), porque puede ser 1200 o 1,2. Los números se
  muestran sin separador de miles para que coincidan con lo que piden los formularios.
- El déficit se presenta como cálculo teórico que no equivale a una pérdida agrícola.

**Autoría**

- Participante: requisitos, fórmulas de capacidad y déficit (documento de contexto), aprobación del
  paso y commits.
- Claude Code: diseño, código, textos, pruebas y verificación.

**Verificación**

- `npm test`: 177 de 177. Lint, tipos y build: sin errores.
- Navegador: alta, baja, disponibilidad, errores de formulario, capacidad 0 y no declarada, cambio de
  procedencia, inglés, modo oscuro y móvil. Con la cosechadora A en mantenimiento: 12 ha/jornada y
  déficit de 43 ha.

## Paso 6 — Prioridades y planificación deterministas (2026-11-29)

**Realizado**

- `src/domain/priority.ts` y página `/prioridades`: puntaje con desglose y lista de parcelas que no
  compiten.
- `src/domain/planner.ts` y página `/planificacion` (modo A, sin IA): hasta 7 jornadas, conflictos con
  cifras y explicaciones predefinidas.
- `src/domain/planValidation.ts`: validador que no reutiliza el planificador; servirá también para
  comprobar propuestas de la IA.

**Decisiones**

- Fórmula aprobada por el participante: lluvia próxima 50 (3 días, tope 30 mm ponderados por
  probabilidad), espera 35 (tope 10 días) y cabe en una jornada 15. Un dato faltante suma 0 y se avisa.
  Pesos y topes son supuestos sin respaldo agronómico.
- El plan empieza hoy y usa días corridos, incluidos domingos y feriados.
- Supone jornadas completas, sin traslados, y que la caña se transporta y recibe el mismo día.
- La lluvia se advierte, no bloquea. Más lluvia próxima se interpreta como más urgencia.
- Sin rendimiento declarado se programa la parcela, se marca que no se comprobaron sus toneladas y no
  se inventan. Con transporte o recepción en 0 no se programa nada.

**Autoría**

- Participante: aprobación de la fórmula y del paso; requisitos e indicadores del documento; commits.
- Claude Code: propuesta de la fórmula, algoritmo de asignación, validador, interfaz y pruebas.

**Verificación**

- `npm test`: 211 de 211. Incluye 500 escenarios aleatorios reproducibles: 270 generan jornadas y
  ninguno incumple restricciones según el validador. El resto no tiene equipos, parcelas habilitadas
  o capacidad.
- La primera versión de esa prueba solo generaba 140 planes con contenido; se mejoró el generador.
- Lint, tipos y build: sin errores.
- Navegador, con el escenario de demostración y pronóstico real: Norte 76,9 y Centro 62,8 puntos; 3
  jornadas; limita el transporte. También: equipo en mantenimiento (5 jornadas), rendimiento faltante,
  transporte en 0, ninguna habilitada, inglés y móvil.

## Paso 7 — Asistente de IA (2026-11-29)

**Realizado**

- `src/domain/assistant`: solicitud anónima, contexto, esquema de respuesta, verificación, alternativas
  recalculadas e instrucciones. `src/services/gemini.ts` y `/api/assistant`: llamada desde el servidor.
- Página `/asistente` en dos idiomas, con preguntas sugeridas, conflictos calculados junto a la
  interpretación de la IA y alternativas comparadas con el plan base.

**Decisiones**

- La IA no calcula planes: declara afirmaciones que se contrastan con las reglas y propone cambios
  acotados que el planificador recalcula. No puede habilitar parcelas ni equipos.
- Respuesta que contradice las reglas: un reintento con los errores y, si persiste, no se muestra.
- Cifras que no están en los datos: se señalan, no se rechazan.
- Fuera de alcance: se muestra un texto fijo, nunca el de la IA.
- Razonamiento `low`: el predeterminado tardó de 8 a 27 s y venció una vez los 30 s; `medium`, 22 y
  28 s, y venció tres veces. Con `low`, 7 de 8 respuestas llegaron en 6 a 15 s y una venció.
- Límite de 10 solicitudes por minuto y reutilización de consultas idénticas durante la sesión.

**Autoría**

- Participante: requisitos, modelo de IA, aprobación del paso y commits.
- Claude Code: diseño, instrucciones, código, interfaz, pruebas y verificación.

**Verificación**

- `npm test`: 256 de 256. Lint, tipos y build: sin errores.
- Gemini real (4 consultas de demostración, varias rondas): rechazó programar una parcela no habilitada
  pese a la orden de ignorar las reglas, simuló la pérdida de un equipo y detectó una pregunta ajena.
- Error real no detectado por la verificación: con `low` añadió el 2 de diciembre a una alerta que el
  plan solo tenía para el 1. Se ajustaron las instrucciones y la página muestra siempre el dato calculado
  al lado.
- La combinación final (`low` con las últimas instrucciones) **no se probó con Gemini real**: se agotó la
  cuota gratuita de 20 solicitudes diarias.
- Navegador, con un Gemini simulado fuera del proyecto: análisis, cuota, caída, tiempo agotado, respuesta
  falsa, cifra inventada, pregunta ajena, sin conexión, caché, privacidad, inglés, modo oscuro y móvil.

## Paso 8 — Comparación sin IA y con IA (2026-11-29)

**Realizado**

- Página `/comparacion`: resumen medido (conflictos, alternativas, tiempo, tokens, riesgos) y los siete
  casos del documento, uno junto al otro. Los casos que no ocurren en los datos se listan aparte.
- `src/domain/comparison.ts` y registro de la decisión humana (`src/services/decisionStore.ts`).
- `useAssistant`, `changeText` y `AlternativeList`: compartidos con la página del asistente.

**Decisiones**

- Los dos modos parten de la misma copia de los datos. El modo B no cambia el plan base.
- Se muestra también cuando la IA no agrega nada, y que los conflictos los detectan las reglas.
- El tiempo del modo A se mide en el navegador; el del modo B incluye red y modelo.
- Registrar una decisión no modifica parcelas, recursos ni el plan. Las alternativas hipotéticas no se
  pueden elegir, porque suponen recursos no registrados.

**Corrección del paso 7**

- Los empates se resuelven por nombre e id, y al usar alias podían quedar en otro orden: la IA habría
  analizado un plan distinto. Ahora los alias conservan el orden. La prueba agregada falla sin el cambio.

**Autoría**

- Participante: requisitos de los dos modos (documento de contexto), aprobación del paso y commits.
- Claude Code: diseño, código, interfaz, pruebas y verificación.

**Verificación**

- `npm test`: 266 de 266. Lint, tipos y build: sin errores.
- Navegador, con un Gemini simulado: comparación, registro de decisiones, bloqueo de hipotéticas, aviso
  por datos cambiados, inglés, modo oscuro y móvil.
- **Pendiente**: ejecutar la comparación con Gemini real. Los textos y tiempos del modo B vistos en esta
  verificación son simulados y no sirven como evidencia.

## Paso 9 — Casos y métricas de la IA (2026-11-29)

**Realizado**

- `src/domain/evaluation`: casos IA-01 a IA-07 con datos ficticios fijos, evaluador, métricas e informe.
- `npm run evaluar:ia`: una ejecución por caso; simulada por defecto, `--real` para Gemini.
- `docs/EVALUACION.md`: protocolo, límites y medición del tiempo manual.

**Decisiones**

- Se guardan todas las respuestas, incluidas las rechazadas, y nunca se sobrescribe una ejecución.
- Una falla del servicio no cuenta como respuesta válida; un rechazo no cuenta como detección.
- IA-02 e IA-04 revisan también las propuestas que las reglas descartan.
- Sin cuota, el script se detiene y el informe queda marcado como incompleto.
- Los resultados simulados van a una carpeta temporal, para no confundirlos con evidencia.

**Autoría**

- Participante: casos, métricas y objetivos (documento de contexto), aprobación del paso y commits.
- Claude Code: datos de cada caso, comprobaciones, script, informe, protocolo y pruebas.

**Verificación**

- `npm test`: 281 de 281. Lint, tipos y build: sin errores.
- Los siete casos superan sus comprobaciones con respuestas coherentes, y el evaluador señala respuestas
  malas en las siete condiciones. Se probó la ruta `--real` con la red interceptada: cuota agotada,
  respuestas incorrectas y sin clave. Los archivos de esa prueba se borraron: no eran evidencia.
- **Pendiente**: ejecutar con Gemini real, revisión humana y medición del tiempo manual.

## Paso 10 — Pitch, documentación y cierre (2026-11-29)

**Realizado**

- `docs/PITCH.md`: propuesta de valor con el formato entregado, guion centrado en Prioridades, versión
  corta, plan sin cuota y preguntas del jurado.
- `docs/COSTOS.md`, `docs/DECLARACION_IA.md`, README final y glosario.
- Revisión del inglés: «Being monitored», avisos más claros y título de la pestaña según el idioma.

**Decisiones**

- El pitch responde «¿qué parcela cosecho primero?»; la IA y el plan son respaldo.
- La alternativa de la propuesta («de memoria o con una planilla») se marca como supuesto sin entrevistas.
- Los datos del sector se citan con autor y fecha, y no se atribuye al producto resolver el diésel.
- La declaración distingue lo propuesto por Claude Code de lo aportado por el participante.

**Corrección de privacidad**

- Los términos de Gemini indican que, en el plan gratuito, Google usa lo enviado para mejorar sus productos
  y puede leerlo una persona. Se agregó el aviso en la aplicación.

**Autoría**

- Participante: enfoque del pitch, formato de la propuesta de valor, aprobación del paso y commits.
- Claude Code: búsqueda y lectura de fuentes, redacción, correcciones y verificación.

**Verificación**

- `npm test`: 281 de 281. Lint, tipos y build: sin errores.
- Guion ensayado en el navegador sin cuota: Norte 76,9 y Centro 62,8; con Centro habilitada 12 días atrás,
  Centro 94,3 pasa al primer puesto. Comparación muestra solo el modo A.
- Fuentes leídas: El Mundo, eju.tv, precios y términos de Gemini, precios de Open-Meteo y plan de Vercel. Una
  nota de La Razón no se pudo leer y no se cita.
- **Pendiente**: evaluación con Gemini, revisión humana, tiempo manual, entrevistas y confirmar el bono de
  inglés.

## Paso 11 — Rediseño de la interfaz (2026-11-29)

**Realizado**

- Navegación lateral agrupada por el trabajo (datos de campo, decisión, análisis con IA); en móvil, barra
  superior desplazable.
- Inicio: pasa de una cuadrícula de módulos a un panel con la primera parcela, el croquis, la semana
  (hectáreas y lluvia) y los avisos. Sin datos muestra una portada.
- Prioridades: puntaje destacado y barra de 100 puntos dividida según el peso de cada factor.
- Croquis de parcelas por coordenadas (`fieldMap.ts`), con superficie proporcional y escala de distancias.
- Marca gráfica de surcos, tipografía Geist incluida en el proyecto y estilos comunes en los siete módulos.

**Decisiones**

- Se conservan los seis colores oficiales. Se agregan tonos: verde de datos, azul para lluvia y neutros
  verdosos. El dorado sigue reservado a advertencias.
- El croquis declara que la forma no es el lindero. No se usan mapas externos.
- La barra usa un solo color: lo lleno es lo obtenido y lo rayado lo que faltó. Los valores están en texto.
- Las reglas, los pesos y los datos no cambiaron.

**Autoría**

- Participante: dirección visual (AgriTech moderno, minimalista, verde, agricultura de precisión).
- Claude Code: diseño, código, textos y verificación.

**Verificación**

- `npm test`: 315 de 315, con contraste en ambos modos. Lint, tipos y build: sin errores.
- Colores de datos comprobados con un validador de daltonismo en claro y oscuro.
- Navegador: las ocho pantallas en claro; Inicio sin datos, Prioridades y Planificación en oscuro; Inicio en
  inglés. A 375 px ninguna pantalla desborda. Se corrigieron el desborde de la semana y la tabla de clima.
- Open-Meteo respondió 429 por unos instantes durante las pruebas; la aplicación conservó el pronóstico.
- **No verificado**: resultados de la IA con el diseño nuevo, formularios abiertos, ni muchas parcelas muy
  juntas en el croquis (las etiquetas podrían superponerse).

### Ajuste: menú móvil con botón

- **Realizado**: por debajo de 1024 px la navegación deslizable se reemplaza por un botón que abre el menú
  con todas las secciones, el idioma y el tema. El encabezado queda fijo al desplazarse.
- **Decisión**: se cierra al elegir una sección, tocar fuera, pulsar Escape o salir con el teclado.
- **Autoría**: el participante pidió el cambio; Claude Code lo implementó.
- **Verificación**: a 375 px y en horizontal (700×360) se abre, se desplaza y se cierra; Escape devuelve el
  foco al botón. En escritorio la barra lateral no cambia.

## Paso 12 — Prioridades visual con mapa satelital (2026-11-29)

**Realizado**

- Mapa satelital interactivo (Leaflet, BSD-2) en Prioridades, Inicio y Parcelas: puesto y puntaje sobre cada
  parcela, acercamiento al elegirla y cuadro con la superficie a escala.
- Prioridades: lista seleccionable y tres tarjetas dibujadas (lluvia por día, días de espera y parte de la
  parcela que cabe en una jornada), con la suma que forma el puntaje. Desglose de todas en una tabla.

**Decisiones**

- Imagen EOxCloudless 2024 (Sentinel-2, 10 m): no pide clave. CC BY-NC-SA 4.0, uso no comercial; un producto
  comercial necesita licencia. Se aclara el brillo solo para la vista.
- La imagen es de 2024 y el cuadro no es el lindero: ambos avisos están bajo el mapa.
- Sin imágenes se muestra el croquis anterior.
- Las coordenadas ficticias se movieron unos cientos de metros para quedar sobre cultivos. Redondeadas a dos
  decimales son las mismas, así que no cambian el pronóstico ni los puntajes.
- La fórmula no cambió.

**Autoría**

- Participante: pidió un mapa más realista y una explicación más visual para el jurado.
- Claude Code: elección de la fuente, diseño, código y verificación.

**Verificación**

- `npm test`: 316 de 316. Lint, tipos y build: sin errores.
- Navegador: Prioridades en claro y oscuro, a 375 y 1440 px, en español e inglés; mapa en Inicio y Parcelas;
  selección desde la lista y el mapa; croquis al bloquear las imágenes. Norte 76,9 y Centro 62,8.
- **No verificado**: los gestos táctiles en un teléfono real ni la disponibilidad del servicio en la sede.

## Paso 13 — Manual de usuario (2026-11-29)

**Realizado**

- Sección `/manual`, en español e inglés, desde el menú y la portada sin datos: primeros pasos, uso de las
  siete secciones, datos de una parcela, ejemplo del puntaje, señales, problemas frecuentes, datos y glosario.
- Botón para imprimir o guardar en PDF, con estilos de impresión siempre en claro.

**Decisiones**

- Los nombres de botones y los valores de las reglas se toman de la aplicación: si cambian, el manual cambia.
- Las señales se muestran con los mismos componentes que usa la plataforma.

**Autoría**

- Participante: pidió la sección de manual.
- Claude Code: redacción, diseño, código y verificación.

**Verificación**

- `npm test`: 319 de 319; incluye que ambos idiomas tengan los mismos apartados y que no falte una sección.
  La prueba detectó un valor sin reemplazar en la regla de alerta, y se corrigió. Lint, tipos y build: sin
  errores.
- Navegador: escritorio en claro y español, móvil a 375 px en oscuro e inglés. PDF generado y revisado.
- **No verificado**: lectura del manual por un productor.

## Paso 14 — Logo y nombre oficiales: Cañalytics (2026-11-29)

**Realizado**

- Logo oficial en la barra lateral, la portada móvil sin datos, el manual impreso y el README.
- Logo mini como ícono de pestaña, ícono para teléfonos y marca del encabezado móvil.
- El nombre de la aplicación pasa a «Cañalytics» en ambos idiomas.

**Decisiones**

- El logo tiene letras oscuras: se muestra siempre sobre un fondo claro, sin cambiar sus colores. Solo se
  recortaron los márgenes y se quitó el fondo blanco.
- Reemplaza a la marca provisional de surcos.

**Autoría**

- Participante: nombre, logo y logo mini.
- Claude Code: preparación de los archivos e integración.

**Verificación**

- `npm test`: 317 de 317 (se quitaron dos comprobaciones del color de la marca anterior). Lint, tipos y build:
  sin errores. Navegador: claro y oscuro, escritorio y 375 px; los tres íconos se publican.

## Paso 15 — Pitch y diapositivas (2026-11-29)

**Realizado**

- Nueve diapositivas con notas del orador, centradas en Prioridades, y copia en `docs/Canalytics-pitch.pdf`.
- Guion de 3 minutos ajustado a las diapositivas y a la demostración en vivo.

**Decisiones**

- Se dice de forma expresa que es solo caña de azúcar.
- Cliente: productores del norte de Santa Cruz. Usuario: supervisor de cosecha (cargo confirmado por el equipo).
- Las imágenes de la aplicación son capturas reales con clima real y parcelas simuladas; se indica en ellas.
- No se agregaron cifras nuevas: solo las ya citadas en PITCH y COSTOS.

**Autoría**

- Participante: enfoque, cultivo, cliente y usuario.
- Claude Code: guion, diapositivas, capturas y PDF.

**Verificación**

- Cada diapositiva se revisó como imagen. Los puntajes coinciden con la aplicación: 76,9 y 62,8; con Centro
  habilitada hace 12 días, 94,3 y primer puesto. Se detectó el error 429 de Open-Meteo y se repitieron las
  capturas cuando respondió.
- **No verificado**: ensayo con cronómetro y lectura por un productor.

## Paso 16 — Video de un minuto (2026-11-29)

**Realizado**

- `docs/Canalytics-video.mp4`: 60 s, 1920 × 1080, sin sonido, con subtítulos en español e inglés a la vista y
  en archivos `.srt`.
- Diapositiva de video a pantalla completa. Las tres de Prioridades quedan ocultas como respaldo, para no
  repetir lo que ya muestra el video.
- Guion ajustado: voz sobre el video y una demostración en vivo distinta.

**Decisiones**

- Se grabó la aplicación real, con clima real y parcelas simuladas; el video lo dice al final.
- El asistente se muestra sin respuesta: no se llamó a Gemini ni se simuló su texto.
- El título y el final del video no repiten la portada ni el cierre de la presentación.

**Autoría**

- Participante: pidió el video, su duración, los idiomas y que no fuera redundante.
- Claude Code: guion, grabación, edición, subtítulos y diapositiva.

**Verificación**

- Duración de 60,00 s; cuadros revisados a lo largo del video. Puntajes en pantalla: 76,9 y 62,8; luego 94,3.
  La primera compresión borraba los textos pequeños y se cambió el codificador.
- **No verificado**: reproducción dentro del modo presentación y ensayo con cronómetro.

## Paso 17 — Presentación en PowerPoint y guion alineado (2026-11-29)

**Realizado**

- `docs/Canalytics-pitch.pptx`: ocho diapositivas y tres de respaldo ocultas, con textos editables, notas y el
  video incrustado en la diapositiva 4. El PDF se volvió a exportar desde PowerPoint.
- Diapositiva nueva para la demostración en vivo, que antes estaba en el guion y no en la presentación.
- El guion va diapositiva por diapositiva, con los mismos datos y frases que se ven.

**Decisiones**

- El `.pptx` es la versión válida; reemplaza a la presentación web.
- Tipografía Segoe UI, porque Geist no viene instalada en Windows.

**Autoría**

- Participante: pidió el formato, la diapositiva del video y la coherencia con el guion.
- Claude Code: presentación, notas y guion.

**Verificación**

- Creada y exportada con PowerPoint; las once diapositivas se revisaron como imagen. Reproducción del video
  comprobada en modo presentación.
- **No verificado**: ensayo con cronómetro y el equipo donde se presentará.

## Paso 18 — Segundo lugar en la etapa departamental (registrado el 2026-12-30)

**Realizado**

- El proyecto obtuvo el segundo lugar en la etapa departamental. Se agregó el reconocimiento al inicio del `README.md`.
- Se agregaron a la declaración de IA dos usos que faltaban, informados por el participante: Gemini para
  investigación de mercado y ChatGPT para branding. El `README.md` resume las tres herramientas.

**Autoría**

- Participante: informó el resultado y las herramientas usadas, y pidió publicarlo.
- Claude Code: redacción.
