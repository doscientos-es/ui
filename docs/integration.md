# Integración en aplicaciones

React y React DOM 19, Tailwind CSS v4. Importa una vez, en la hoja global:

```css
@layer theme, base, components, utilities;
@import '@doscientos/ui/styles.css';
@import 'tailwindcss';
```

Usa un provider para configurar la app y subpaths para imports específicos:

```tsx
import { DoscientosProvider } from '@doscientos/ui/ui-messages'
import { Button } from '@doscientos/ui/button'

export function Example() {
  return (
    <DoscientosProvider locale="ca">
      <Button>Desar</Button>
    </DoscientosProvider>
  )
}
```

## Vite y TanStack Router

Monta el provider en la raíz y deja las consultas fuera de UI.
Para persistir filtros, pasa el adaptador de ruta a TableQueryProvider, utilizando
un actualizador funcional de los parámetros y conservando los ajenos al listado.

## TanStack Start

Usa el mismo contrato en el layout raíz. Mantén acceso a datos y credenciales
server-side; los filtros se validan en la ruta y sus cambios no deben resetear otros parámetros.
Los portales se montan en cliente. Configura estilos en la hoja global.

## Next.js App Router

Importa CSS global en el layout y encapsula providers interactivos en un módulo
con `'use client'`. Los helpers puros se importan de `@doscientos/ui/utils`; los
componentes y hooks son cliente. Adapta el snapshot de parámetros y reemplazo
del router en un componente cliente. No accedas a window durante SSR.

Consulta los ejemplos de TableQueryProvider del README. El paquete no depende de
estos frameworks: cada app es dueña de sus adaptadores.
