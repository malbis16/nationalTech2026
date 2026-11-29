# Planificador inteligente de cosecha de caña de azúcar

Proyecto de hackathon (repositorio `nationalTech2026`). Analiza parcelas de caña de azúcar,
pronóstico meteorológico, maquinaria, transporte y recepción del ingenio para proponer prioridades y planes de cosecha, combinando un motor de
reglas determinista con un asistente de IA.

> Estado: en desarrollo. El avance por pasos está en [docs/BITACORA.md](docs/BITACORA.md).

## Ejecutar

Requiere Node.js 24 (22.12 o superior también cumple los requisitos de las dependencias).

```bash
npm install
npm run dev
```

Abrir http://localhost:3000. Otros comandos: `npm test`, `npm run lint`, `npm run build`.

La clave de IA se configura copiando `.env.example` como `.env.local`, que no se sube a git.

## Estructura

| Carpeta | Contenido | Estado |
|---|---|---|
| `src/app` | Páginas y ruta de servidor del asistente | Iniciada |
| `src/components` | Componentes de interfaz | Iniciada |
| `src/i18n` | Textos en español e inglés | Iniciada |
| `src/domain` | Modelos, reglas, prioridades, planificador y verificación de la IA, sin dependencias de interfaz | Iniciada |
| `src/services` | Persistencia local, Open-Meteo y Gemini | Iniciada |
| `docs` | Bitácora y documentación | Iniciada |

## Principio de diseño

Las reglas calculan, asignan y validan. La IA interpreta, compara y explica. El productor decide.

## Evaluación de la IA

Casos, métricas y pasos en [docs/EVALUACION.md](docs/EVALUACION.md). `npm run evaluar:ia` ensaya con un modelo
simulado; con `-- --real` usa Gemini y guarda la evidencia en `docs/evidencia`.

## Fuentes de datos

Pronóstico meteorológico: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Se envían solo
coordenadas redondeadas a dos decimales, nunca nombres.

## Comparación de modos

`/comparacion` ejecuta el modo A (sin IA) y el modo B (con IA) sobre la misma copia de los datos, muestra
qué agrega cada uno por caso y registra la decisión de la persona en el navegador.

## Asistente de IA

Usa Gemini (`gemini-3.6-flash`) solo desde el servidor. Las parcelas y cosechadoras se envían como P1, M1…,
sin nombres ni coordenadas; la pregunta se envía con los nombres registrados reemplazados.

1. Las reglas calculan prioridades, plan y conflictos.
2. La IA los explica, declara afirmaciones comprobables y propone cambios acotados.
3. Las reglas comprueban esas afirmaciones (si fallan, un reintento y luego rechazo) y recalculan cada
   alternativa. Se descartan las que no cumplen y se señalan las cifras que no están en los datos.

Límites: la redacción libre puede contener errores que esta verificación no detecta, y el plan gratuito
admitió solo 20 solicitudes diarias con este modelo (29/11/2026). Sin IA, el plan sigue disponible.
