# language: es
@US05 @additional-functional @android
Característica: US05 - Ver disponibilidad de información del lote
  Como consumidor, deseo saber si existe información disponible para el lote consultado para decidir si continúo revisando su trazabilidad.

  @US05-CA1
  Escenario: US05-CA1
    Dado que un lote fue identificado
    Cuando se muestra el resultado
    Entonces debe indicarse si existen datos disponibles para consulta

  @US05-CA2
  Escenario: US05-CA2
    Dado que la información es parcial
    Cuando se muestra el estado
    Entonces debe indicarse de forma visible que algunos datos pueden no estar disponibles

  @US05-CA3
  Escenario: US05-CA3
    Dado que no hay información suficiente
    Cuando se muestra el estado
    Entonces no debe presentarse una conclusión de inocuidad o seguridad que no esté respaldada
