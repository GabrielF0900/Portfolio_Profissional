import { BoxGeometry, Color, Group, Mesh, ShaderMaterial, type Texture } from "three";
import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createSolidMesh, type SolidMesh } from "@/shared/three/station/metal";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { serverChunks } from "../shaders/corridor-chunks";
import { createTechnologySymbol } from "../symbols/technology-symbol";
import type { DrawerPlacement } from "./drawer-layout";
import { paintDrawerLabel, type DrawerLabel } from "./paint-drawer-label";
import drawerFragment from "./shaders/drawer.frag.glsl";
import drawerVertex from "./shaders/drawer.vert.glsl";

const DRAWER_DEPTH = 0.5;
const SYMBOL_BASE_SIZE = 0.27;
const LARGEST_SYMBOL_SCALE = 1.4;

export interface RackDrawerOptions {
  placement: DrawerPlacement;
  label: DrawerLabel;
  /** Detalhe que a gaveta abre, quando há projetos para mostrar. */
  detailId: string | null;
  color: Rgb;
  /** Lugar na fila, que atrasa a abertura e a luz de cada gaveta. */
  order: number;
  seed: number;
  symbolMaterial: ShaderMaterial;
}

export interface RackDrawerView {
  time: number;
  deltaSeconds: number;
  /** Quanto o rack já saiu da fila, de 0 a 1. */
  presentation: number;
  /** Segundos desde que a parada começou. */
  displaySeconds: number;
  isFocused: boolean;
  prefersReducedMotion: boolean;
}

/** Gaveta de uma tecnologia: desliza para fora e mostra o símbolo em 3D. */
export class RackDrawer {
  readonly object = new Group();
  private readonly material: ShaderMaterial;
  private readonly symbol: SolidMesh;
  private readonly symbolScale: number;
  private readonly labels = new Map<boolean, Texture>();
  private focus = 0;

  constructor(
    private readonly context: StationContext,
    private readonly options: RackDrawerOptions,
  ) {
    const { placement, color, seed, symbolMaterial } = options;
    const { width, height, x, y, isHalfWidth, technology } = placement;
    this.material = new ShaderMaterial({
      uniforms: {
        uTime: context.uniforms.uTime,
        uCameraPosition: context.uniforms.uCameraPosition,
        uLabel: { value: null },
        uSize: { value: [width, height] },
        uColor: { value: new Color(...color) },
        uFocus: { value: 0 },
        uPulse: { value: 0 },
        uSeed: { value: seed },
      },
      defines: isHalfWidth ? {} : { HAS_METER: "" },
      vertexShader: drawerVertex,
      fragmentShader: serverChunks + drawerFragment,
    });
    const box = new Mesh(
      new BoxGeometry(width, height, DRAWER_DEPTH).translate(0, 0, -DRAWER_DEPTH / 2),
      this.material,
    );
    this.symbolScale = Math.min(LARGEST_SYMBOL_SCALE, (height * 0.7) / SYMBOL_BASE_SIZE);
    this.symbol = createSolidMesh(
      createTechnologySymbol(technology.id, context.isCompact),
      symbolMaterial,
    );
    this.symbol.position.x = -width / 2 + height * 0.6;
    this.object.add(box, this.symbol);
    this.object.position.set(x, y, 0);
  }

  get detailTarget(): DetailTarget | null {
    const { detailId, placement } = this.options;
    if (!detailId) return null;
    const { width, height } = placement;
    return { id: detailId, object: this.object, halfWidth: width / 2, halfHeight: height / 2 };
  }

  setLayout(isNarrow: boolean): void {
    const { label, placement } = this.options;
    const texture =
      this.labels.get(isNarrow) ??
      paintDrawerLabel(label, placement, this.context.fontFamily, isNarrow);
    this.labels.set(isNarrow, texture);
    this.material.uniforms.uLabel.value = texture;
  }

  update(view: RackDrawerView): void {
    const { time, deltaSeconds, displaySeconds, prefersReducedMotion } = view;
    const { order } = this.options;
    this.focus += (Number(view.isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * 9));
    const opening = smootherStep(clamp((view.presentation - 0.42 - order * 0.045) / 0.3));
    const pulse =
      prefersReducedMotion || view.presentation < 1
        ? 0
        : Math.max(0, Math.sin(displaySeconds * 1.1 - order * 0.55)) ** 18;
    const { uFocus, uPulse } = this.material.uniforms;
    uFocus.value = this.focus;
    uPulse.value = pulse;

    const sway = prefersReducedMotion ? 0 : 1;
    this.object.position.z = -0.02 + opening * 0.1 + this.focus * 0.13;
    this.symbol.position.z = 0.03 + opening * 0.075 + this.focus * 0.05;
    this.symbol.rotation.set(
      Math.sin(time * 0.7 + order) * 0.08 * sway,
      Math.sin(time * 0.8 + order * 0.9) * 0.42 * sway * opening,
      0,
    );
    this.symbol.scale.setScalar(
      this.symbolScale * (lerp(0.86, 1, opening) + this.focus * 0.1 + pulse * 0.07),
    );
  }
}
