type FoundTopicButtonProps = {
  onClick: () => void;
};

export function FoundTopicButton({ onClick }: FoundTopicButtonProps) {
  return (
    <button
      className="rounded bg-accent px-4 py-2 text-black hover:bg-accent/90"
      onClick={onClick}
    >
      I Found a Topic
    </button>
  );
}
