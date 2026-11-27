# language: es
@US28 @web-core @android
Característica: US28 - Identificar la fuente de una alerta
  Como consumidor, deseo identificar la fuente de una alerta para diferenciar información oficial de estimaciones o registros internos.

  @US28-CA1
  Escenario: US28-CA1
    Dado que una alerta proviene de una autoridad o fuente oficial
    Cuando se muestra
    Entonces debe etiquetarse como oficial

  @US28-CA2
  Escenario: US28-CA2
    Dado que se utiliza información de demostración o controlada
    Cuando se presenta
    Entonces debe indicarse de forma explícita que es una simulación académica

  @US28-CA3
  Escenario: US28-CA3
    Dado que existe un indicador predictivo
    Cuando se visualiza junto a alertas
    Entonces debe mantenerse separado y rotulado como estimación
