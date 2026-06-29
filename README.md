# DoubleChat

Widget de chat embebible. Se compila a un único archivo JS auto-contenido que
puedes cargar en **cualquier** web con un `<script>`. Monta el chat dentro de un
**Shadow DOM**, así sus estilos no chocan con los de la página anfitriona.

## Desarrollo

```bash
bun install
bun run dev          # demo en http://localhost:5173
```

## Build

```bash
bun run build        # genera dist/doublechat.js
bun run build:embed  # build + copia el archivo al frontend de komu-web (public/)
```

`build:embed` copia a `/Users/joseizam/Documents/github/komu-web/frontend/public`
por defecto; cambia el destino con la variable de entorno `KOMU_FRONTEND_PUBLIC`.

## API

La referencia completa (init, control del panel, triggers de mensajes
enriquecidos y tipos) está en [API.md](./API.md).

## Uso en cualquier página

```html
<script src="/doublechat.js"></script>
```

El widget se auto-inicializa al cargar. Para controlarlo manualmente o cambiar el
color de acento:

```html
<script src="/doublechat.js"></script>
<script>
  // Si prefieres iniciarlo tú (y no automáticamente), llama:
  DoubleChat.init({ accent: '#2f8f6b' });
</script>
```

## Cómo se integra en el frontend (Next.js)

El frontend de komu-web carga el script con `next/script` en
`app/(app)/layout.tsx`, que inyecta el widget vía JS en lugar de importar el
componente React directamente.
