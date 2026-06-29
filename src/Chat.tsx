import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, MessageCircle, Minimize2, X } from 'lucide-react';
import UserMessage from './components/UserMessage';
import BotMessage from './components/BotMessage';
import TypingIndicator, { type TypingStep } from './components/TypingIndicator';
import ChatInput from './components/ChatInput';
import ChoiceButtons from './components/ChoiceButtons';
import MediaMessage from './components/MediaMessage';
import Carousel from './components/Carousel';
import type { CarouselCard, Choice, Media, Message } from './types';

// Datos de ejemplo reutilizados por la respuesta simulada y por los triggers globales.
const SAMPLE_CHOICES: Choice[] = [
  { label: 'Ver productos', value: 'ver productos' },
  { label: 'Ver una imagen', value: 'ver imagen' },
  { label: 'Nada, gracias' },
];

const SAMPLE_CARDS: CarouselCard[] = [
  {
    id: '1',
    title: 'Cuenta de ahorro',
    description: 'Rentabiliza tu dinero sin riesgo.',
    imageUrl: 'https://picsum.photos/seed/ahorro/400/300',
    action: { label: 'Más info', value: 'info ahorro' },
  },
  {
    id: '2',
    title: 'Tarjeta de crédito',
    description: 'Cuotas sin interés en comercios.',
    imageUrl: 'https://picsum.photos/seed/tarjeta/400/300',
    action: { label: 'Solicitar', value: 'solicitar tarjeta' },
  },
  {
    id: '3',
    title: 'Inversión',
    description: 'Fondos diversificados a tu medida.',
    imageUrl: 'https://picsum.photos/seed/inversion/400/300',
    action: { label: 'Ver fondos', value: 'ver fondos' },
  },
];

const SAMPLE_MEDIA: Media = {
  kind: 'image',
  url: 'https://picsum.photos/seed/komu/600/360',
  alt: 'Imagen de ejemplo',
};

export type ChatTriggerApi = {
  open: () => void;
  close: () => void;
  trigger: {
    text: (content: string) => void;
    choices: (choices?: Choice[], content?: string) => void;
    media: (media?: Media, content?: string) => void;
    carousel: (cards?: CarouselCard[], content?: string) => void;
    /** alias de `carousel` */
    carrousel: (cards?: CarouselCard[], content?: string) => void;
  };
};

declare global {
  interface Window {
    __chat?: ChatTriggerApi;
  }
}

export type ChatSize = 'default' | 'xl';

type ChatProps = {
  /** tamaño inicial del panel */
  defaultSize?: ChatSize;
  /** pasos rotativos (icono + texto, estilo "ads") mientras el bot responde */
  typingSteps?: TypingStep[];
};

