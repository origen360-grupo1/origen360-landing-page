# language: es
@US17 @web-core @android @ios-core
Característica: US17 - Consultar la lista de controles asociados al lote
  Como consumidor, deseo ver los controles asociados al lote para saber qué registros o evidencias están disponibles antes de comprar.

  @US17-CA1
  Escenario: US17-CA1
    Dado que el lote tiene controles asociados
    Cuando abro «Controles y evidencias»
    Entonces debe mostrarse una lista de elementos disponibles

  @US17-CA2
  Escenario: US17-CA2
    Dado que existen diferentes tipos de controles
    Cuando se listan
    Entonces deben identificarse por nombre y estado de disponibilidad

  @US17-CA3
  Escenario: US17-CA3
    Dado que selecciono un control
    Cuando existe detalle
    Entonces debo acceder a su evidencia correspondiente
