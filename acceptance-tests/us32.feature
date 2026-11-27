# language: es
@US32 @web-core @android
Característica: US32 - Escanear un lote al recibir mercadería
  Como comerciante, deseo escanear el QR de un lote al recibir mercadería para identificarlo y verificar rápidamente la información registrada.

  @US32-CA1
  Escenario: US32-CA1
    Dado que estoy recibiendo mercadería
    Cuando selecciono «Escanear QR»
    Entonces debe abrirse el lector

  @US32-CA2
  Escenario: US32-CA2
    Dado que el lote se reconoce
    Cuando se muestra el resultado
    Entonces deben visualizarse los datos clave de identificación

  @US32-CA3
  Escenario: US32-CA3
    Dado que el código no se reconoce
    Cuando falla el escaneo
    Entonces debo poder reintentar o ingresar el código manualmente
