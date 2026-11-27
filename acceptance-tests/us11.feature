# language: es
@US11 @web-core @android
Característica: US11 - Consultar productor o proveedor registrado
  Como consumidor, deseo conocer el productor o proveedor registrado del lote para entender quién participa en su procedencia.

  @US11-CA1
  Escenario: US11-CA1
    Dado que existe información de productor o proveedor
    Cuando abro la sección de origen
    Entonces debe mostrarse el dato disponible

  @US11-CA2
  Escenario: US11-CA2
    Dado que el registro solo identifica al proveedor y no al productor
    Cuando se muestra la información
    Entonces debe respetarse esa distinción

  @US11-CA3
  Escenario: US11-CA3
    Dado que el dato no puede verificarse
    Cuando se presenta
    Entonces debe etiquetarse como declarado o registrado y no como verificado oficialmente
