# language: es
@US13 @web-core @android @ios-core
Característica: US13 - Visualizar la trazabilidad por etapas
  Como consumidor, deseo visualizar la trazabilidad del lote por etapas para comprender su recorrido desde el origen hasta el punto registrado de destino o recepción.

  @US13-CA1
  Escenario: US13-CA1
    Dado que el lote tiene eventos de trazabilidad
    Cuando abro la sección
    Entonces deben ordenarse de forma secuencial

  @US13-CA2
  Escenario: US13-CA2
    Dado que una etapa carece de información
    Cuando se construye el recorrido
    Entonces debe mostrarse como dato faltante sin completar información ficticia

  @US13-CA3
  Escenario: US13-CA3
    Dado que selecciono una etapa
    Cuando existe detalle adicional
    Entonces debe mostrarse la información asociada a esa etapa
