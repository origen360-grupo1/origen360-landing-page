# language: es
@US36 @additional-functional @android
Característica: US36 - Consultar trazabilidad para responder a un cliente
  Como comerciante, deseo consultar rápidamente la trazabilidad de un lote para responder preguntas de un cliente sobre origen, proveedor y controles.

  @US36-CA1
  Escenario: US36-CA1
    Dado que un cliente pregunta por un producto
    Cuando busco o escaneo el lote
    Entonces debo acceder rápidamente a su pasaporte

  @US36-CA2
  Escenario: US36-CA2
    Dado que existe información disponible
    Cuando reviso el pasaporte
    Entonces debo poder identificar origen, proveedor y controles sin recorrer pantallas innecesarias

  @US36-CA3
  Escenario: US36-CA3
    Dado que falta información
    Cuando respondo al cliente
    Entonces la interfaz debe mostrar la ausencia del dato en lugar de inferirlo
