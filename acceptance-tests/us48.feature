# language: es
@US48 @cross-cutting @android
Característica: US48 - Recibir retroalimentación oportuna del sistema
  Como usuario de Origen360, deseo recibir retroalimentación visible durante las consultas y acciones para conocer el estado del sistema y evitar incertidumbre.

  @US48-CA1
  Escenario: US48-CA1
    Dado que el usuario realiza un escaneo, búsqueda o consulta
    Cuando la acción está siendo procesada
    Entonces la interfaz debe mostrar un estado visible de procesamiento o respuesta

  @US48-CA2
  Escenario: US48-CA2
    Dado que una operación finaliza con éxito, error o ausencia de resultados
    Cuando el sistema responde
    Entonces debe mostrarse un mensaje comprensible y, cuando corresponda, una acción para continuar
