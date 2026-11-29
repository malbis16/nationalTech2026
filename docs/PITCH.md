# Pitch de Cañalytics: ¿qué parcela cosecho primero?

El foco es el módulo **Prioridades**. El plan, la IA y la comparación aparecen como respaldo.

- **Cultivo:** solo caña de azúcar.
- **Cliente:** productores cañeros de la zona norte de Santa Cruz.
- **Usuario:** supervisor de cosecha. **Nombre del cargo por confirmar**: no encontramos una fuente boliviana.
- **Diapositivas:** [presentación con notas](https://claude.ai/artifact/W3cUmGvJa9y8rkaQkCeAyX) (privada hasta
  compartirla) y copia sin internet en [Canalytics-pitch.pdf](Canalytics-pitch.pdf).

## Propuesta de valor

> **Ayudamos a** los cañeros que manejan varias parcelas **a** saber cuál cosechar primero **mediante** una
> lista de prioridades que muestra el porqué de cada puesto, **a diferencia de** decidir de memoria o con
> una planilla.

| Espacio | Nuestra respuesta | En qué se apoya |
|---|---|---|
| Cliente | Productores cañeros del norte de Santa Cruz con varias parcelas | Definido por el equipo |
| Usuario | Supervisor de cosecha | Definido por el equipo; cargo por confirmar |
| Problema | Saber cuál cosechar primero | Problema del documento |
| Solución | Lista de prioridades que muestra el porqué | Funciona en `/prioridades` |
| Alternativa | De memoria o con una planilla | **Supuesto: falta confirmarlo con cañeros** |

La lámina pide palabras del cliente. Estas son sencillas, pero **no salen de entrevistas**. Para
comprobarlas, preguntar a dos o tres cañeros: «¿Cómo decides hoy qué parcela cortar primero?» y usar sus
palabras.

Versión en inglés: *We help sugarcane growers with several plots know which one to harvest first through
a priority list that shows why each plot ranks where it does, unlike deciding from memory or a
spreadsheet.*

## Guion (3 minutos)

| Tiempo | Se ve | Qué decir |
|---|---|---|
| 0:00–0:25 | Diapositivas 1 y 2 | «Trabajamos solo con caña de azúcar, en el norte de Santa Cruz. Un productor tiene varias parcelas, pocas máquinas y lluvia en camino. ¿Cuál corta primero? En octubre, el presidente de Concabol estimó que al menos el 20 % del área sembrada quedaría sin cosechar este año. No resolvemos el diésel. Ayudamos a decidir el orden.» |
| 0:25–0:45 | Diapositiva 3 | «El cliente es el productor, que habilita cada parcela. Quien abre Cañalytics cada día es el supervisor de cosecha.» Propuesta de valor. |
| 0:45–1:05 | **Aplicación: Prioridades** (respaldo: 4) | Tocar Parcela Norte. «Esta es la zona cañera desde el satélite. Cada parcela habilitada recibe de 0 a 100 puntos. Parcela Sur no compite, porque el productor no la habilitó. Eso nunca lo decide la máquina.» |
| 1:05–1:30 | **Aplicación: porqué del puesto** (respaldo: 5) | «No es una caja negra: la lluvia suma hasta 50, la espera hasta 35 y cuánto cabe en una jornada hasta 15. Cada dibujo muestra sus puntos.» |
| 1:30–2:00 | **Parcelas → Prioridades** (respaldo: 6) | Cambiar «Habilitada desde» de Parcela Centro a 12 días atrás. «Llevaba más tiempo esperando. El orden cambia al instante, y se ve por qué.» |
| 2:00–2:15 | Planificación | «Esa prioridad se convierte en jornadas. Lo que más limita aquí es el transporte.» |
| 2:15–2:40 | Diapositiva 7 | «Las reglas calculan. La IA explica y propone escenarios, que las reglas vuelven a calcular. Si contradice un hecho que comprobamos, no se muestra.» |
| 2:40–2:50 | Diapositiva 8 | «Ordenar no cuesta por uso. La IA, menos de tres centavos de dólar por análisis. El siguiente paso es validar los pesos con técnicos cañeros.» |
| 2:50–3:00 | Diapositiva 9 | «Los puntajes ordenan. La IA explica. El productor decide.» |

Los tiempos son una propuesta: **falta ensayarlos en voz alta**.

### Versión de 60 segundos

