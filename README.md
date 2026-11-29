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
| `src/app` | Páginas y, más adelante, rutas de servidor | Iniciada |
| `src/components` | Componentes de interfaz | Iniciada |
| `src/i18n` | Textos en español e inglés | Iniciada |
| `src/domain` | Modelos, reglas, prioridades y planificador, sin dependencias de interfaz | Iniciada |
| `src/services` | Persistencia local y Open-Meteo; más adelante, proveedor de IA | Iniciada |
| `docs` | Bitácora y documentación | Iniciada |

## Principio de diseño

Las reglas calculan, asignan y validan. La IA interpreta, compara y explica. El productor decide.

## Fuentes de datos

Pronóstico meteorológico: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Se envían solo
coordenadas redondeadas a dos decimales, nunca nombres.
