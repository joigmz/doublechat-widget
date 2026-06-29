import { createRoot } from 'react-dom/client';
import Chat from './Chat';
import type { TypingStep } from './components/TypingIndicator';
import { fetchRemoteConfig } from './config';
// La CSS se importa como string y se inyecta dentro del Shadow DOM,
// así los estilos del widget no se mezclan con los de la app anfitriona.
import css from './styles.css?inline';

const MOUNT_ID = 'doublechat-root';

export type DoubleChatOptions = {
  /** Id de la instancia: rescata la configuración remota (colores, typing, tamaño). */
  id?: string;
  /** Color de acento (cualquier color CSS válido). Sobreescribe el verde por defecto. */
  accent?: string;
  /** Color de fondo del panel (cualquier color CSS válido). Sobreescribe el default. */
  background?: string;
  /** Color del texto del panel (cualquier color CSS válido). Sobreescribe el default. */
  foreground?: string;
  /** Tamaño inicial del panel: 'default' (flotante) o 'xl' (alto completo, más ancho). */
  size?: 'default' | 'xl';
  /** Pasos rotativos (icono + texto, estilo "ads") que se muestran mientras el bot responde. */
  typingSteps?: TypingStep[];
};

// Se captura al evaluar el bundle: `document.currentScript` solo es válido
// durante la ejecución síncrona del script, no dentro de callbacks posteriores.
const scriptEl = document.currentScript as HTMLScriptElement | null;

// Opciones tomadas de los atributos data-* del <script> (para el auto-inicio).
// Ej: <script src="/doublechat.js" data-id="abc" data-size="xl"></script>
function optionsFromScript(): DoubleChatOptions {
  const ds = scriptEl?.dataset;
  if (!ds) return {};
  const opts: DoubleChatOptions = {};
  if (ds.id) opts.id = ds.id;
  if (ds.accent) opts.accent = ds.accent;
  if (ds.size === 'default' || ds.size === 'xl') opts.size = ds.size;
  return opts;
}

async function init(options: DoubleChatOptions = {}) {
  if (document.getElementById(MOUNT_ID)) return;

  // Si hay `id`, se rescata la configuración remota. Las opciones pasadas a
  // mano tienen prioridad sobre lo que devuelva el servidor.
  let config = options;
  if (options.id) {
    const remote = await fetchRemoteConfig(options.id);
    if (remote) config = { ...remote, ...options };
  }

  const host = document.createElement('div');
  host.id = MOUNT_ID;
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = css;
  shadow.appendChild(style);

  const app = document.createElement('div');
  if (config.accent) {
    app.style.setProperty('--color-chat-accent', config.accent);
  }
  if (config.background) {
    app.style.setProperty('--color-background', config.background);
  }
  if (config.foreground) {
    app.style.setProperty('--color-foreground', config.foreground);
  }
  shadow.appendChild(app);

  createRoot(app).render(
    <Chat defaultSize={config.size} typingSteps={config.typingSteps} />
  );
}

declare global {
  interface Window {
    DoubleChat?: { init: (options?: DoubleChatOptions) => void };
  }
}

window.DoubleChat = { init };

// Auto-inicio al cargar el script (se puede evitar y llamar DoubleChat.init() manualmente).
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(optionsFromScript()));
} else {
  init(optionsFromScript());
}
