import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Line,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import { createFacetedGeometry } from "@/shared/three/create-geometry";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import { getWaveHeight } from "../environment/wave-height";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import type { Point3 } from "../solid/rod-geometry";
import { createSolidMaterial } from "../solid/solid-material";
import type { Sailboat } from "./Sailboat";
import fishingLineFragment from "./shaders/fishing-line.frag.glsl";
import fishingLineVertex from "./shaders/fishing-line.vert.glsl";

/** Espera, fisgada, puxada do peixe, soltura e novo arremesso. */
const CYCLE_SECONDS = 19;
/** Instante mostrado quando a pessoa prefere menos movimento: a espera. */
const RESTING_MOMENT = 3;
const LINE_STEPS = 18;
const FISH_SCALE = 1.25;

function createFishGeometry(): BufferGeometry {
  const outline = [
    [-0.19, 0],
    [-0.13, 0.022],
    [-0.02, 0.072],
    [0.09, 0.066],
    [0.17, 0.028],
    [0.2, 0],
  ] as const;
  const sides = 8;
  const getPoint = (station: number, side: number): Point3 => {
    const [x, radius] = outline[station];
    const angle = (side / sides) * 2 * Math.PI;
    return [x, Math.sin(angle) * radius, Math.cos(angle) * radius * 0.42];
  };
  const positions: number[] = [];
  for (let station = 0; station < outline.length - 1; station++) {
    for (let side = 0; side < sides; side++) {
      const a = getPoint(station, side);
      const b = getPoint(station + 1, side);
      const c = getPoint(station + 1, side + 1);
      const d = getPoint(station, side + 1);
      positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  /* cauda e nadadeira de cima */
  positions.push(-0.17, 0, 0, -0.29, 0.085, 0, -0.25, 0, 0);
  positions.push(-0.17, 0, 0, -0.25, 0, 0, -0.29, -0.085, 0);
  positions.push(0.05, 0.06, 0, -0.05, 0.115, 0, -0.09, 0.05, 0);

  return mergeColoredGeometries([
    {
      geometry: createFacetedGeometry(positions),
      color: (x, y) => {
        if (x < -0.17) return [0.85, 0.55, 0.25];
        return y > 0.02 ? [0.35, 0.45, 0.52] : [0.82, 0.8, 0.76];
      },
    },
  ]);
}

/** Momento do ciclo, em intensidades de 0 a 1. */
function getFishingMoment(cycleTime: number) {
  return {
    hook: smoothStep((cycleTime - 9) / 0.35) * (1 - smoothStep((cycleTime - 13.4) / 0.8)),
    lift: smoothStep((cycleTime - 10.6) / 1.8) * (1 - smoothStep((cycleTime - 14.2) / 0.6)),
    cast: smoothStep((cycleTime - 15) / 0.9) * (1 - smoothStep((cycleTime - 16) / 0.35)),
  };
}

/** Linha, boia e peixe, que ficam soltos do barco. */
export class FishingScene {
  readonly object = new Group();
  private readonly linePositions = new BufferAttribute(new Float32Array((LINE_STEPS + 1) * 3), 3);
  private readonly bobber: Mesh;
  private readonly fish: Mesh;
  private readonly rodTip = new Vector3();
  private readonly lineEnd = new Vector3();
  private readonly hangingPoint = new Vector3();

  constructor(
    private readonly uniforms: SalvadorUniforms,
    private readonly boat: Sailboat,
  ) {
    const bobberParts = mergeColoredGeometries([
      {
        geometry: new SphereGeometry(0.06, 12, 10),
        color: (_, y) => (y > 0 ? [0.92, 0.18, 0.1] : [0.95, 0.93, 0.88]),
      },
    ]);
    this.bobber = new Mesh(bobberParts, createSolidMaterial(uniforms));
    this.fish = new Mesh(createFishGeometry(), createSolidMaterial(uniforms));
    this.object.add(this.createLine(), this.bobber, this.fish);
    disableFrustumCulling(this.object);
  }

  update({ deltaSeconds, prefersReducedMotion }: FrameContext): void {
    const time = this.uniforms.uTime.value;
    const cycleTime = prefersReducedMotion ? RESTING_MOMENT : time % CYCLE_SECONDS;
    const { hook, lift, cast } = getFishingMoment(cycleTime);
    const { rod, object: boat } = this.boat;

    rod.tilt = 0.02 * Math.sin(time * 0.9) - hook * 0.16 - lift * 0.3 - cast * 0.75;
    const struggle = 1 + 0.22 * Math.sin(time * 13) * (1 - lift);
    rod.bendTowards(0.02 + hook * 0.2 * struggle + 0.03 * Math.sin(time * 1.1), deltaSeconds);
    boat.updateMatrixWorld(true);
    rod.getTip(this.rodTip);

    this.placeLineEnd(cycleTime, { hook, lift });
    this.drawLine(0.42 * (1 - hook) * (1 - lift) + 0.02);
    this.bobber.position.copy(this.lineEnd);
    this.bobber.visible = lift < 0.02;
    this.updateFish(cycleTime, lift);
  }

  private placeLineEnd(cycleTime: number, { hook, lift }: { hook: number; lift: number }): void {
    const { lineEnd, rodTip, hangingPoint } = this;
    const time = this.uniforms.uTime.value;
    this.boat.object.localToWorld(lineEnd.set(-4, 0, 0.75));
    lineEnd.y =
      getWaveHeight(lineEnd.x, lineEnd.z, time, this.uniforms.uSeaHeight.value) + 0.02;

    const isNibbling = cycleTime > 7.4 && cycleTime < 9;
    if (isNibbling) lineEnd.y -= Math.max(0, Math.sin(cycleTime * 11)) * 0.09;
    lineEnd.y -= hook * (1 - lift) * 0.16;
    if (hook > 0 && lift < 1) {
      lineEnd.x += Math.sin(time * 5) * 0.22 * hook;
      lineEnd.z += Math.cos(time * 4) * 0.16 * hook;
    }

    /* com o peixe, a ponta da linha sobe até perto da vara */
    hangingPoint.copy(rodTip);
    hangingPoint.y -= 0.62;
    hangingPoint.x += Math.sin(time * 3.2) * 0.1;
    lineEnd.lerp(hangingPoint, lift);

    const isCasting = cycleTime > 15 && cycleTime < 17.2;
    if (!isCasting) return;
    const flight = smoothStep((cycleTime - 15.9) / 1.2);
    hangingPoint.copy(rodTip);
    hangingPoint.y -= 0.35;
    lineEnd.lerpVectors(hangingPoint, lineEnd.clone(), flight);
    lineEnd.y += Math.sin(Math.PI * flight) * 1.1;
  }

  private drawLine(slack: number): void {
    const { rodTip, lineEnd, linePositions } = this;
    for (let step = 0; step <= LINE_STEPS; step++) {
      const progress = step / LINE_STEPS;
      const sag = Math.sin(Math.PI * progress) * slack * (1 - progress * 0.4);
      linePositions.setXYZ(
        step,
        lerp(rodTip.x, lineEnd.x, progress),
        lerp(rodTip.y, lineEnd.y, progress) - sag,
        lerp(rodTip.z, lineEnd.z, progress),
      );
    }
    linePositions.needsUpdate = true;
  }

  private updateFish(cycleTime: number, lift: number): void {
    const { fish } = this;
    const time = this.uniforms.uTime.value;
    fish.visible = lift > 0.02 && cycleTime < 14.9;
    fish.position.copy(this.lineEnd);
    fish.position.y -= 0.16;
    fish.rotation.set(
      Math.sin(time * 17) * 0.35,
      this.boat.object.rotation.y,
      Math.PI / 2 + Math.sin(time * 14) * 0.28,
    );
    const isReleased = cycleTime > 14.2 && cycleTime < 14.9;
    fish.scale.setScalar(isReleased ? 1 - smoothStep((cycleTime - 14.2) / 0.6) : FISH_SCALE);
  }

  private createLine(): Line {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", this.linePositions);
    return new Line(
      geometry,
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        vertexShader: fishingLineVertex,
        fragmentShader: fishingLineFragment,
      }),
    );
  }
}
