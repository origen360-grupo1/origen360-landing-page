# language: es
@US03 @web-core @android @ios-core
Característica: US03 - Ingresar código de lote manualmente
  Como consumidor, deseo ingresar manualmente el código de un lote para consultarlo cuando no pueda escanear el QR.

  @US03-CA1
  Escenario: US03-CA1
    Dado que estoy en la vista de escaneo
    Cuando selecciono «Ingresar código»
    Entonces debe mostrarse un campo para introducir el identificador del lote

  @US03-CA2
  Escenario: US03-CA2
    Dado que ingreso un código con formato válido
    Cuando confirmo la búsqueda
    Entonces el sistema debe procesar la consulta y mostrar el resultado correspondiente

  @US03-CA3
  Escenario: US03-CA3
    Dado que el código no existe o no tiene información disponible
    Cuando se procesa la consulta
    Entonces debe mostrarse un mensaje comprensible y una opción para volver a intentar
