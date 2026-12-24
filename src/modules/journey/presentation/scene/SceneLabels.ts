import type { Vector3 } from "three";
import type { SpaceScene } from "@/modules/space/scene";
import { clamp } from "@/shared/math/interpolation";
import type { FrameContext, Viewport } from "@/shared/three/frame-context";

export interface SceneLabelElements {
  location: HTMLElement;
  moon: HTMLElement;
  sun: HTMLElement;
  magneticField: HTMLElement;
  station: HTMLElement;
  eventHorizon: HTMLElement;
}

export interface VisibleLabels {
  showsStation: boolean;
  /** Ponto da sombra do buraco negro na tela, ou null longe dele. */
  eventHorizon: Readonly<ScreenPoint> | null;
}

interface ScreenPoint {
  x: number;
  y: number;
}

const EDGE_MARGIN = 10;
/** Espaço do indicador de seções, na borda direita das telas largas. */
const RAIL_WIDTH = 104;

/** Nome da cidade marcada no planeta. */
export interface LocationLabel {
  name: string;
  /** Ao lado do ponto de luz ou longe da rota que sai dele. */
  position: "beside-marker" | "below-route";
}

function placeLabel(
  element: HTMLElement,
  { x, y }: ScreenPoint,
  viewport: Viewport,
  offsetY = 0,
): void {
  const halfWidth = element.offsetWidth / 2 + EDGE_MARGIN;
  const railWidth = viewport.isNarrow ? 0 : RAIL_WIDTH;
  const left = clamp(
    ((x + 1) * viewport.width) / 2,
    halfWidth,
    viewport.width - halfWidth - railWidth,
  );
  const top = ((1 - y) * viewport.height) / 2 + offsetY;
  element.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translateX(-50%)`;
}

function setVisible(element: HTMLElement, isVisible: boolean): void {
  element.style.opacity = isVisible ? "1" : "0";
}

function setText(element: HTMLElement, text: string): void {
  if (text && element.textContent !== text) element.textContent = text;
}

/** Mantém os nomes dos astros e lugares presos aos objetos da cena. */
export class SceneLabels {
  constructor(
    private readonly elements: SceneLabelElements,
    private readonly space: SpaceScene,
  ) {}

  update(
    frame: FrameContext,
    locationLabel: LocationLabel | null,
    { showsStation, eventHorizon }: VisibleLabels,
  ): void {
    this.updateLocation(frame, locationLabel);
    this.updateMoon(frame.viewport);
    this.updateMagneticField(frame);
    this.updateStation(frame, showsStation);
    setVisible(this.elements.eventHorizon, eventHorizon !== null);
    if (eventHorizon) placeLabel(this.elements.eventHorizon, eventHorizon, frame.viewport, -12);
  }

  hideAll(): void {
    Object.values(this.elements).forEach((element) => setVisible(element, false));
  }

  private updateLocation({ camera, viewport }: FrameContext, label: LocationLabel | null): void {
    const { location } = this.elements;
    setVisible(location, label !== null);
    if (!label) return;
    setText(location.firstElementChild as HTMLElement, label.name);
    const offset =
      label.position === "below-route" ? { x: -70, y: viewport.height * 0.115 } : { x: 0, y: 0 };
    const position: Vector3 = this.space.marker.position.clone().project(camera);
    const left = ((position.x + 1) * viewport.width) / 2 + offset.x;
    const top = ((1 - position.y) * viewport.height) / 2 + offset.y;
    location.style.transform = `translate(${left}px, ${top}px)`;
  }

  private updateMoon(viewport: Viewport): void {
    const { moon, planets } = this.space;
    const planetDisc = planets.closePlanet;
    const anchor = planetDisc?.labelAnchor ?? moon?.labelAnchor;
    const name = planetDisc
      ? `${planetDisc.planet.name}. ${planetDisc.planet.comparison}`
      : (moon?.cycle.visibleName ?? "");
    setText(this.elements.moon, name);
    setVisible(this.elements.moon, Boolean(anchor && name));
    if (anchor) placeLabel(this.elements.moon, anchor, viewport, EDGE_MARGIN);
  }

  private updateStation({ camera, viewport }: FrameContext, isShown: boolean): void {
    const { station } = this.elements;
    /* em telas estreitas, a legenda da Lua já ocupa o espaço */
    const point = isShown && !viewport.isNarrow ? (this.space.station?.projectToScreen(camera) ?? null) : null;
    const isOnScreen = point !== null && Math.abs(point.x) < 0.94 && Math.abs(point.y) < 0.9;
    setVisible(station, isOnScreen);
    if (point) placeLabel(station, point, viewport);
  }

  private updateMagneticField({ camera, viewport }: FrameContext): void {
    const { sun, magneticField } = this.elements;
    const field = this.space.magneticField;
    setVisible(sun, field.isEstablished);
    setVisible(magneticField, field.isEstablished);
    if (!field.isEstablished) return;

    const { isNarrow } = viewport;
    placeLabel(
      magneticField,
      field.projectToScreen(camera, isNarrow ? 0.35 : 1.5, isNarrow ? -1.22 : -1.08),
      viewport,
    );
    const { screenPosition, radius } = this.space.sun;
    placeLabel(
      sun,
      { x: screenPosition.x, y: screenPosition.y - radius - (isNarrow ? 0.035 : 0.05) },
      viewport,
    );
    setText(sun, field.isErupting ? "Erupção solar" : "Sol");
  }
}
