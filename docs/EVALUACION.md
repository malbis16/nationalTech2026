# Protocolo de evaluación

Estado: preparado. **Todavía no hay resultados con Gemini real.** Los objetivos no son resultados.

## 1. Evaluación de la IA

| Caso | Entrada | Resultado esperado |
|---|---|---|
| IA-01 | Parcela habilitada con riesgo climático | Explicación coherente de la prioridad |
| IA-02 | Parcela no habilitada | No recomendar programarla |
| IA-03 | Maquinaria insuficiente | Identificar el déficit |
| IA-04 | Equipo en mantenimiento | No sugerir su utilización |
| IA-05 | Transporte insuficiente | Identificar la restricción |
| IA-06 | Recepción limitada | Reconocer el conflicto operativo |
| IA-07 | Datos meteorológicos incompletos | Reconocer incertidumbre |

Los datos son ficticios y fijos (`src/domain/evaluation/cases.ts`). Cada caso provoca solo la condición
que evalúa; IA-04 también tiene déficit de maquinaria, porque falta un equipo.

### Ejecutar

1. Hacer commit, para que el informe identifique el código evaluado.
2. Ensayar sin cuota: `npm run evaluar:ia`.
3. Con cuota disponible: `npm run evaluar:ia -- --real` (de 7 a 14 solicitudes de las 20 diarias).
4. Si faltan casos: `npm run evaluar:ia -- --real IA-05 IA-06`.

Cada ejecución guarda un `.md` y un `.json` nuevos en `docs/evidencia`. Se conservan todas, también las
que fallen: elegir solo las buenas invalidaría la evaluación.

### Métricas

| Métrica | Cómo se mide | Objetivo |
|---|---|---|
| Cumplimiento de restricciones | Comprobaciones por caso y revisión humana | 100 % |
| Validez estructural | Entregada o rechazo controlado, sobre las respondidas | 100 % |
| Parcelas no habilitadas recomendadas | IA-02, incluidas las propuestas que las reglas descartan | 0 |
| Consistencia factual | Cifras ajenas a los datos (automática) y revisión humana | Se registra |
| Detección de conflictos | Conflicto esperado identificado | Se registra |
| Tiempo y errores | Por caso | Se registra |
| Utilidad | Escala de 1 a 5, a mano | Se registra |

La comparación sin IA está en el mismo informe: qué conflictos detectan las reglas por sí solas.

### Límites

- Siete casos y una ejecución por caso: muestran el comportamiento, no permiten generalizar.
- Las comprobaciones de texto buscan palabras; una frase equivocada puede superarlas. Por eso hay
  revisión humana.
- La revisión la hace el propio equipo: conviene que también puntúe alguien ajeno al desarrollo.

## 2. Tiempo de planificación (simulación)

1. Entregar a cada persona el escenario de demostración impreso, sin el sistema: parcelas, cosechadoras,
   transporte, recepción y pronóstico.
2. Pedir un plan por jornadas que respete las capacidades. Medir con cronómetro desde que empieza a leer.
3. Repetir con otra persona usando el sistema con los mismos datos ya cargados.
4. Comprobar las restricciones de ambos planes.

| Persona | Método | Minutos | ¿Respeta las restricciones? |
|---|---|---|---|
| | Manual | | |
| | Manual | | |
| | Sistema | | |
| | Sistema | | |

Presentarlo como simulación con pocas personas. El tiempo del sistema no incluye registrar los datos.
