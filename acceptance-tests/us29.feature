# language: es
@US29 @additional-functional @android
Característica: US29 - Revisar avisos de cambios de lotes seguidos
  Como consumidor o comerciante, deseo revisar avisos sobre cambios relevantes de los lotes seguidos para decidir si necesito volver a consultar su evidencia o alertas.

  @US29-CA1
  Escenario: US29-CA1
    Dado que sigo un lote y existe un cambio registrado en los datos de demostración
    Cuando abro «Mis lotes > Avisos»
    Entonces veo el lote, tipo de cambio, fecha y fuente disponibles

  @US29-CA2
  Escenario: US29-CA2
    Dado que selecciono un aviso
    Cuando se abre el detalle
    Entonces accedo al pasaporte o la alerta del mismo lote

  @US29-CA3
  Escenario: US29-CA3
    Dado que el aviso contiene información simulada
    Cuando se presenta
    Entonces se identifica explícitamente su alcance académico
