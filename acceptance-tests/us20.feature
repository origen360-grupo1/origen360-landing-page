# language: es
@US20 @web-core @android @ios-core
Característica: US20 - Consultar análisis de laboratorio asociado
  Como consumidor, deseo revisar un análisis de laboratorio asociado al lote para conocer qué evidencia técnica está disponible.

  @US20-CA1
  Escenario: US20-CA1
    Dado que existe un análisis vinculado al lote
    Cuando lo selecciono
    Entonces debe mostrarse el código o identificador, fecha, entidad y tipo de análisis si están disponibles

  @US20-CA2
  Escenario: US20-CA2
    Dado que la interfaz resume el documento
    Cuando se presenta el resultado
    Entonces no debe convertirlo en una afirmación médica o sanitaria distinta de lo registrado

  @US20-CA3
  Escenario: US20-CA3
    Dado que el análisis proviene de un tercero
    Cuando se muestra
    Entonces debe identificarse la fuente correspondiente
