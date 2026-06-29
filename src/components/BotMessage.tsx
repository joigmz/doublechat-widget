import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type BotMessageProps = {
  content: string;
  /** velocidad de escritura en ms por caracter */
  speed?: number;
  /** si es false, muestra el texto completo sin animar */
  animate?: boolean;
  /** se llama mientras se va escribiendo (para hacer auto-scroll) */
  onTyping?: () => void;
};

export default function BotMessage({
  content,
  speed = 18,
  animate = true,
  onTyping,
}: BotMessageProps) {
  const [displayed, setDisplayed] = useState(animate ? '' : content);

  useEffect(() => {
    if (!animate) {
      setDisplayed(content);
      return;
    }

    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setDisplayed(content.slice(0, i));
      onTyping?.();
      if (i >= content.length) clearInterval(interval);
    }, speed);

    return () => clearInterval(interval);
  }, [content, speed, animate, onTyping]);

  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] space-y-2 break-words text-sm leading-relaxed text-foreground">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => <p className="my-0">{children}</p>,
            ul: ({ children }) => (
              <ul className="my-0 list-disc space-y-1 pl-4">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="my-0 list-decimal space-y-1 pl-4">{children}</ol>
            ),
            li: ({ children }) => (
              <li className="marker:text-muted-foreground">{children}</li>
            ),
            a: ({ children, href }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-chat-accent underline underline-offset-2"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold">{children}</strong>
            ),
            code: ({ children }) => (
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                {children}
              </code>
            ),
            pre: ({ children }) => (
              <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">
                {children}
              </pre>
            ),
            h1: ({ children }) => (
              <h1 className="text-base font-semibold">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-sm font-semibold">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-sm font-semibold">{children}</h3>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-border pl-3 text-muted-foreground">
                {children}
              </blockquote>
            ),
          }}
        >
          {displayed}
        </ReactMarkdown>
      </div>
    </div>
  );
}
