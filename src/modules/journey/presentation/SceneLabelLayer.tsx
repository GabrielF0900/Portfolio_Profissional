import { forwardRef, useImperativeHandle, useRef } from "react";
import type { SceneLabelElements } from "./scene/SceneLabels";

const labelClassName =
  "absolute left-0 top-0 whitespace-nowrap text-[15px] font-semibold text-shadow-dark opacity-0 transition-opacity duration-500 narrow:text-sm";

/** Nomes que acompanham os objetos 3D. A cena posiciona cada um a cada quadro. */
export const SceneLabelLayer = forwardRef<SceneLabelElements>(function SceneLabelLayer(_, ref) {
  const location = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  const magneticField = useRef<HTMLDivElement>(null);
  const station = useRef<HTMLDivElement>(null);
  const eventHorizon = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    location: location.current!,
    moon: moon.current!,
    sun: sun.current!,
    magneticField: magneticField.current!,
    station: station.current!,
    eventHorizon: eventHorizon.current!,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div ref={location} className={labelClassName}>
        <span className="absolute -top-11 left-6 font-display font-normal narrow:left-auto narrow:right-5" />
      </div>
      <div ref={moon} className={labelClassName} />
      <div ref={sun} className={labelClassName} />
      <div ref={magneticField} className={labelClassName}>
        Campo magnético da Terra
      </div>
      <div ref={station} className={labelClassName}>
        Estação Espacial Internacional
      </div>
      <div ref={eventHorizon} className={labelClassName}>
        Horizonte de eventos
      </div>
    </div>
  );
});
