# language: es
@US50 @cross-cutting @android
Característica: US50 - Preservar confiabilidad y transparencia de la información
  Como usuario de Origen360, deseo que la información conserve su fuente, estado, fecha de actualización y nivel de evidencia para interpretar los datos sin confundir registros, estimaciones o información oficial.

  @US50-CA1
  Escenario: US50-CA1
    Dado que se muestra información de un lote
    Cuando el dato dispone de fuente, nivel de evidencia o fecha de actualización
    Entonces la interfaz debe conservar esa procedencia y diferenciar si es declarada, verificada, oficial o predictiva

  @US50-CA2
  Escenario: US50-CA2
    Dado que un dato, su fecha de actualización o su nivel de verificación no están disponibles
    Cuando se presenta la sección correspondiente
    Entonces el sistema debe indicar la ausencia o limitación y no completar información no registrada
