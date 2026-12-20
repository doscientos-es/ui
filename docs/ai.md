# Desarrollo con agentes de IA

Consulta la versión **instalada** de UI, no una API de main que todavía no exista.
El paquete incluye `dist/llms.txt`, `dist/llms-full.txt` y `dist/component-catalog.json`.
Storybook publica el mismo catálogo en su raíz después de compilar; los enlaces de
ejemplos se comprueban contra el índice real. El catálogo incluye exports, tipos,
firmas, parámetros propios, referencias, ejemplos y la intención de cada familia.

## Flujo recomendado

1. Comprueba `package.json` y la versión de UI instalada.
2. Lee `llms.txt` o filtra el catálogo por la necesidad. No cargues todo el manifiesto en cada prompt.
3. Consulta los exports de la familia y las declaraciones .d.ts; la guía semántica no sustituye los tipos.
4. Abre sus stories y copia únicamente patrones de composición (utiliza imports públicos).
5. La aplicación controla datos, autorización, estado de dominio, rutas y persistencia.
6. Valida en local: teclado, foco, móvil, errores, carga, vacío y permisos.

El addon MCP de Storybook está configurado. En un Storybook levantado en desarrollo
su endpoint predeterminado es `http://localhost:6006/mcp`. Un build estático publica
manifiestos, pero no ejecuta por sí solo un servidor MCP; no asumas que la URL
pública /mcp está activa. Usa los ficheros versionados como alternativa offline.

## Límites

- No importar módulos internos de React Aria ni recrear primitivas existentes.
- Usar las APIs reales de la versión; si la propiedad no existe, componer o proponer una mejora.
- No enviar datos de producción, secretos ni payloads sensibles a stories o pruebas.
- No modelar permisos en UI: ocultar un botón no sustituye autorización en backend.
- Evitar clases arbitrarias cuando un token o variante ya expresa la intención.

## Consultar solo una familia

Para una tarea de listados, lee `dist/catalog/data-table.json`; para un historial,
`dist/catalog/activity-timeline.json`. En el Storybook estático están en
`/catalog/<familia>.json`; contienen la versión y los ejemplos de esa familia.
