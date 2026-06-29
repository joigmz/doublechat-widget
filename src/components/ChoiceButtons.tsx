import type { Choice } from '../types';

type ChoiceButtonsProps = {
  choices: Choice[];
  onSelect: (value: string, label: string) => void;
  disabled?: boolean;
};

export default function ChoiceButtons({
  choices,
  onSelect,
  disabled,
}: ChoiceButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      {choices.map((choice) => (
        <button
          key={choice.label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(choice.value ?? choice.label, choice.label)}
          className="cursor-pointer rounded-full border border-chat-accent px-3 py-1.5 text-xs font-medium text-chat-accent transition-colors hover:bg-chat-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
