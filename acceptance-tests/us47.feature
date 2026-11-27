# language: es
@US47 @cross-cutting @android
Característica: US47 - Mantener consistencia visual y de navegación
  Como usuario de Origen360, deseo encontrar patrones visuales y de navegación consistentes para comprender rápidamente cómo interactuar con la aplicación.

  @US47-CA1
  Escenario: US47-CA1
    Dado que el usuario navega entre las secciones principales
    Cuando encuentra botones, cards, etiquetas o acciones equivalentes
    Entonces estos elementos deben conservar una representación y comportamiento consistentes

  @US47-CA2
  Escenario: US47-CA2
    Dado que el usuario regresa a una sección anterior
    Cuando utiliza los controles de navegación
    Entonces debe conservarse una estructura predecible acorde con el Design System definido
