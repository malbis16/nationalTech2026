# Costos y viabilidad

Precios en USD consultados el 29/11/2026. Pueden cambiar.

| Servicio | Hoy, en la hackathon | Para uso real |
|---|---|---|
| Gemini 3.6 Flash | Gratis; 20 solicitudes diarias observadas | Por 1 M de tokens: entrada 0,75 y salida 3,75 hasta el 31/12/2026; 1,50 y 7,50 desde el 1/1/2027. La salida incluye el razonamiento ([fuente](https://ai.google.dev/gemini-api/docs/pricing)) |
| Imagen satelital (EOxCloudless) | Gratis, uso no comercial (CC BY-NC-SA 4.0); sin garantía de servicio | Requiere licencia comercial de EOX; no se averiguó el precio ([fuente](https://cloudless.eox.at/documentation/license)) |
| Open-Meteo | Gratis, uso no comercial, 10 000 consultas diarias | Requiere plan comercial; su página no publica el precio ([fuente](https://open-meteo.com/en/pricing)) |
| Alojamiento | Local | Por definir. Referencia: Vercel Pro, 20 por desarrollador y mes ([fuente](https://vercel.com/docs/plans/hobby)) |
| Datos | Navegador del usuario, sin servidor | Una base de datos, si se comparten entre equipos: sin estimar |
| Mantenimiento | Equipo del proyecto | Sin estimar |

## Costo de un análisis

Con la configuración actual, las respuestas observadas usaron entre 2772 y 3399 tokens en total. No
separamos entrada y salida, así que se calcula un **techo**, como si todo fuera salida:

- Hasta el 31/12/2026: 3399 × 3,75 / 1 000 000 = **menos de 0,013 por análisis**.
- Desde el 1/1/2027: 3399 × 7,50 / 1 000 000 = **menos de 0,026 por análisis**.

Con un reintento, el doble. Más parcelas significan más tokens: son cifras del escenario de demostración.

Ejemplo, no una proyección: 100 usuarios con 20 análisis al mes son 2000 análisis; como máximo, 26 al mes
con el precio actual y 51 con el de 2027, sin reintentos.

## Cómo se limita el gasto

- Prioridades y plan se calculan en el navegador, sin costo por uso.
- La IA se llama solo a pedido, con límite por minuto, pregunta corta y sin repetir consultas idénticas.
- El pronóstico se guarda una hora y se comparte entre parcelas vecinas.
- Sin IA, el producto sigue funcionando.

## Riesgos de viabilidad

- **Privacidad:** en el plan gratuito, Google usa lo enviado para mejorar sus productos y puede leerlo una
  persona; en el de pago, no lo usa para eso ([términos](https://ai.google.dev/gemini-api/terms)). Para
  clientes reales, usar el de pago.
- **Precio:** el de Gemini se duplica el 1/1/2027 según su página.
- **Adopción:** falta hablar con cañeros y validar los pesos con técnicos.
