# language: es
@US45 @web-core @android
Característica: US45 - Priorizar lotes para revisión mediante una estimación
  Como comerciante, deseo priorizar qué lotes revisar primero usando una estimación de riesgo para enfocar mi atención sin reemplazar la verificación humana.

  @US45-CA1
  Escenario: US45-CA1
    Dado que existen varios lotes con estimaciones disponibles
    Cuando consulto la prioridad de revisión
    Entonces deben ordenarse o destacarse según el criterio definido

  @US45-CA2
  Escenario: US45-CA2
    Dado que la prioridad es predictiva
    Cuando se presenta
    Entonces debe indicarse que sirve para priorización y no para declarar un lote como inseguro

  @US45-CA3
  Escenario: US45-CA3
    Dado que no existen datos suficientes para un lote
    Cuando aparece en la lista
    Entonces debe mostrarse sin una prioridad predictiva o con estado «Sin datos suficientes»
