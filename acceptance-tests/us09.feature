# language: es
@US09 @web-core @android @ios-core
Característica: US09 - Consultar el estado general del pasaporte digital
  Como consumidor, deseo consultar el estado general del pasaporte digital para identificar rápidamente qué información de origen, evidencia, alertas y estimaciones está disponible.

  @US09-CA1
  Escenario: US09-CA1
    Dado que accedo al pasaporte
    Cuando se carga la vista
    Entonces deben mostrarse producto, lote, estado de disponibilidad y datos principales

  @US09-CA2
  Escenario: US09-CA2
    Dado que la información proviene de diferentes fuentes
    Cuando se presenta el resumen
    Entonces debe evitarse mezclar datos declarados, verificados, oficiales y predictivos como si fueran equivalentes

  @US09-CA3
  Escenario: US09-CA3
    Dado que deseo profundizar
    Cuando selecciono una sección
    Entonces debo navegar al detalle correspondiente
