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
