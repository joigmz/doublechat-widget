import { useState } from 'react';
import { ArrowUp } from 'lucide-react';

type ChatInputProps = {
  onSend: (message: string) => void;
  disabled?: boolean;
};

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');

  const handleSend = () => {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue('');
  };

  return (
    <div className="flex items-end gap-2 rounded-3xl border bg-background px-4 py-2 shadow-sm">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        rows={1}
        placeholder="Escribe un mensaje..."
        className="max-h-40 flex-1 resize-none bg-transparent py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-chat-accent text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Enviar"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
