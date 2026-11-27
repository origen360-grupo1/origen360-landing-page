# language: es
@US24 @web-core @android @ios-core
Característica: US24 - Consultar alertas desde la aplicación
  Como consumidor, deseo acceder a una sección de alertas para consultar si existe información relevante relacionada con los lotes que me interesan.

  @US24-CA1
  Escenario: US24-CA1
    Dado que estoy en la pantalla principal o en el pasaporte
    Cuando selecciono «Alertas»
    Entonces debo acceder a la sección correspondiente

  @US24-CA2
  Escenario: US24-CA2
    Dado que existen alertas registradas en las fuentes disponibles
    Cuando abro la sección
    Entonces deben mostrarse de forma ordenada

  @US24-CA3
  Escenario: US24-CA3
    Dado que la información proviene de una fuente oficial o dato de demostración
    Cuando se presenta
    Entonces debe identificarse la fuente
