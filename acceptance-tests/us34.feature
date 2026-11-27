# language: es
@US34 @additional-functional @android
Característica: US34 - Contrastar mercadería recibida con datos registrados
  Como comerciante, deseo contrastar la mercadería recibida con los datos registrados del lote para detectar diferencias que requieran revisión.

  @US34-CA1
  Escenario: US34-CA1
    Dado que tengo el lote identificado
    Cuando reviso los datos registrados
    Entonces debo poder compararlos con la información física o documental recibida

  @US34-CA2
  Escenario: US34-CA2
    Dado que detecto una diferencia
    Cuando marco la revisión
    Entonces la interfaz debe permitir registrar que existe una discrepancia sin declarar automáticamente un problema sanitario

  @US34-CA3
  Escenario: US34-CA3
    Dado que no detecto diferencias
    Cuando finalizo la revisión
    Entonces puedo continuar con la consulta de controles o alertas
