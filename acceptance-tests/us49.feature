# language: es
@US49 @cross-cutting @android
Característica: US49 - Adaptar la experiencia a plataforma y tamaño de pantalla
  Como usuario de Origen360, deseo que la interfaz se adapte correctamente al dispositivo y plataforma utilizados para mantener una experiencia comprensible y usable.

  @US49-CA1
  Escenario: US49-CA1
    Dado que el producto se visualiza en diferentes tamaños de pantalla
    Cuando cambia el espacio disponible
    Entonces el contenido debe reorganizarse sin perder información esencial ni legibilidad

  @US49-CA2
  Escenario: US49-CA2
    Dado que una funcionalidad se representa en la plataforma móvil principal y secundaria
    Cuando se adapta el componente
    Entonces debe respetar las convenciones visuales y de interacción definidas para cada plataforma
