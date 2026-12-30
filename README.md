![Cañalytics](src/assets/canalytics-logo.png)

# Cañalytics: planificador inteligente de cosecha de caña de azúcar

> 🥈 **Segundo lugar** en la etapa departamental de la hackathon (29 de noviembre de 2026).

**¿Qué parcela cosecho primero?** Ayudamos a los cañeros que manejan varias parcelas a saber cuál cosechar
primero mediante una lista de prioridades que muestra el porqué de cada puesto, a diferencia de decidir de
memoria o con una planilla.

Proyecto de hackathon (repositorio `nationalTech2026`). Las reglas calculan, asignan y validan. La IA
interpreta, compara y explica. El productor decide.

## Ejecutar

Requiere Node.js 24 (22.12 o superior cumple los requisitos de las dependencias, pero la evaluación de la IA
se probó solo con 24).

```bash
npm install
npm run dev
```

Abrir http://localhost:3000 y cargar el escenario de demostración en **Parcelas**. La IA es opcional: copiar
`.env.example` como `.env.local` y agregar la clave de Gemini. Ese archivo no se sube a git.

| Comando | Para qué |
|---|---|
| `npm test` | Pruebas automáticas |
| `npm run lint`, `npm run build` | Revisión y compilación |
| `npm run evaluar:ia` | Ensayo de los casos con un modelo simulado |
| `npm run evaluar:ia -- --real` | Casos con Gemini; gasta cuota y guarda evidencia |

## Módulos

| Ruta | Qué hace | ¿IA? |
|---|---|---|
| `/parcelas` | Parcelas, estado y condición de la caña | No |
| `/clima` | Pronóstico de 7 días por ubicación | No |
| `/prioridades` | Puntaje de 0 a 100 con su desglose | No |
| `/recursos` | Cosechadoras, transporte y recepción | No |
| `/planificacion` | Hasta 7 jornadas con control de capacidades | No |
| `/asistente` | Explicaciones y alternativas recalculadas | Sí |
| `/comparacion` | Modos sin IA y con IA; registro de la decisión | Opcional |
| `/manual` | Manual de usuario, también imprimible en PDF | No |

### Cómo se calcula la prioridad

| Factor | Puntos | Cálculo |
|---|---|---|
| Lluvia próxima | 50 | Lluvia de 3 días ponderada por probabilidad; tope de 30 mm |
| Espera | 35 | Días desde que se habilitó; tope de 10 |
| Cabe en una jornada | 15 | Capacidad disponible frente a la superficie |

Solo compiten las parcelas habilitadas por el productor o técnico. Un dato faltante suma 0 y se avisa. Pesos
y topes son supuestos del proyecto, sin validación agronómica.

### Cómo se controla la IA

1. Las reglas calculan prioridades, plan y conflictos.
2. La IA los explica, declara afirmaciones comprobables y propone cambios acotados.
3. Las reglas comprueban esas afirmaciones (si fallan, un reintento y luego rechazo), recalculan cada
   alternativa, descartan las que no cumplen y señalan las cifras que no están en los datos.

La redacción libre puede contener errores que esta verificación no detecta.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/domain` | Modelos, reglas, planificador, verificación y evaluación de la IA; sin interfaz |
| `src/services` | Guardado en el navegador, Open-Meteo y Gemini |
| `src/components`, `src/app` | Interfaz, páginas y ruta de servidor |
| `src/i18n` | Español e inglés |
| `scripts` | Prueba de acceso a Gemini y evaluación |

Next.js 16, React 19, TypeScript, Tailwind 4, Zod 4 y Vitest 5.

## Datos y privacidad

- Parcelas, recursos y decisiones se guardan en el navegador.
- El mapa pide imágenes de la zona a EOX; con eso EOX conoce el área vista. EOxCloudless 2024, CC BY-NC-SA 4.0,
  uso no comercial con atribución visible. Sin conexión se muestra un croquis.
- A Open-Meteo se envían coordenadas con dos decimales. Datos CC BY 4.0; uso gratuito no comercial.
- A Gemini se envía el plan sin nombres registrados ni ubicaciones, y la pregunta. En su plan gratuito,
  Google usa lo enviado para mejorar sus productos y puede leerlo una persona: no incluir datos privados.

## Limitaciones

- Supone jornadas completas, sin traslados, y que la caña se transporta y recibe el mismo día.
- No diagnostica, no estima rendimiento y no reemplaza a un técnico.
- El plan gratuito de Gemini admitió 20 solicitudes diarias con este modelo (29/11/2026).
- Los casos IA-01 a IA-07 no se han ejecutado con Gemini hasta que existan informes en `docs/evidencia`.

## Glosario

| Español | English |
|---|---|
| Parcela | Plot |
| Habilitada para cosecha | Cleared for harvest |
| En seguimiento | Being monitored |
| Cosechadora | Harvester |
| Jornada | Workday |
| Recepción del ingenio | Mill reception |
| Rendimiento (t/ha) | Yield (t/ha) |
| Déficit | Shortfall |

## Equipo y herramientas de IA

El equipo definió el problema, el alcance, las reglas de negocio y las decisiones, y aprobó cada paso. Se
trabajó con el apoyo de:

| Herramienta | Uso |
|---|---|
| Claude Code | Código, pruebas y documentación |
| Gemini | Investigación de mercado; también es la IA del Asistente |
| ChatGPT | Branding |

Detalle en la [declaración de IA](docs/DECLARACION_IA.md).

## Documentación

[Pitch](docs/PITCH.md) · [Evaluación](docs/EVALUACION.md) · [Costos](docs/COSTOS.md) ·
[Declaración de IA](docs/DECLARACION_IA.md) · [Bitácora](docs/BITACORA.md)
