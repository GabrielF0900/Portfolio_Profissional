interface TagListProps {
  label: string;
  items: readonly string[];
  className?: string;
}

export function TagList({ label, items, className = "" }: TagListProps) {
  if (items.length === 0) return null;

  return (
    <ul
      aria-label={label}
      className={`flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-semibold text-ice ${className}`}
    >
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
