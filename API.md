# DoubleChat — API

Widget de chat embebible. Se compila a un único `doublechat.js` que se carga con
un `<script>` y se monta dentro de un **Shadow DOM** (estilos aislados de la
página anfitriona).

---

## 1. Cargar el widget

```html
<script src="/doublechat.js"></script>
```

Se auto-inicializa al cargar. El orbe flotante aparece abajo a la derecha.

---

## 2. API de inicialización — `window.DoubleChat`

Disponible apenas se carga el script.

### `DoubleChat.init(options?)`

Monta el widget manualmente. Útil si quieres controlar cuándo aparece o pasar
opciones. (Si el script ya se auto-inicializó, esta llamada no hace nada: solo
monta una instancia.)

| Opción   | Tipo                  | Descripción                                                                 |
| -------- | --------------------- | -------------------------------------------------------------------------- |
| `id`          | `string`              | Id de la instancia. Rescata la configuración remota (ver §2.1).            |
| `accent`      | `string`              | Color de acento (cualquier color CSS). Reemplaza el verde base.            |
| `background`  | `string`              | Color de fondo del panel (cualquier color CSS). Reemplaza el default.      |
| `foreground`  | `string`              | Color del texto del panel (cualquier color CSS). Reemplaza el default.     |
| `size`        | `'default' \| 'xl'`   | Tamaño inicial del panel. `xl` abarca el alto completo y es más ancho.     |
| `typingSteps` | `TypingStep[]`        | Pasos rotativos (icono + texto, estilo "ads") mientras el bot responde.    |

```js
DoubleChat.init({
  accent: '#2f8f6b',
  background: '#ffffff',
  size: 'xl',
  typingSteps: [
    { icon: '🔍', text: 'Buscando información…' },
    { icon: '📊', text: 'Analizando tus datos…' },
    { icon: '✍️', text: 'Redactando respuesta…' },
  ],
});
```

```ts
type TypingStep = {
  icon?: string; // emoji o caracter usado como icono
  text: string;
};
```

Si no pasas `typingSteps`, se usa una secuencia por defecto. Con un arreglo vacío
(`[]`) vuelve a los puntitos animados clásicos.

El usuario también puede alternar entre tamaños con el botón de ampliar/reducir
del header del chat.

### 2.1 Configuración remota por `id`

Si pasas un `id`, el widget pide su configuración inicial (colores, typing
steps, tamaño) a un servicio externo antes de montarse:

```
GET ${VITE_CONFIG_BASE_URL}/${id}
```

`VITE_CONFIG_BASE_URL` se define en `.env` (ver `.env.example`) y se inyecta en
el bundle al compilar. El endpoint debe devolver un JSON con la forma
`RemoteConfig` (las mismas claves de `init` salvo `id`):

```jsonc
{
  "accent": "#2f8f6b",
  "background": "#ffffff",
  "foreground": "#18181b",
  "size": "default",
  "typingSteps": [{ "icon": "🔍", "text": "Buscando…" }]
}
```

Las opciones pasadas a mano en `init` tienen **prioridad** sobre lo que devuelva
el servidor. Si la URL no está configurada o la petición falla, el widget cae a
sus valores por defecto (se registra un aviso en consola).

En el auto-inicio puedes pasar el `id` (y `accent`/`size`) como atributos
`data-*` del `<script>`:

```html
<script src="/doublechat.js" data-id="abc123"></script>
```

---

## 3. API de control — `window.__chat`

Disponible una vez que el widget está **montado** (tras `init` o auto-init).
Permite abrir/cerrar el panel e inyectar mensajes enriquecidos por trigger,
desde la consola o desde tu app anfitriona.

### Control del panel

```js
__chat.open();   // abre el panel
__chat.close();  // cierra el panel
```

### Triggers de mensajes — `__chat.trigger.*`

Cada trigger **abre el chat** y agrega un mensaje del bot al instante. Si no pasas
datos, usa contenido de ejemplo. Todos aceptan un `content` opcional (texto en
**markdown**) que se muestra encima del elemento.

| Método                          | Firma                                                     |
| ------------------------------- | -------------------------------------------------------- |
| `text(content)`                 | `(content: string) => void`                              |
| `choices(choices?, content?)`   | `(choices?: Choice[], content?: string) => void`         |
| `media(media?, content?)`       | `(media?: Media, content?: string) => void`              |
| `carousel(cards?, content?)`    | `(cards?: CarouselCard[], content?: string) => void`     |
| `carrousel(cards?, content?)`   | alias de `carousel`                                       |

#### Ejemplos rápidos (datos de demo)

```js
__chat.trigger.text('Hola **mundo** en markdown');
__chat.trigger.choices();
__chat.trigger.media();
__chat.trigger.carousel();
```

#### Ejemplos con datos propios

```js
// Botones de opción
__chat.trigger.choices(
  [
    { label: 'Sí', value: 'si' },
    { label: 'No', value: 'no' },
  ],
  '¿Confirmas la operación?'
);

// Media (imagen o video)
__chat.trigger.media(
  { kind: 'video', url: 'https://example.com/clip.mp4' },
  'Mira este video:'
);

// Carrusel de tarjetas
__chat.trigger.carousel(
  [
    {
      id: '1',
      title: 'Cuenta de ahorro',
      description: 'Rentabiliza tu dinero sin riesgo.',
      imageUrl: 'https://picsum.photos/seed/ahorro/400/300',
      action: { label: 'Más info', value: 'info ahorro' },
    },
  ],
  'Estos productos te pueden servir:'
);
```

Al hacer click en un botón de opción o en la acción de una tarjeta, el texto se
envía como mensaje del usuario y dispara la respuesta correspondiente.

---

## 4. Tipos

```ts
type Choice = {
  label: string;
  value?: string; // valor enviado al seleccionar (default: label)
};

type Media = {
  kind: 'image' | 'video';
  url: string;
  alt?: string;
};

type CarouselCard = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  action?: Choice; // botón opcional (anclado abajo en la tarjeta)
};

type Message =
  | { id: string; role: 'user' | 'bot'; type: 'text'; content: string }
  | { id: string; role: 'bot'; type: 'choices'; content?: string; choices: Choice[] }
  | { id: string; role: 'user' | 'bot'; type: 'media'; media: Media; content?: string }
  | { id: string; role: 'bot'; type: 'carousel'; content?: string; cards: CarouselCard[] };
```

---

## 5. Tipos globales (TypeScript)

Si consumes la API desde TS, puedes declarar:

```ts
declare global {
  interface Window {
    DoubleChat?: {
      init: (options?: {
        id?: string;
        accent?: string;
        background?: string;
        foreground?: string;
        size?: 'default' | 'xl';
        typingSteps?: { icon?: string; text: string }[];
      }) => void;
    };
    __chat?: {
      open: () => void;
      close: () => void;
      trigger: {
        text: (content: string) => void;
        choices: (choices?: Choice[], content?: string) => void;
        media: (media?: Media, content?: string) => void;
        carousel: (cards?: CarouselCard[], content?: string) => void;
        carrousel: (cards?: CarouselCard[], content?: string) => void;
      };
    };
  }
}
```

---

## 6. Build

```bash
bun install
bun run dev          # demo en http://localhost:5173
bun run build        # genera dist/doublechat.js
bun run build:embed  # build + copia a ../frontend/public/doublechat.js
```
