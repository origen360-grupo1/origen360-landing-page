# language: es
@US21 @web-core @android
Característica: US21 - Ver detalle de una evidencia
  Como consumidor, deseo abrir el detalle de una evidencia para comprender qué documento es, quién lo emitió y a qué lote está asociado.

  @US21-CA1
  Escenario: US21-CA1
    Dado que selecciono una evidencia
    Cuando se abre el detalle
    Entonces debe mantenerse visible el vínculo con el lote consultado

  @US21-CA2
  Escenario: US21-CA2
    Dado que existen metadatos del documento
    Cuando se muestra el detalle
    Entonces deben presentarse de forma estructurada

  @US21-CA3
  Escenario: US21-CA3
    Dado que la evidencia tiene un alcance limitado
    Cuando se presenta
    Entonces debe incluirse una explicación breve que evite interpretaciones absolutas
