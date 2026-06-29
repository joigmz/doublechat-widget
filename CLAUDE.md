# DoubleChat — Reglas para la IA de turno

Guía para cualquier agente de IA que trabaje en este repo (`doublechat-widget`).
Léela antes de editar. Estas reglas tienen prioridad sobre comportamientos por
defecto.

> Repo independiente del widget. El consumidor actual es el frontend de
> **komu-web** (`/Users/joseizam/Documents/github/komu-web/frontend`), que sirve
> el bundle compilado desde `public/doublechat.js`.

## Qué es esto

Widget de chat **embebible** que se compila a un único `dist/doublechat.js`
(IIFE, React incluido) y se carga en cualquier web con un `<script>`. Se monta
dentro de un **Shadow DOM** para aislar sus estilos de la página anfitriona.

- Entry/bootstrap: `src/embed.tsx` (crea el host, Shadow DOM, inyecta CSS, monta React).
- Componente raíz: `src/Chat.tsx`.
- Subcomponentes: `src/components/` (UserMessage, BotMessage, TypingIndicator, ChatInput, ChoiceButtons, MediaMessage, Carousel).
- Tipos de mensaje: `src/types.ts`.
- Estilos/tema: `src/styles.css`.
- Documentación pública de la API: `API.md` (mantenerla al día).

## Flujo de trabajo OBLIGATORIO

1. Stack: **Vite + React 19 + TypeScript + Tailwind v4**. Gestor: **bun**.
2. Tras cualquier cambio, recompilar y copiar al frontend con:
   ```bash
   bun run build:embed
   ```
   Esto genera `dist/doublechat.js` y lo copia a `public/doublechat.js` del
   frontend de komu-web. La ruta destino por defecto es
   `/Users/joseizam/Documents/github/komu-web/frontend/public`; se puede cambiar
   con la variable de entorno `KOMU_FRONTEND_PUBLIC`.
   **El frontend NO importa componentes de aquí**: carga el bundle vía
   `<Script src="/doublechat.js">` en su `app/(app)/layout.tsx`.
3. Verifica que el build pase (sin errores TS). No dejes el bundle desincronizado
   con el código fuente.

## Reglas de estilo y UI

- **Tailwind only** para estilos; sin CSS-in-JS ni archivos CSS sueltos por
  componente. Keyframes y tokens van en `src/styles.css`.
- **Color de acento**: usar SIEMPRE el token `chat-accent`
  (`bg-chat-accent`, `text-chat-accent`, `border-chat-accent`). Nunca hardcodear
  un verde (`emerald-*`, hex, etc.). El default vive en `@theme` de `styles.css`
  y se puede sobrescribir con `init({ accent })`.
- Tokens de color disponibles (definidos en `styles.css`): `background`,
  `foreground`, `muted`, `muted-foreground`, `border`, `chat-accent`. Si
  necesitas otro, agrégalo al `@theme`, no inventes clases.
- Shadow DOM: `:root` NO funciona dentro del shadow; las variables de tema se
  emiten en `:root, :host` (Tailwind v4 lo hace solo vía `@theme`). Si agregas
  CSS manual con variables, decláralas en `:host`.
- El panel usa z-index altísimo (`z-[2147483646/647]`) para quedar sobre la app
  anfitriona; mantenlo así.
- El panel **se mantiene siempre montado** y se oculta con `hidden` (no se
  desmonta), para no re-animar los mensajes al abrir/cerrar. No vuelvas al
  render condicional `{open && ...}`.

## Reglas de comportamiento

- Mensajes = unión discriminada en `src/types.ts` (`type: 'text' | 'choices' |
  'media' | 'carousel'`). Para un tipo nuevo: extiende la unión y maneja el caso
  en `renderMessage` de `Chat.tsx` (el `switch` debe ser exhaustivo).
- API global `window.__chat` (open/close/trigger.*) se registra en un `useEffect`
  de `Chat.tsx` y se limpia al desmontar. Si agregas un trigger, refleja la firma
  en `ChatTriggerApi` y en `API.md`.
- Las opciones de `init` viven en `DoubleChatOptions` (`src/embed.tsx`) y se pasan
  como props a `<Chat>`. Manténlas serializables (sin funciones ni JSX) para que
  se puedan pasar desde la página anfitriona.
- Las respuestas del bot son **simuladas** (en `respondTo`, `Chat.tsx`) con delay
  configurable en `pushBot`. La integración con el backend está pendiente; al
  conectarla, el backend debe devolver mensajes con la forma de `Message`.

## Gotchas (no repetir errores ya resueltos)

- `process is not defined`: el bundle corre en navegador. Ya hay un shim
  (`globalThis.process`) inyectado como `banner` en `vite.config.ts` y
  `process.env.NODE_ENV` reemplazado vía `define`. No quites eso.
- La CSS se importa como string con `?inline` en `embed.tsx` y se inyecta en el
  shadow root. No la enlaces globalmente ni cambies a `cssCodeSplit` por defecto.
- `define` de Vite solo acepta literales/identificadores (no objetos arbitrarios
  como valor de `process`).

## Estilo de código

- TypeScript estricto, sin `any`. Componentes funcionales con props tipadas.
- Comentarios en español, concisos, solo donde aportan.
- Reutiliza componentes y constantes existentes (p. ej. `SAMPLE_*` en `Chat.tsx`)
  antes de duplicar.
