# language: es
@US19 @web-core @android
Característica: US19 - Consultar certificaciones o documentos registrados
  Como consumidor, deseo revisar certificaciones o documentos registrados para conocer qué respaldo documental está asociado al lote.

  @US19-CA1
  Escenario: US19-CA1
    Dado que existe un documento asociado
    Cuando abro su tarjeta
    Entonces deben mostrarse su tipo, entidad y fecha si están disponibles

  @US19-CA2
  Escenario: US19-CA2
    Dado que el documento tiene vigencia registrada
    Cuando se muestra
    Entonces debe indicarse esa vigencia sin inferir validez fuera de la información disponible

  @US19-CA3
  Escenario: US19-CA3
    Dado que no hay documento
    Cuando reviso la sección
    Entonces debe indicarse «Evidencia no disponible» y no ocultarse la ausencia
