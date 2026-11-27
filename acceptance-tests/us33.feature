# language: es
@US33 @web-core @android
Característica: US33 - Revisar datos clave del lote durante la recepción
  Como comerciante, deseo revisar producto, lote, procedencia, proveedor y fechas disponibles durante la recepción para contrastar la mercadería recibida con la información registrada.

  @US33-CA1
  Escenario: US33-CA1
    Dado que el lote fue identificado
    Cuando abro su información
    Entonces deben mostrarse los datos clave disponibles para la recepción

  @US33-CA2
  Escenario: US33-CA2
    Dado que alguno de los datos está ausente
    Cuando se presenta la vista
    Entonces debe indicarse «No disponible»

  @US33-CA3
  Escenario: US33-CA3
    Dado que deseo más detalle
    Cuando selecciono trazabilidad o controles
    Entonces debo acceder a la sección correspondiente
