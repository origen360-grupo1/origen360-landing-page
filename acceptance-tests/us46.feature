# language: es
@US46 @cross-cutting @android
Característica: US46 - Mantener accesibilidad visual y operativa
  Como usuario de Origen360, deseo que la interfaz sea perceptible y operable mediante textos legibles, controles identificables y estados comprensibles para consultar la información sin barreras innecesarias.

  @US46-CA1
  Escenario: US46-CA1
    Dado que el usuario visualiza una pantalla principal
    Cuando consulta textos, botones o tarjetas
    Entonces los elementos deben mantener una jerarquía legible y controles claramente identificables

  @US46-CA2
  Escenario: US46-CA2
    Dado que un estado utiliza color para diferenciarse
    Cuando se muestra información declarada, verificada, oficial o predictiva
    Entonces el estado debe acompañarse también de texto o iconografía y no depender únicamente del color
