# Pitch de Cañalytics: ¿qué parcela cosecho primero?

El foco es el módulo **Prioridades**. El plan, la IA y la comparación aparecen como respaldo.

## Propuesta de valor

> **Ayudamos a** los cañeros que manejan varias parcelas **a** saber cuál cosechar primero **mediante** una
> lista de prioridades que muestra el porqué de cada puesto, **a diferencia de** decidir de memoria o con
> una planilla.

| Espacio | Nuestra respuesta | En qué se apoya |
|---|---|---|
| Cliente | Cañeros y administradores con varias parcelas | Usuario objetivo del documento |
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

| Tiempo | Pantalla | Qué decir |
|---|---|---|
| 0:00–0:30 | Inicio | «Un cañero tiene tres parcelas, dos cosechadoras y lluvia en camino. ¿Cuál corta primero? En octubre, el presidente de Concabol estimó que al menos el 20 % del área de caña sembrada quedaría sin cosechar este año, entre lluvias y falta de diésel. No resolvemos el diésel. Ayudamos a decidir el orden.» |
| 0:30–0:45 | Inicio | Propuesta de valor, tal cual. |
| 0:45–1:30 | **Prioridades** | Tocar Parcela Norte en el mapa. «Esta es la zona cañera vista desde el satélite. Cada parcela habilitada recibe de 0 a 100 puntos: lluvia próxima, hasta 50; días de espera, hasta 35; y cuánto cabe en una jornada, hasta 15. No es una caja negra: cada dibujo muestra cuántos puntos suma. Y Parcela Sur no compite, porque el productor no la habilitó. Eso nunca lo decide la máquina.» |
| 1:30–2:00 | Parcelas → **Prioridades** | Cambiar «Habilitada desde» de Parcela Centro a 12 días atrás. «Llevaba más tiempo esperando. El orden cambia al instante, y se ve por qué.» |
| 2:00–2:25 | Planificación | «Esa prioridad se convierte en jornadas, respetando máquinas, transporte e ingenio. Lo que más limita aquí es el transporte.» |
| 2:25–2:50 | Comparación | «Las reglas calculan. La IA explica el porqué y propone otros escenarios, que las reglas vuelven a calcular. Si contradice un hecho que comprobamos, no se muestra.» |
| 2:50–3:00 | Prioridades | «Los puntajes ordenan. La IA explica. El productor decide.» |

### Versión de 60 segundos

Pregunta inicial → propuesta de valor → Prioridades con su desglose → cambio de fecha en vivo → frase
final.

## Preparar la demostración

1. Cargar el escenario de demostración y actualizar el clima. El pronóstico es real y cambia: **leer los
   puntajes de la pantalla, no memorizarlos**. El 29/11 eran Norte 76,9 y Centro 62,8.
2. Ensayar el cambio de fecha. Con 10 días o más, Centro obtiene los 35 puntos de espera y 15 por caber en
   una jornada; Norte tiene 14 y 12,9. Con lluvia parecida en ambas, Centro pasa al primer puesto.
   Antes, abrir Prioridades con internet para comprobar el mapa; sin red aparece un croquis.
3. Volver a cargar la demostración antes de presentar.
4. Decir que las parcelas y capacidades son simuladas. La pantalla también lo indica.

### Si la IA no tiene cuota

Prioridades y Planificación no la necesitan: el guion se mantiene hasta 2:25. En Comparación se muestra el
modo A y se dice: «El plan gratuito permite 20 consultas por día y hoy las usamos probando. Sin IA, el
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
