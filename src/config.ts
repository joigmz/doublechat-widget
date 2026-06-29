import type { DoubleChatOptions } from './embed';

// La URL base del servicio de configuración se inyecta en build (Vite la
// reemplaza estáticamente). Configúrala en `.env` con VITE_CONFIG_BASE_URL.
const CONFIG_BASE_URL = import.meta.env.VITE_CONFIG_BASE_URL as string | undefined;

// Lo que el endpoint remoto puede devolver. Mismo shape que las opciones de
// init, pero sin `id` (ya se usó para pedir la config).
export type RemoteConfig = Omit<DoubleChatOptions, 'id'>;

/**
 * Pide la configuración inicial del widget (colores, typing steps, tamaño)
 * para un `id` dado. Devuelve `null` si no hay URL configurada o si falla la
 * petición; en ese caso el widget cae a sus valores por defecto.
 */
export async function fetchRemoteConfig(id: string): Promise<RemoteConfig | null> {
  if (!CONFIG_BASE_URL) {
    console.warn(
      '[DoubleChat] VITE_CONFIG_BASE_URL no está definida; se omite la carga remota de configuración.'
    );
    return null;
  }

  try {
    const base = CONFIG_BASE_URL.replace(/\/+$/, '');
    const url = `${base}/${encodeURIComponent(id)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as RemoteConfig;
  } catch (err) {
    console.error(`[DoubleChat] No se pudo cargar la configuración para id="${id}":`, err);
    return null;
  }
}
