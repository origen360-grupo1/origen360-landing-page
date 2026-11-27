# language: es
@US10 @web-core @android @ios-core
Característica: US10 - Consultar el origen geográfico registrado
  Como consumidor, deseo ver el origen geográfico registrado del lote para conocer de dónde proviene el alimento.

  @US10-CA1
  Escenario: US10-CA1
    Dado que el lote cuenta con procedencia registrada
    Cuando abro «Origen»
    Entonces debe mostrarse la ubicación disponible con una etiqueta comprensible

  @US10-CA2
  Escenario: US10-CA2
    Dado que el dato fue declarado por un actor del proceso
    Cuando se muestra el origen
    Entonces debe indicarse el tipo de fuente o nivel de evidencia

  @US10-CA3
  Escenario: US10-CA3
    Dado que no existe ubicación disponible
    Cuando se abre la sección
    Entonces debe informarse claramente la ausencia del dato
