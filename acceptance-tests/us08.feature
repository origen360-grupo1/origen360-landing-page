# language: es
@US08 @web-core @android @ios-core
Característica: US08 - Acceder al pasaporte digital del lote
  Como consumidor, deseo acceder al pasaporte digital del lote identificado para revisar su trazabilidad, controles, evidencias y alertas disponibles.

  @US08-CA1
  Escenario: US08-CA1
    Dado que el lote fue reconocido
    Cuando selecciono «Ver pasaporte digital»
    Entonces debe abrirse la vista correspondiente al mismo lote

  @US08-CA2
  Escenario: US08-CA2
    Dado que ingreso al pasaporte
    Cuando carga la vista
    Entonces debe identificar claramente el producto y el código de lote

  @US08-CA3
  Escenario: US08-CA3
    Dado que estoy en el pasaporte
    Cuando reviso las opciones
    Entonces deben existir accesos reconocibles a trazabilidad, controles/evidencias y alertas
