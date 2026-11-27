# language: es
@US12 @additional-functional @android
Característica: US12 - Consultar fechas relevantes del lote
  Como consumidor, deseo revisar las fechas relevantes del lote para entender cuándo fue cosechado, registrado o recibido según la información disponible.

  @US12-CA1
  Escenario: US12-CA1
    Dado que existen fechas asociadas al lote
    Cuando abro la trazabilidad
    Entonces deben mostrarse en un formato legible y consistente

  @US12-CA2
  Escenario: US12-CA2
    Dado que no todas las etapas tienen fecha
    Cuando se visualiza el recorrido
    Entonces solo deben mostrarse las fechas disponibles y señalar las faltantes

  @US12-CA3
  Escenario: US12-CA3
    Dado que una fecha es estimada o declarada
    Cuando se presenta
    Entonces debe identificarse su naturaleza cuando corresponda