export default function Chat({ defaultSize = 'default', typingSteps }: ChatProps) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<ChatSize>(defaultSize);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (open) scrollToBottom();
  }, [messages, isTyping, open, scrollToBottom]);

  const pushBot = useCallback((message: Message, delay = 15000) => {
    if (delay <= 0) {
      setMessages((prev) => [...prev, message]);
      return;
    }
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, message]);
    }, delay);
  }, []);

  // Respuesta simulada según el texto. Luego se conecta al backend.
  const respondTo = useCallback(
    (text: string) => {
      const normalized = text.trim().toLowerCase();

      if (normalized.includes('producto') || normalized.includes('carrusel')) {
        pushBot({
          id: crypto.randomUUID(),
          role: 'bot',
          type: 'carousel',
          content: 'Estos son algunos productos que te pueden servir:',
          cards: SAMPLE_CARDS,
        });
        return;
      }

      if (
        normalized.includes('imagen') ||
        normalized.includes('foto') ||
        normalized.includes('media')
      ) {
        pushBot({
          id: crypto.randomUUID(),
          role: 'bot',
          type: 'media',
          content: 'Aquí tienes una imagen de ejemplo:',
          media: SAMPLE_MEDIA,
        });
        return;
      }

      // Por defecto: texto en **markdown** + botones de opción.
      pushBot({
        id: crypto.randomUUID(),
        role: 'bot',
        type: 'choices',
        content: `Recibí: **${text}**\n\n¿Qué quieres ver a continuación?`,
        choices: SAMPLE_CHOICES,
      });
    },
    [pushBot]
  );

  const handleSend = useCallback(
    (text: string) => {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'user', type: 'text', content: text },
      ]);
      respondTo(text);
    },
    [respondTo]
  );

  // Click en un botón de opción o acción de tarjeta: se comporta como enviar ese texto.
  const handleAction = useCallback(
    (value: string, label: string) => {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'user', type: 'text', content: label },
      ]);
      respondTo(value);
    },
    [respondTo]
  );

  // API global para disparar elementos por trigger desde la app anfitriona o la consola.
  // Ej: window.__chat.trigger.carousel()  /  window.__chat.trigger.choices()
  useEffect(() => {
    window.__chat = {
      open: () => setOpen(true),
      close: () => setOpen(false),
      trigger: {
        text: (content) => {
          setOpen(true);
          pushBot(
            { id: crypto.randomUUID(), role: 'bot', type: 'text', content },
            0
          );
        },
        choices: (choices = SAMPLE_CHOICES, content) => {
          setOpen(true);
          pushBot(
            { id: crypto.randomUUID(), role: 'bot', type: 'choices', content, choices },
            0
          );
        },
        media: (media = SAMPLE_MEDIA, content) => {
          setOpen(true);
          pushBot(
            { id: crypto.randomUUID(), role: 'bot', type: 'media', media, content },
            0
          );
        },
        carousel: (cards = SAMPLE_CARDS, content) => {
          setOpen(true);
          pushBot(
            { id: crypto.randomUUID(), role: 'bot', type: 'carousel', cards, content },
            0
          );
        },
        carrousel: (cards = SAMPLE_CARDS, content) => {
          window.__chat?.trigger.carousel(cards, content);
        },
      },
    };
    return () => {
      delete window.__chat;
    };
  }, [pushBot]);

  const renderMessage = (m: Message) => {
    switch (m.type) {
      case 'text':
        return m.role === 'user' ? (
          <UserMessage key={m.id} content={m.content} />
        ) : (
          <BotMessage key={m.id} content={m.content} onTyping={scrollToBottom} />
        );
      case 'media':
        return (
          <div key={m.id} className="space-y-2">
            {m.content && (
              <BotMessage content={m.content} animate={false} />
            )}
            <MediaMessage media={m.media} align={m.role === 'user' ? 'end' : 'start'} />
          </div>
        );
      case 'choices':
        return (
          <div key={m.id} className="space-y-1">
            {m.content && (
              <BotMessage content={m.content} onTyping={scrollToBottom} />
            )}
            <ChoiceButtons
              choices={m.choices}
              onSelect={handleAction}
              disabled={isTyping}
            />
          </div>
        );
      case 'carousel':
        return (
          <div key={m.id} className="space-y-2">
            {m.content && (
              <BotMessage content={m.content} onTyping={scrollToBottom} />
            )}
            <Carousel cards={m.cards} onAction={handleAction} disabled={isTyping} />
          </div>
        );
    }
  };

  return (
    <>
      {/* Panel flotante (se mantiene montado para no re-animar los mensajes) */}
      <div
        className={`fixed z-[2147483646] flex flex-col rounded-2xl border bg-background text-foreground shadow-xl ${
          size === 'xl'
            ? 'right-4 top-4 bottom-4 w-[min(560px,calc(100vw-2rem))]'
            : 'bottom-24 right-6 h-[min(600px,calc(100vh-8rem))] w-[min(380px,calc(100vw-3rem))]'
        } ${open ? '' : 'hidden'}`}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold">Asistente</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSize((s) => (s === 'xl' ? 'default' : 'xl'))}
              className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={size === 'xl' ? 'Reducir' : 'Ampliar'}
            >
              {size === 'xl' ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Cerrar chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {messages.length === 0 && !isTyping && (
            <p className="text-center text-sm text-muted-foreground">
              ¿En qué puedo ayudarte?
            </p>
          )}
          {messages.map(renderMessage)}
          {isTyping && <TypingIndicator steps={typingSteps} />}
          <div ref={bottomRef} />
        </div>

        <div className="px-3 pb-2 pt-1">
          <ChatInput onSend={handleSend} />
          <p className="pt-1.5 text-center text-[10px] text-muted-foreground">
            Tecnología desarrollada por{' '}
            <span className="font-semibold text-chat-accent">DoubleChat</span>
          </p>
        </div>
      </div>

      {/* Orbe tipo "DJ": anillo blob con estelas; gira mientras el bot escribe */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        data-active={isTyping ? 'true' : undefined}
        className={`group fixed bottom-6 right-6 z-[2147483647] h-14 w-14 cursor-pointer items-center justify-center rounded-full ${
          open && size === 'xl' ? 'hidden' : 'flex'
        }`}
        aria-label={open ? 'Cerrar chat' : 'Abrir chat'}
      >
        {/* Estela trasera */}
        <span className="pointer-events-none absolute inset-0 rounded-[38%_62%_63%_37%/41%_44%_56%_59%] border-[5px] border-chat-accent/30 [animation:spin_3.6s_linear_infinite] [animation-play-state:paused] group-data-[active=true]:[animation-play-state:running]" />
        {/* Estela media */}
        <span className="pointer-events-none absolute inset-0 rounded-[63%_37%_38%_62%/56%_59%_41%_44%] border-[5px] border-chat-accent/60 [animation:spin_2.6s_linear_infinite_reverse] [animation-play-state:paused] group-data-[active=true]:[animation-play-state:running]" />
        {/* Anillo principal */}
        <span className="pointer-events-none absolute inset-0 rounded-[58%_42%_45%_55%/48%_52%_48%_52%] border-[5px] border-chat-accent [animation:spin_1.6s_linear_infinite] [animation-play-state:paused] group-data-[active=true]:[animation-play-state:running]" />

        {open ? (
          <X className="relative h-5 w-5 text-chat-accent" />
        ) : (
          <MessageCircle
            className="relative h-5 w-5 text-chat-accent"
            strokeWidth={1.25}
          />
        )}
      </button>
    </>
  );
}
