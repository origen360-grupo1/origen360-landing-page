# language: es
@US31 @web-core @android
Característica: US31 - Interpretar una búsqueda sin coincidencias de alerta
  Como consumidor, deseo entender correctamente cuando no se encuentra una alerta asociada a un lote para no confundir la ausencia de coincidencias con una certificación de seguridad.

  @US31-CA1
  Escenario: US31-CA1
    Dado que la búsqueda no encuentra coincidencias
    Cuando se muestra el resultado
    Entonces debe decir «No se encontraron coincidencias en las fuentes consultadas» o equivalente

  @US31-CA2
  Escenario: US31-CA2
    Dado que no hay coincidencias
    Cuando se presenta el mensaje
    Entonces no debe afirmarse «producto seguro» o «libre de riesgos»

  @US31-CA3
  Escenario: US31-CA3
    Dado que el usuario desea continuar
    Cuando selecciona una acción disponible
    Entonces debe poder volver al pasaporte o realizar otra consulta
