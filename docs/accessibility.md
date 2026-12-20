# Accesibilidad y pruebas visuales

- Da a cada control un nombre accesible, preferiblemente una etiqueta visible.
- Conserva las primitivas de interacción de React Aria, teclado y gestión de foco.
- No comuniques un estado únicamente mediante color; utiliza texto y semántica.
- En tablas, enlaces o botones identificables para abrir una fila con teclado.
- Respeta los tamaños táctiles y movimiento reducido.
- Para un error recuperable ofrece una acción de reintento; denied no renderiza datos anteriores.
- Para guardar, mantén isPending hasta resolver la operación y anuncia el resultado.
- No sustituyas autorización de backend por ocultación de acciones.

Cada story visual debe mostrar contenido realista ficticio y estados aplicables.
Las interacciones críticas usan play y las pruebas de componentes usan Vitest.
La matriz ejecuta claro/oscuro y escritorio/móvil con axe como error.
Las capturas de Chromatic deben revisarse cuando el servicio esté configurado.
