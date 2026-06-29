import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CarouselCard, Choice } from '../types';

type CarouselProps = {
  cards: CarouselCard[];
  onAction: (value: string, label: string) => void;
  disabled?: boolean;
};

export default function Carousel({ cards, onAction, disabled }: CarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    // ancho de tarjeta (208) + gap (12)
    scrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cards.map((card) => (
          <div
            key={card.id}
            className="flex w-52 shrink-0 snap-start flex-col overflow-hidden rounded-xl border bg-background"
          >
            {card.imageUrl && (
              <img
                src={card.imageUrl}
                alt={card.title}
                className="h-28 w-full object-cover"
                loading="lazy"
              />
            )}
            <div className="flex flex-1 flex-col gap-1 p-3">
              <p className="text-sm font-semibold text-foreground">{card.title}</p>
              {card.description && (
                <p className="text-xs text-muted-foreground">{card.description}</p>
              )}
              {card.action && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    const action = card.action as Choice;
                    onAction(action.value ?? action.label, action.label);
                  }}
                  className="mt-auto cursor-pointer rounded-full bg-chat-accent px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {card.action.label}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Flechas de navegación */}
      <button
        type="button"
        aria-label="Anterior"
        onClick={() => scrollBy(-1)}
        className="absolute left-1 top-[68px] flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-md transition-colors hover:bg-muted"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Siguiente"
        onClick={() => scrollBy(1)}
        className="absolute right-1 top-[68px] flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-md transition-colors hover:bg-muted"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
