# language: es
@US42 @web-core @android
Característica: US42 - Recibir una explicación asistida por IA en lenguaje claro
  Como consumidor o comerciante, deseo recibir una explicación asistida por IA en lenguaje claro para comprender la información disponible del lote sin interpretar datos técnicos complejos.

  @US42-CA1
  Escenario: US42-CA1
    Dado que existen datos disponibles del lote
    Cuando solicito una explicación
    Entonces el módulo de explicación asistida por IA debe resumir únicamente la información disponible

  @US42-CA2
  Escenario: US42-CA2
    Dado que hay datos predictivos
    Cuando la IA los explica
    Entonces debe mantener la etiqueta de estimación y diferenciarlos de fuentes oficiales

  @US42-CA3
  Escenario: US42-CA3
    Dado que faltan datos
    Cuando la IA genera el resumen
    Entonces debe reconocer la ausencia en lugar de completar información no registrada
