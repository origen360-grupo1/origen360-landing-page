# language: es
@US14 @additional-functional @android
Característica: US14 - Consultar el destino o punto de recepción registrado
  Como consumidor, deseo conocer el destino o punto de recepción registrado del lote para entender hasta dónde llega la trazabilidad disponible.

  @US14-CA1
  Escenario: US14-CA1
    Dado que existe un destino o punto de recepción registrado
    Cuando reviso la trazabilidad
    Entonces debe mostrarse como una etapa diferenciada

  @US14-CA2
  Escenario: US14-CA2
    Dado que el dato corresponde a un registro interno o declarado
    Cuando se presenta
    Entonces debe indicarse la fuente

  @US14-CA3
  Escenario: US14-CA3
    Dado que el recorrido no cubre etapas posteriores
    Cuando finaliza la línea de trazabilidad
    Entonces la interfaz no debe sugerir que conoce eventos no registrados
