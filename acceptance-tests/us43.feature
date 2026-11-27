# language: es
@US43 @web-core @android
Característica: US43 - Distinguir predicción de alerta oficial
  Como consumidor o comerciante, deseo distinguir visualmente una estimación predictiva de una alerta oficial para evitar interpretaciones equivocadas.

  @US43-CA1
  Escenario: US43-CA1
    Dado que una pantalla muestra una predicción y una alerta
    Cuando ambas aparecen
    Entonces deben utilizar etiquetas y jerarquías diferentes

  @US43-CA2
  Escenario: US43-CA2
    Dado que la predicción no proviene de una autoridad
    Cuando se presenta
    Entonces debe indicar explícitamente «No es una alerta oficial»

  @US43-CA3
  Escenario: US43-CA3
    Dado que existe una alerta oficial o simulada
    Cuando se visualiza
    Entonces debe mostrar su fuente y mantenerse separada del indicador predictivo
