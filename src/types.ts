export type Choice = {
  label: string;
  /** valor que se envía al seleccionar (si se omite, se usa label) */
  value?: string;
};

export type Media = {
  kind: 'image' | 'video';
  url: string;
  alt?: string;
};

export type CarouselCard = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  /** botón opcional dentro de la tarjeta */
  action?: Choice;
};

export type Message =
  | { id: string; role: 'user' | 'bot'; type: 'text'; content: string }
  | { id: string; role: 'bot'; type: 'choices'; content?: string; choices: Choice[] }
  | { id: string; role: 'user' | 'bot'; type: 'media'; media: Media; content?: string }
  | { id: string; role: 'bot'; type: 'carousel'; content?: string; cards: CarouselCard[] };
