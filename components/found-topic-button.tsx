type FoundTopicButtonProps = {
  onClick: () => void;
};

export function FoundTopicButton({ onClick }: FoundTopicButtonProps) {
  return (
    <button
      className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-cyan-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-200"
      onClick={onClick}
    >
      I Found a Topic
    </button>
  );
}
