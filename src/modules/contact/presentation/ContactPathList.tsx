import { DestinationLink } from "@/shared/ui/DestinationLink";
import { contactPaths } from "../contact-paths";

interface ContactPathListProps {
  /** Destaca na cena o objeto do caminho apontado. */
  onFocusDetail: (id: string | null) => void;
  onFollowLink: () => void;
}

/** Os quatro caminhos de contato, com os mesmos destinos dos objetos da cena. */
export function ContactPathList({ onFocusDetail, onFollowLink }: ContactPathListProps) {
  return (
    <ul>
      {contactPaths.map(({ id, name, value, action, link }) => (
        <li key={id} className="border-t border-mist/20">
          <DestinationLink
            link={link}
            aria-label={action}
            className="group -mx-3.5 grid min-h-[50px] grid-cols-[92px_1fr] items-center rounded-xl px-3.5 py-1 text-white transition-colors duration-200 hover:bg-[#78aaff]/20 focus-visible:bg-[#78aaff]/20 low:min-h-11"
            onPointerEnter={() => onFocusDetail(id)}
            onPointerLeave={() => onFocusDetail(null)}
            onFocus={() => onFocusDetail(id)}
            onBlur={() => onFocusDetail(null)}
            onClick={onFollowLink}
          >
            <span className="font-semibold text-apricot">{name}</span>
            <span className="font-semibold underline decoration-mist/55 underline-offset-[5px] [overflow-wrap:anywhere] group-hover:text-amber">
              {value}
            </span>
          </DestinationLink>
        </li>
      ))}
    </ul>
  );
}
