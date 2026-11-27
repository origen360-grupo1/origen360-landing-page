# language: es
@US35 @web-core @android
Característica: US35 - Registrar una verificación de recepción
  Como comerciante, deseo registrar que revisé un lote recibido para mantener evidencia interna de la verificación realizada.

  @US35-CA1
  Escenario: US35-CA1
    Dado que terminé de revisar un lote
    Cuando selecciono «Registrar verificación»
    Entonces debe registrarse un estado de revisión

  @US35-CA2
  Escenario: US35-CA2
    Dado que registro la verificación
    Cuando vuelvo a consultar el lote
    Entonces debe mostrarse la fecha o estado de revisión disponible

  @US35-CA3
  Escenario: US35-CA3
    Dado que el registro es interno del comerciante
    Cuando se presenta
    Entonces debe diferenciarse de una certificación o validación oficial
