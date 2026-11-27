# language: es
@US27 @web-core @android @ios-core
Característica: US27 - Consultar el detalle de una alerta
  Como consumidor, deseo consultar el detalle de una alerta relacionada con un lote para comprender qué información se reportó y qué alcance tiene.

  @US27-CA1
  Escenario: US27-CA1
    Dado que selecciono una alerta
    Cuando se abre el detalle
    Entonces debe mostrarse su descripción, fecha, estado y fuente si están disponibles

  @US27-CA2
  Escenario: US27-CA2
    Dado que el alcance aplica a un lote, producto o periodo específico
    Cuando se presenta
    Entonces debe identificarse claramente

  @US27-CA3
  Escenario: US27-CA3
    Dado que la aplicación resume la información
    Cuando se muestra el detalle
    Entonces no debe ampliar ni modificar el significado de la fuente original
