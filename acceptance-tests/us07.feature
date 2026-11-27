# language: es
@US07 @web-core @android
Característica: US07 - Visualizar un resumen inicial del lote
  Como consumidor, deseo ver un resumen inicial del producto, lote y procedencia después de identificarlo para confirmar rápidamente que corresponde al alimento que estoy evaluando.

  @US07-CA1
  Escenario: US07-CA1
    Dado que el lote fue encontrado
    Cuando aparece el resumen
    Entonces deben mostrarse el nombre del producto, el código del lote y la procedencia registrada si está disponible

  @US07-CA2
  Escenario: US07-CA2
    Dado que algún dato no está disponible
    Cuando se construye el resumen
    Entonces debe mostrarse «Información no disponible» en lugar de inventar o completar datos

  @US07-CA3
  Escenario: US07-CA3
    Dado que deseo más detalle
    Cuando seleccione la acción principal
    Entonces debo acceder al pasaporte digital
