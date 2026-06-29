import { useEffect, useState } from 'react';

export type TypingStep = {
  /** emoji o caracter usado como icono (opcional) */
  icon?: string;
  text: string;
};

export const DEFAULT_TYPING_STEPS: TypingStep[] = [
  { icon: '🔍', text: 'Buscando información…' },
  { icon: '📊', text: 'Analizando tus datos…' },
  { icon: '✍️', text: 'Redactando respuesta…' },
  { icon: '🧠', text: 'Pensando la mejor respuesta…' },
  { icon: '📚', text: 'Revisando tus movimientos…' },
  { icon: '💡', text: 'Conectando las ideas…' },
  { icon: '🔎', text: 'Buscando entre tus categorías…' },
  { icon: '🧮', text: 'Haciendo los cálculos…' },
  { icon: '📈', text: 'Revisando tus tendencias…' },
  { icon: '🗂️', text: 'Organizando la información…' },
  { icon: '⚙️', text: 'Procesando tu solicitud…' },
  { icon: '🔐', text: 'Validando los datos…' },
  { icon: '💬', text: 'Preparando una respuesta clara…' },
  { icon: '🪄', text: 'Afinando los detalles…' },
  { icon: '📝', text: 'Tomando algunas notas…' },
  { icon: '🎯', text: 'Enfocándome en lo importante…' },
  { icon: '🚀', text: 'Casi listo…' },
  { icon: '🤔', text: 'Considerando las opciones…' },
  { icon: '🧾', text: 'Resumiendo los números…' },
  { icon: '✨', text: 'Dándole los últimos toques…' },
];

type TypingIndicatorProps = {
  /** pasos que se muestran rotando mientras el bot responde */
  steps?: TypingStep[];
  /** ms entre cada paso */
  interval?: number;
};

export default function TypingIndicator({
  steps = DEFAULT_TYPING_STEPS,
  interval = 1800,
}: TypingIndicatorProps) {
  const [index, setIndex] = useState(() =>
    steps.length ? Math.floor(Math.random() * steps.length) : 0
  );

  useEffect(() => {
    if (steps.length <= 1) return;
    const id = setInterval(() => {
      // Elige un paso aleatorio distinto al actual.
      setIndex((prev) => {
        let next = prev;
        while (next === prev) {
          next = Math.floor(Math.random() * steps.length);
        }
        return next;
      });
    }, interval);
    return () => clearInterval(id);
  }, [steps, interval]);

  // Si no hay pasos con texto, vuelve a los puntitos animados.
  if (steps.length === 0) {
    return (
      <div className="flex justify-start">
        <div className="flex items-center gap-1 px-1 py-2">
          <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
        </div>
      </div>
    );
  }

  const step = steps[index];

  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-2 overflow-hidden px-1 py-2 text-sm text-muted-foreground">
        {/* key={index} reinicia la animación de deslizamiento en cada paso */}
        <span
          key={index}
          className="flex items-center gap-2 [animation:slide-up_0.35s_ease]"
        >
          {step.icon && <span className="text-base leading-none">{step.icon}</span>}
          <span>{step.text}</span>
        </span>
      </div>
    </div>
  );
}
