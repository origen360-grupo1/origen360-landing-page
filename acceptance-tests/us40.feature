# language: es
@US40 @web-core @android
Característica: US40 - Visualizar una estimación predictiva del lote
  Como consumidor o comerciante, deseo visualizar una estimación predictiva asociada al lote para identificar si requiere una revisión adicional sin interpretarla como una alerta oficial.

  @US40-CA1
  Escenario: US40-CA1
    Dado que existe una estimación generada con datos históricos o de demostración
    Cuando se muestra el indicador
    Entonces debe rotularse como «Estimación predictiva»

  @US40-CA2
  Escenario: US40-CA2
    Dado que el indicador tiene un nivel o categoría
    Cuando se presenta
    Entonces debe acompañarse de una explicación simple y no de una conclusión sanitaria absoluta

  @US40-CA3
  Escenario: US40-CA3
    Dado que no existen datos suficientes
    Cuando se intenta calcular el indicador
    Entonces debe mostrarse que la estimación no está disponible
