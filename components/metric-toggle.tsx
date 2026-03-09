type MetricToggleProps<T extends string> = {
  value: T;
  currentValue: T;
  label: string;
  onSelect: (value: T) => void;
};

export function MetricToggle<T extends string>({
  value,
  currentValue,
  label,
  onSelect,
}: MetricToggleProps<T>) {
  const isActive = currentValue === value;

  return (
    <button
      className={`rounded px-3 py-1 text-sm ${
        isActive ? "bg-accent text-black" : "border border-accent text-accent"
      }`}
      onClick={() => onSelect(value)}
    >
      {label}
    </button>
  );
}
