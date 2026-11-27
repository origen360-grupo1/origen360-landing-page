# language: es
@US02 @web-core @android @ios-core
Característica: US02 - Confirmar el lote reconocido
  Como consumidor, deseo ver una confirmación del lote reconocido después del escaneo para asegurarme de que consultaré el producto correcto.

  @US02-CA1
  Escenario: US02-CA1
    Dado que el QR fue reconocido
    Cuando se muestra el resultado
    Entonces deben visualizarse como mínimo el producto y el identificador del lote

  @US02-CA2
  Escenario: US02-CA2
    Dado que existe información asociada al lote
    Cuando se muestra la confirmación
    Entonces debe indicarse que hay información disponible sin afirmar que el producto es «100 % seguro»

  @US02-CA3
  Escenario: US02-CA3
    Dado que el usuario desea continuar
    Cuando selecciona «Ver pasaporte digital»
    Entonces debe acceder al pasaporte del mismo lote
