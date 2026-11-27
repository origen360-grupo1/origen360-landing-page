# language: es
@US06 @additional-functional @android
Característica: US06 - Filtrar resultados de lotes
  Como consumidor o comerciante, deseo aplicar filtros a los lotes encontrados para reducir la lista y consultar los registros relevantes.

  @US06-CA1
  Escenario: US06-CA1
    Dado que existen varios resultados
    Cuando selecciono un filtro disponible (producto, procedencia o estado de información)
    Entonces la lista se actualiza según dicho criterio

  @US06-CA2
  Escenario: US06-CA2
    Dado que no hay resultados bajo los filtros
    Cuando se aplica la selección
    Entonces veo el mensaje «Sin coincidencias» y la opción «Limpiar filtros»

  @US06-CA3
  Escenario: US06-CA3
    Dado que retiro los filtros
    Cuando vuelvo a la lista
    Entonces recupero los resultados originales
