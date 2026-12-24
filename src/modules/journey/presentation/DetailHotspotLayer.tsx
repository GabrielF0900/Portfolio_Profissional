import { useRef, type MouseEvent, type MutableRefObject, type PointerEvent } from "react";
import type { SceneDetail } from "@/shared/ui/scene-detail";

interface DetailHotspotLayerProps {
  details: readonly SceneDetail[];
  /** A cena usa estes botões para posicionar cada um sobre o seu objeto. */
  buttonsRef: MutableRefObject<Map<string, HTMLElement>>;
  onFocusDetail: (id: string | null) => void;
  onOpenDetail: (id: string, event: MouseEvent<HTMLElement>) => void;
}

/** Além desta distância, o gesto é um deslize para outra parada, e não um clique. */
const CLICK_TOLERANCE = 12;

/** Botões invisíveis sobre os objetos 3D, para mouse, toque e teclado. */
export function DetailHotspotLayer(props: DetailHotspotLayerProps) {
  const { details, buttonsRef, onFocusDetail, onOpenDetail } = props;
  const pressPoint = useRef({ x: 0, y: 0 });

  const rememberPress = ({ clientX: x, clientY: y }: PointerEvent) => {
    pressPoint.current = { x, y };
  };
  const openUnlessSwiping = (id: string, event: MouseEvent<HTMLElement>) => {
    const { x, y } = pressPoint.current;
    const isFromKeyboard = event.detail === 0;
    const distance = Math.hypot(event.clientX - x, event.clientY - y);
    if (isFromKeyboard || distance < CLICK_TOLERANCE) onOpenDetail(id, event);
  };

  return (
    <div>
      {details.map(({ id, label, hasButtonInText }) => (
        <button
          key={id}
          ref={(button) => {
            if (button) buttonsRef.current.set(id, button);
            else buttonsRef.current.delete(id);
          }}
          type="button"
          aria-label={label}
          tabIndex={hasButtonInText ? -1 : undefined}
          className="fixed left-0 top-0 rounded-2xl focus-visible:rounded-2xl focus-visible:outline-[3px]"
          style={{ visibility: "hidden" }}
          onPointerDown={rememberPress}
          onPointerEnter={() => onFocusDetail(id)}
          onPointerLeave={() => onFocusDetail(null)}
          onFocus={({ currentTarget }) => {
            if (currentTarget.matches(":focus-visible")) onFocusDetail(id);
          }}
          onBlur={() => onFocusDetail(null)}
          onClick={(event) => openUnlessSwiping(id, event)}
        />
      ))}
    </div>
  );
}
