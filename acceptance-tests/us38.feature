# language: es
@US38 @additional-functional @android
Característica: US38 - Consultar lotes revisados recientemente
  Como comerciante, deseo consultar los lotes revisados recientemente para recuperar rápidamente información durante la atención o recepción.

  @US38-CA1
  Escenario: US38-CA1
    Dado que he consultado lotes previamente
    Cuando abro «Consultas recientes»
    Entonces deben mostrarse los últimos lotes revisados

  @US38-CA2
  Escenario: US38-CA2
    Dado que selecciono un lote reciente
    Cuando se abre
    Entonces debo acceder al pasaporte correcto

  @US38-CA3
  Escenario: US38-CA3
    Dado que no existen consultas recientes
    Cuando abro la sección
    Entonces debe mostrarse un estado vacío comprensible