Pregunta inicial → propuesta de valor → Prioridades con su desglose → cambio de fecha en vivo → frase
final.

## Preparar la demostración

1. Cargar el escenario de demostración y actualizar el clima. El pronóstico es real y cambia: **leer los
   puntajes de la pantalla, no memorizarlos**. El 29/11 eran Norte 76,9 y Centro 62,8.
2. Ensayar el cambio de fecha. Con 10 días o más, Centro obtiene los 35 puntos de espera y 15 por caber en
   una jornada; Norte tiene 14 y 12,9. Con lluvia parecida en ambas, Centro pasa al primer puesto.
   Antes, abrir Prioridades con internet para comprobar el mapa; sin red aparece un croquis.
3. Volver a cargar la demostración antes de presentar, y abrir Prioridades una vez con internet: el clima
   queda guardado. Open-Meteo rechazó consultas hoy por límite de uso por hora (error 429).
4. Decir que las parcelas y capacidades son simuladas. La pantalla también lo indica.

### Si la IA no tiene cuota

Prioridades y Planificación no la necesitan: el guion se mantiene completo. Si piden ver la IA, en
Comparación se muestra el modo A y se dice: «El plan gratuito permite 20 consultas por día y hoy las usamos probando. Sin IA, el
productor igual tiene su plan». No mostrar respuestas simuladas como si fueran de Gemini.

## Qué podemos afirmar y qué no

| Sí | Todavía no |
|---|---|
| El puntaje es reproducible y se ve cada punto | Que los pesos sean los correctos: son supuestos sin validar |
| Ninguna parcela sin habilitar entra al plan; hay pruebas automáticas | Que reduzca pérdidas, costos o tiempo |
| Las alternativas de la IA se recalculan con reglas | Resultados de IA-01 a IA-07: sin ejecutar con Gemini |
| Dato del sector con su fuente | Que los cañeros usan memoria o planillas: falta preguntarles |

## Preguntas del jurado

**¿De dónde salen los pesos 50, 35 y 15?** Son supuestos del proyecto, aprobados por el equipo y visibles en
la pantalla. El siguiente paso es ajustarlos con técnicos cañeros.

**¿Por qué más lluvia da más prioridad?** El supuesto es adelantar el corte antes de que no se pueda entrar
a la parcela. La lluvia advierte, pero no bloquea el plan. Hay que validarlo en campo.

**¿Por qué la edad y el °Brix no puntúan?** Son informativos. Habilitar una parcela es decisión del
productor o técnico, no de una fórmula.

**¿Por qué solo caña?** Los datos, los estados y los supuestos son de la cosecha de caña. Otro cultivo
necesitaría otras reglas.

**¿Quién lo usa y quién lo mantiene?** Lo usa el supervisor de cosecha. Hoy lo mantiene el equipo; el costo de
mantenimiento no está estimado.

**¿Para qué la IA si las reglas ya ordenan?** Las reglas dan el puntaje. La IA lo explica en palabras,
responde preguntas y propone escenarios. No cambia el orden.

**¿Y si la IA se equivoca?** Comprobamos parcelas, equipos y capacidades; si contradice eso, se rechaza. La
redacción libre puede fallar, y nos pasó en las pruebas: por eso el dato calculado va al lado.

**¿Cómo saben que aporta valor?** La comparación usa los mismos datos con y sin IA, y hay siete casos
preparados. Si aún no se ejecutaron, decirlo así.

**¿Qué pasa sin transporte o sin internet?** El plan muestra lo que no cabe. Sin internet, las reglas
siguen con el último pronóstico guardado mientras la aplicación esté cargada; el clima y la IA requieren
conexión.

## Fuentes del problema

- [El Mundo, 18/10/2026](https://elmundo.com.bo/caneros-estiman-que-20-de-la-cana-cultivada-quedara-en-campo/):
  Alcides Córdova, presidente de Concabol, estima que al menos el 20 % del área sembrada no se cosechará;
  cita lluvias y falta de diésel. Es una estimación del sector.
- [eju.tv, 13/08/2026](https://eju.tv/2026/08/zafra-canera-avanza-apenas-32-y-falta-de-diesel-pone-en-riesgo-produccion-de-azucar/):
  Ruddy Rodríguez, presidente de Unagro, informó 32 % de avance frente al 50–60 % esperado, por falta de
  diésel; unas 200 000 ha de caña en Santa Cruz.

No unir ambas cifras: son de fechas y personas distintas.
