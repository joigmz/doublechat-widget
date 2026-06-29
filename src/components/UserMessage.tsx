type UserMessageProps = {
  content: string;
};

export default function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-chat-accent px-4 py-2 text-sm text-white">
        {content}
      </div>
    </div>
  );
}
