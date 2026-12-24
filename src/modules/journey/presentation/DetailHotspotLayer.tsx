import { useRef, type FocusEvent, type MouseEvent, type MutableRefObject, type PointerEvent } from "react";
import { DestinationLink } from "@/shared/ui/DestinationLink";
import type { SceneDetail } from "@/shared/ui/scene-detail";

interface DetailHotspotLayerProps {
  details: readonly SceneDetail[];
  /** A cena usa estes botões para posicionar cada um sobre o seu objeto. */
  buttonsRef: MutableRefObject<Map<string, HTMLElement>>;
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
  onFollowLink: () => void;
}

/** Além desta distância, o gesto é um deslize para outra parada, e não um clique. */
const CLICK_TOLERANCE = 12;

/** Botões e links invisíveis sobre os objetos 3D, para mouse, toque e teclado. */
export function DetailHotspotLayer(props: DetailHotspotLayerProps) {
  const { details, buttonsRef, onFocusDetail, onOpenDetail, onFollowLink } = props;
  const pressPoint = useRef({ x: 0, y: 0 });

  const rememberPress = ({ clientX: x, clientY: y }: PointerEvent) => {
    pressPoint.current = { x, y };
  };
  const isSwipe = ({ detail, clientX, clientY }: MouseEvent) => {
    const { x, y } = pressPoint.current;
    const isFromKeyboard = detail === 0;
    return !isFromKeyboard && Math.hypot(clientX - x, clientY - y) >= CLICK_TOLERANCE;
  };
  const registerElement = (id: string) => (element: HTMLElement | null) => {
    if (element) buttonsRef.current.set(id, element);
    else buttonsRef.current.delete(id);
  };

  return (
    <div>
      {details.map(({ id, label, hasButtonInText, link }) => {
        const sharedProps = {
          ref: registerElement(id),
          "aria-label": label,
          tabIndex: hasButtonInText ? -1 : undefined,
          className:
            "fixed left-0 top-0 rounded-2xl focus-visible:rounded-2xl focus-visible:outline-[3px]",
          style: { visibility: "hidden" } as const,
          onPointerDown: rememberPress,
          onPointerEnter: () => onFocusDetail(id),
          onPointerLeave: () => onFocusDetail(null),
          onFocus: ({ currentTarget }: FocusEvent<HTMLElement>) => {
            if (currentTarget.matches(":focus-visible")) onFocusDetail(id);
          },
          onBlur: () => onFocusDetail(null),
        };
        if (!link) {
          return (
            <button
              key={id}
              type="button"
              {...sharedProps}
              onClick={(event) => {
                if (!isSwipe(event)) onOpenDetail(id, event);
              }}
            />
          );
        }
        return (
          <DestinationLink
            key={id}
            link={link}
            draggable={false}
            {...sharedProps}
            onClick={(event) => {
              if (isSwipe(event)) event.preventDefault();
              else onFollowLink();
            }}
          />
        );
      })}
    </div>
  );
}
