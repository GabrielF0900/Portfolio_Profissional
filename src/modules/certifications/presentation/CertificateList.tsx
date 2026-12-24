import { useEffect, useRef, type MouseEvent } from "react";
import type { Certification } from "../domain/certification";

interface CertificateListProps {
  certificates: readonly Certification[];
  /** Destaca o cartão correspondente na cena. */
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
}

const YEAR_LENGTH = 4;

/** Lista rolável dos certificados que orbitam o telescópio. */
export function CertificateList(props: CertificateListProps) {
  const { certificates, onFocusDetail, onOpenDetail } = props;
  const list = useRef<HTMLUListElement>(null);

  /* rolar ou deslizar dentro da lista não muda de parada */
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const keepInsideList = (event: Event) => {
      if (element.scrollHeight > element.clientHeight + 4) event.stopPropagation();
    };
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    element.addEventListener("wheel", keepInsideList, options);
    element.addEventListener("pointerdown", keepInsideList, options);
    return () => listeners.abort();
  }, []);

  return (
    <ul
      ref={list}
      aria-label="Demais certificados"
      className="-mr-3 max-h-[min(54vh,470px)] touch-pan-y overflow-auto pr-3 [scrollbar-color:rgb(150_200_255/0.5)_transparent] [scrollbar-width:thin] narrow:max-h-[208px]"
    >
      {certificates.map(({ slug, title, issuer, dateLabel }) => (
        <li key={slug} className="border-t border-mist/15 first:border-0">
          <button
            type="button"
            aria-label={`${title}, ${issuer}: abrir`}
            className="flex min-h-7 w-full items-baseline justify-between gap-3.5 rounded-lg px-1.5 py-[3px] text-left text-[15px] leading-[1.3] text-white hover:bg-[#78aaff]/20 focus-visible:bg-[#78aaff]/20 narrow:min-h-11 narrow:items-center low:min-h-[25px] low:py-0.5 low:text-[14.5px]"
            onPointerEnter={() => onFocusDetail(slug)}
            onPointerLeave={() => onFocusDetail(null)}
            onFocus={({ currentTarget }) => {
              if (currentTarget.matches(":focus-visible")) onFocusDetail(slug);
            }}
            onBlur={() => onFocusDetail(null)}
            onClick={(event) => onOpenDetail(slug, event)}
          >
            <span className="font-semibold">{title}</span>
            <span className="whitespace-nowrap text-[13.5px] text-ice">
              {issuer}, {dateLabel.slice(-YEAR_LENGTH)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
