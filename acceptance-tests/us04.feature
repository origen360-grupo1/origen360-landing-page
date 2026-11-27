# language: es
@US04 @web-core @android
Característica: US04 - Buscar lotes por producto o código
  Como consumidor o comerciante, deseo buscar lotes por código o por nombre del producto para encontrar información de trazabilidad sin depender del escaneo QR.

  @US04-CA1
  Escenario: US04-CA1
    Dado que ingreso un código de lote registrado
    Cuando selecciono «Buscar»
    Entonces veo el resultado y puedo abrir el pasaporte correspondiente

  @US04-CA2
  Escenario: US04-CA2
    Dado que ingreso un producto
    Cuando confirmo la búsqueda
    Entonces veo los lotes que coinciden con la información cargada

  @US04-CA3
  Escenario: US04-CA3
    Dado que no existen coincidencias
    Cuando finaliza la búsqueda
    Entonces se presenta un estado vacío sin atribuir seguridad sanitaria al producto
