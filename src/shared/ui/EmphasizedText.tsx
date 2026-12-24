interface EmphasizedTextProps {
  text: string;
  /** Trechos do texto que aparecem em negrito. */
  terms: readonly string[];
}

const escapeForPattern = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function EmphasizedText({ text, terms }: EmphasizedTextProps) {
  if (terms.length === 0) return text;
  const pattern = new RegExp(`(${terms.map(escapeForPattern).join("|")})`);

  return text
    .split(pattern)
    .map((part, index) =>
      terms.includes(part) ? (
        <strong key={`${index}-${part}`} className="font-bold text-white">
          {part}
        </strong>
      ) : (
        part
      ),
    );
}
