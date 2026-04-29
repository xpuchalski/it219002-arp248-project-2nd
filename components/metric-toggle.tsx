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
      className={`rounded-full px-4 py-2 text-sm font-medium ${
        isActive
          ? "bg-accent text-white shadow-sm"
          : "border border-slate-200 bg-white text-slate-700 hover:border-accent hover:text-accent"
      }`}
      onClick={() => onSelect(value)}
    >
      {label}
    </button>
  );
}
