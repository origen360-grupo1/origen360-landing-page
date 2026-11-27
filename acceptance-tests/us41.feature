# language: es
@US41 @web-core @android
Característica: US41 - Consultar factores asociados a la estimación predictiva
  Como consumidor o comerciante, deseo conocer los factores que influyen en una estimación predictiva para comprender por qué el sistema muestra ese resultado.

  @US41-CA1
  Escenario: US41-CA1
    Dado que existe una estimación
    Cuando selecciono «¿Por qué veo este resultado?»
    Entonces deben mostrarse factores explicativos disponibles

  @US41-CA2
  Escenario: US41-CA2
    Dado que los factores provienen de patrones históricos
    Cuando se presentan
    Entonces debe indicarse que no constituyen una certificación ni una alerta oficial

  @US41-CA3
  Escenario: US41-CA3
    Dado que la información es insuficiente
    Cuando no se puede explicar un factor
    Entonces la interfaz no debe inventar una causa
