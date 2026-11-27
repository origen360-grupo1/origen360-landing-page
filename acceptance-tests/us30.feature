# language: es
@US30 @additional-functional @android
Característica: US30 - Recibir orientación sobre qué información revisar ante una alerta
  Como consumidor, deseo recibir una orientación breve sobre qué información del lote revisar cuando exista una alerta para tomar una decisión informada.

  @US30-CA1
  Escenario: US30-CA1
    Dado que un lote coincide con una alerta
    Cuando se muestra el detalle
    Entonces deben sugerirse acciones informativas como revisar lote, fuente, fecha y alcance

  @US30-CA2
  Escenario: US30-CA2
    Dado que la aplicación ofrece orientación
    Cuando se presenta
    Entonces no debe reemplazar instrucciones oficiales de la autoridad sanitaria

  @US30-CA3
  Escenario: US30-CA3
    Dado que existe una fuente oficial asociada
    Cuando es posible
    Entonces debe priorizarse su referencia dentro del detalle
