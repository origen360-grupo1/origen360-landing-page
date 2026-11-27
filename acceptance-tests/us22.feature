# language: es
@US22 @additional-functional @android
Característica: US22 - Seguir lotes de interés
  Como consumidor o comerciante, deseo marcar un lote para seguimiento a fin de recuperarlo y revisar posteriormente si existen novedades.

  @US22-CA1
  Escenario: US22-CA1
    Dado que estoy en un pasaporte
    Cuando selecciono «Seguir lote»
    Entonces el lote queda en la sección «Mis lotes > Seguidos»

  @US22-CA2
  Escenario: US22-CA2
    Dado que ya sigo el lote
    Cuando selecciono «Dejar de seguir»
    Entonces se elimina de los seguidos sin borrar su historial de consultas

  @US22-CA3
  Escenario: US22-CA3
    Dado que no sigo ningún lote
    Cuando abro «Seguidos»
    Entonces se indica que la lista está vacía
