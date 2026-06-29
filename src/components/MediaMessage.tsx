import type { Media } from '../types';

type MediaMessageProps = {
  media: Media;
  align?: 'start' | 'end';
};

export default function MediaMessage({ media, align = 'start' }: MediaMessageProps) {
  return (
    <div className={`flex ${align === 'end' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`overflow-hidden rounded-2xl border bg-muted ${
          align === 'end' ? 'max-w-[80%]' : 'w-full'
        }`}
      >
        {media.kind === 'image' ? (
          <img
            src={media.url}
            alt={media.alt ?? ''}
            className="block h-auto w-full object-cover"
            loading="lazy"
          />
        ) : (
          <video
            src={media.url}
            controls
            className="block h-auto w-full"
            preload="metadata"
          />
        )}
      </div>
    </div>
  );
}
