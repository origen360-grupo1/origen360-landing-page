# language: es
@US39 @web-core @android
Característica: US39 - Detectar una alerta asociada a mercadería recibida
  Como comerciante, deseo saber si un lote recibido coincide con una alerta registrada para revisar la mercadería y consultar la fuente correspondiente.

  @US39-CA1
  Escenario: US39-CA1
    Dado que reviso un lote recibido
    Cuando existe una coincidencia con una alerta disponible
    Entonces debe mostrarse una señal visible y el acceso al detalle

  @US39-CA2
  Escenario: US39-CA2
    Dado que la coincidencia proviene de una fuente oficial o simulada
    Cuando se presenta
    Entonces debe identificarse su naturaleza

  @US39-CA3
  Escenario: US39-CA3
    Dado que existe una coincidencia
    Cuando el comerciante revisa la alerta
    Entonces la aplicación debe orientar a verificar lote, fecha, alcance y fuente sin sustituir instrucciones oficiales
