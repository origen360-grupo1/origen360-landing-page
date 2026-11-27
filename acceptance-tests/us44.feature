# language: es
@US44 @additional-functional @android
Característica: US44 - Consultar patrones históricos agregados
  Como comerciante, deseo consultar patrones históricos agregados de lotes comparables para identificar tendencias que me ayuden a priorizar una revisión.

  @US44-CA1
  Escenario: US44-CA1
    Dado que existen datos históricos o simulados suficientes
    Cuando abro «Patrones históricos»
    Entonces debe mostrarse un resumen comprensible

  @US44-CA2
  Escenario: US44-CA2
    Dado que el análisis agrupa información de múltiples registros
    Cuando se presenta
    Entonces debe indicarse que se trata de un análisis agregado

  @US44-CA3
  Escenario: US44-CA3
    Dado que el patrón no implica causalidad o incumplimiento
    Cuando se muestra
    Entonces la interfaz debe evitar afirmaciones concluyentes
