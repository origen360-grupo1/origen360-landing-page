# language: es
@US26 @web-core @android
Característica: US26 - Visualizar coincidencia entre lote y alerta
  Como consumidor, deseo ver claramente cuando un lote coincide con una alerta registrada para identificar que debo revisar más información.

  @US26-CA1
  Escenario: US26-CA1
    Dado que existe una coincidencia
    Cuando se muestra el resultado
    Entonces debe destacarse el código del lote y la alerta relacionada

  @US26-CA2
  Escenario: US26-CA2
    Dado que la coincidencia depende de una fuente
    Cuando se presenta
    Entonces debe mostrarse la fuente y la fecha disponibles

  @US26-CA3
  Escenario: US26-CA3
    Dado que deseo conocer el contexto
    Cuando selecciono la coincidencia
    Entonces debo acceder al detalle de la alerta
