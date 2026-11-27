# language: es
@US01 @web-core @android @ios-core
Característica: US01 - Escanear código QR del lote
  Como consumidor de productos agrícolas frescos, deseo escanear el código QR asociado a un lote para identificarlo rápidamente y consultar su información de trazabilidad.

  @US01-CA1
  Escenario: US01-CA1
    Dado que estoy en la pantalla de inicio
    Cuando seleccione «Escanear QR»
    Entonces la aplicación debe abrir la vista de escaneo

  @US01-CA2
  Escenario: US01-CA2
    Dado que el QR es legible y corresponde a un lote registrado
    Cuando la cámara lo reconoce
    Entonces la aplicación debe identificar el lote y continuar al resultado

  @US01-CA3
  Escenario: US01-CA3
    Dado que el QR no puede leerse
    Cuando finaliza el intento
    Entonces la aplicación debe mostrar una opción clara para reintentar o ingresar el código manualmente
