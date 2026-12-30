# Declaración de uso de Inteligencia Artificial

Proyecto: Cañalytics, planificador inteligente de cosecha de caña de azúcar. Detalle por paso en
[BITACORA.md](BITACORA.md).

> Para revisar y firmar por el participante. Si se usaron otras herramientas, agregarlas en el punto 1.

## 1. Herramientas usadas durante el desarrollo

- **Claude Code** (Anthropic): propuesta de pasos, diseño técnico, código, textos, pruebas, documentación y
  verificación. Escribió prácticamente todo el código del repositorio. También buscó y leyó las fuentes
  citadas en el pitch y los costos.
- **Gemini** (Google): investigación de mercado. También se probó como servicio del producto; no se usó para
  programar.
- **ChatGPT** (OpenAI): branding.

## 2. Aporte del participante

- Definición del problema, usuarios, alcance y enfoque híbrido (documento de contexto).
- Cambio de cultivo a caña de azúcar y decisión de incluir transporte y recepción.
- Fórmulas de capacidad disponible y déficit, casos IA-01 a IA-07, métricas y objetivos.
- Elección de unidades, estados y datos de condición de la caña; umbral de alerta de lluvia; modelo de IA.
- Aprobación de la fórmula de prioridad, **propuesta por Claude Code**.
- Paleta oficial, modo claro por defecto, enfoque del pitch y formato de la propuesta de valor.
- Aprobación de cada paso y todos los commits.

## 3. IA integrada en el producto

Gemini (`gemini-3.6-flash`) explica prioridades y conflictos y propone cambios acotados. Recibe datos sin
nombres registrados ni ubicaciones. Las reglas comprueban sus afirmaciones sobre parcelas, equipos y
capacidades, y recalculan cada alternativa. No ejecuta acciones ni modifica datos.

En el plan gratuito, Google usa lo enviado para mejorar sus productos y puede leerlo una persona. Durante
el desarrollo solo se enviaron datos ficticios.

## 4. Componentes que no dependen de IA generativa

Parcelas, clima (Open-Meteo), puntajes, elegibilidad, asignación de maquinaria, control de transporte y
recepción, validación del plan y guardado de datos.

## 5. Uso responsable y límites

- Los datos de demostración se identifican como simulados.
- Solo el productor o técnico habilita una parcela. La decisión final es humana y se puede registrar en la aplicación.
- Los pesos de la prioridad y el umbral de lluvia son supuestos sin validación agronómica.
- La redacción de la IA puede contener errores que las reglas no detectan; se observó uno en pruebas.
- Los casos IA-01 a IA-07 están preparados, **sin ejecutar con Gemini al escribir esta declaración**.
