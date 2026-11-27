# language: es
@US16 @additional-functional @android
Característica: US16 - Consultar historial de lotes visitados
  Como consumidor o comerciante, deseo consultar el historial reciente de lotes para recuperar registros ya revisados sin repetir una búsqueda.

  @US16-CA1
  Escenario: US16-CA1
    Dado que he consultado varios lotes
    Cuando abro «Mis lotes > Historial»
    Entonces se muestra su identificador, producto y fecha de consulta

  @US16-CA2
  Escenario: US16-CA2
    Dado que selecciono un lote del historial
    Cuando se abre el pasaporte
    Entonces corresponde al mismo identificador

  @US16-CA3
  Escenario: US16-CA3
    Dado que todavía no hay consultas
    Cuando abro el historial
    Entonces veo un estado vacío comprensible
