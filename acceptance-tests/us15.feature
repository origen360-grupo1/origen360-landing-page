# language: es
@US15 @web-core @android @ios-core
Característica: US15 - Distinguir el nivel de evidencia de cada dato
  Como consumidor, deseo distinguir si un dato fue declarado, verificado por terceros, proviene de una fuente oficial o es una estimación predictiva para interpretar correctamente la información.

  @US15-CA1
  Escenario: US15-CA1
    Dado que visualizo un dato del pasaporte
    Cuando existe información sobre su procedencia
    Entonces debe mostrarse una etiqueta de nivel de evidencia

  @US15-CA2
  Escenario: US15-CA2
    Dado que el dato es predictivo
    Cuando se presenta
    Entonces debe quedar explícitamente separado de certificaciones o alertas oficiales

  @US15-CA3
  Escenario: US15-CA3
    Dado que el usuario necesita entender las etiquetas
    Cuando consulta la ayuda o leyenda
    Entonces debe recibir una explicación breve y clara de cada nivel
