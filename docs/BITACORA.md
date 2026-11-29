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
