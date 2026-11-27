# language: es
@US23 @additional-functional @android
Característica: US23 - Identificar evidencia faltante o no disponible
  Como consumidor, deseo saber cuándo una evidencia esperada no está disponible para no asumir que la ausencia significa que el control fue realizado.

  @US23-CA1
  Escenario: US23-CA1
    Dado que una evidencia no está disponible
    Cuando reviso la lista
    Entonces debe mostrarse un estado «No disponible» o equivalente

  @US23-CA2
  Escenario: US23-CA2
    Dado que el dato está pendiente o incompleto
    Cuando se presenta
    Entonces debe diferenciarse de un documento verificado

  @US23-CA3
  Escenario: US23-CA3
    Dado que la información es incompleta
    Cuando el usuario revisa el pasaporte
    Entonces la interfaz no debe rellenar el vacío con una conclusión de seguridad
