# language: es
@US18 @additional-functional @android
Característica: US18 - Consultar evidencia de recepción
  Como consumidor, deseo consultar la evidencia de recepción asociada al lote para conocer si existe un registro de su ingreso o verificación en una etapa comercial.

  @US18-CA1
  Escenario: US18-CA1
    Dado que existe un registro de recepción
    Cuando selecciono ese control
    Entonces debe mostrarse la evidencia disponible

  @US18-CA2
  Escenario: US18-CA2
    Dado que el registro incluye fecha o responsable/entidad
    Cuando se presenta
    Entonces esos datos deben mostrarse si están disponibles

  @US18-CA3
  Escenario: US18-CA3
    Dado que la evidencia es solo un registro y no una certificación sanitaria
    Cuando se visualiza
    Entonces la interfaz no debe presentarla como garantía de inocuidad
