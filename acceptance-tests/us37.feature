# language: es
@US37 @additional-functional @android
Característica: US37 - Compartir un resumen de trazabilidad
  Como comerciante, deseo compartir un resumen de la trazabilidad de un lote para brindar al cliente acceso a la información disponible.

  @US37-CA1
  Escenario: US37-CA1
    Dado que estoy en el pasaporte de un lote
    Cuando selecciono «Compartir»
    Entonces debe mostrarse una opción para compartir el enlace o referencia del lote

  @US37-CA2
  Escenario: US37-CA2
    Dado que se comparte el resumen
    Cuando otra persona lo consulta
    Entonces debe mantener el identificador del mismo lote

  @US37-CA3
  Escenario: US37-CA3
    Dado que el resumen contiene información predictiva
    Cuando se comparte
    Entonces debe conservarse su etiqueta de estimación y no presentarse como certificación
