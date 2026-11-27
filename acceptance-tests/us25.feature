# language: es
@US25 @web-core @android
Característica: US25 - Buscar un lote dentro de alertas
  Como consumidor, deseo buscar el código de un lote en la sección de alertas para verificar si existe alguna coincidencia registrada.

  @US25-CA1
  Escenario: US25-CA1
    Dado que estoy en Alertas
    Cuando ingreso un código de lote
    Entonces el sistema debe buscar coincidencias en la información disponible

  @US25-CA2
  Escenario: US25-CA2
    Dado que existe una coincidencia
    Cuando finaliza la búsqueda
    Entonces debe mostrarse el lote y el acceso al detalle de la alerta

  @US25-CA3
  Escenario: US25-CA3
    Dado que no existe coincidencia
    Cuando finaliza la búsqueda
    Entonces debe mostrarse un mensaje que indique que no se encontró una coincidencia en las fuentes consultadas, sin afirmar que el producto es completamente seguro
