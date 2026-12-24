interface HighlightedListProps {
  items: readonly string[];
  className?: string;
}

/** Lista com um ponto de luz antes de cada item. */
export function HighlightedList({ items, className = "" }: HighlightedListProps) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li
          key={item}
          className="relative py-1 pl-[26px] text-[#e6eeff] before:absolute before:left-0.5 before:top-[0.77em] before:size-2 before:rounded-full before:bg-amber before:shadow-[0_0_14px_#ff9a4d] narrow:py-[3px] narrow:pl-[22px] narrow:before:top-[0.65em]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
