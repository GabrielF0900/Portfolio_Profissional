import { Group, Mesh, ShaderMaterial, SphereGeometry, type Matrix4 } from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import type { StationContext } from "@/shared/three/station/station-context";
import { projectCardsData } from "../../../infrastructure/project-cards-data";
import { ProjectCard } from "./ProjectCard";
import coreGlow from "./shaders/core-glow.chunk.glsl";
import energyCoreFragment from "./shaders/energy-core.frag.glsl";
import energyCoreVertex from "./shaders/energy-core.vert.glsl";
import hullLights from "./shaders/hull-lights.chunk.glsl";
import orbitingDust from "./shaders/orbiting-dust.chunk.glsl";
import ringLights from "./shaders/ring-lights.chunk.glsl";
import solarCells from "./shaders/solar-cells.chunk.glsl";
import shipTrail from "./shaders/ship-trail.chunk.glsl";
import {
  createHubParts,
  createInnerRingParts,
  createShipParts,
  createSolarWingParts,
  createWheelParts,
} from "./station-parts";

const HUB_TILT = 0.5;
/** Opacidade a partir da qual os cartões já podem ser clicados. */
const CLICKABLE_OPACITY = 0.6;

const cardPositions = [
  { x: -0.7, y: 0.47 },
  { x: 0.7, y: 0.47 },
  { x: 0.7, y: -0.36 },
];

const shipOrbits = [
  { tiltX: 1.25, tiltY: 0.25, radius: 0.5, speed: 0.42 },
  { tiltX: 1.05, tiltY: -0.35, radius: 0.56, speed: -0.33 },
  { tiltX: 1.45, tiltY: 0.1, radius: 0.46, speed: 0.52 },
];

/** Neukox: uma estação espacial com os três sistemas entregues pela equipe. */
export class NeukoxStation extends OrbitalStation {
  private readonly hub = new Group();
  private readonly wheel;
  private readonly innerRing;
  private readonly ships: Group[];
  private readonly cards: ProjectCard[];

  constructor(context: StationContext, placement: Matrix4) {
    super(context, placement);
    const metal = createMetalMaterial(context, this.opacity);
    const hull = createMetalMaterial(context, this.opacity, { glow: hullLights });
    this.wheel = createMetalMesh(createWheelParts(), hull);
    this.innerRing = createMetalMesh(createInnerRingParts(), metal);
    this.hub.add(
      this.wheel,
      this.innerRing,
      createMetalMesh(createHubParts(), metal),
      createMetalMesh(
        createSolarWingParts(),
        createMetalMaterial(context, this.opacity, { glow: solarCells }),
      ),
      this.createCore(),
      ...this.createLights(),
    );
    this.hub.rotation.x = -0.42;
    this.hub.position.y = 0.02;

    this.ships = shipOrbits.map(() => this.createShip(metal));
    this.cards = projectCardsData.map(
      (card, index) => new ProjectCard(context, this.opacity, card, index, cardPositions[index]),
    );
    const orbits = this.ships.map((ship, index) => {
      const orbit = new Group();
      orbit.rotation.set(shipOrbits[index].tiltX, shipOrbits[index].tiltY, 0);
      return orbit.add(ship);
    });
    this.object.add(
      this.hub,
      ...orbits,
      createLightDust(context, {
        motion: orbitingDust,
        count: context.isCompact ? 50 : 140,
        color: [0.5, 0.8, 1],
        size: 7,
        opacity: this.opacity,
      }),
      ...this.cards.map(({ object }) => object),
    );
    this.addLabel({ title: "Neukox", position: [0, -0.51, 0.3], width: 0.7 });
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? this.cards.map(({ target }) => target) : [];
  }

  protected animate(frame: StationFrame): void {
    const { time, prefersReducedMotion } = frame;
    this.wheel.rotation.z = time * 0.12;
    this.innerRing.rotation.z = -time * 0.3;
    this.hub.rotation.y = HUB_TILT + Math.sin(time * 0.25) * 0.1;
    this.hub.scale.setScalar(0.9 + 0.1 * smoothStep(this.opacity.value * 1.5));
    this.ships.forEach((ship, index) => {
      const { radius, speed } = shipOrbits[index];
      const angle = (prefersReducedMotion ? 0 : time) * speed + index * 2.1;
      ship.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      ship.rotation.z = angle + (Math.sign(speed) * Math.PI) / 2;
    });
    this.cards.forEach((card) => card.update(frame));
  }

  private createCore(): Mesh {
    const { uTime, uNoise } = this.context.uniforms;
    const core = new Mesh(
      new SphereGeometry(0.066, 32, 20),
      new ShaderMaterial({
        uniforms: { uTime, uNoise, uOpacity: this.opacity },
        transparent: true,
        vertexShader: energyCoreVertex,
        fragmentShader: energyCoreFragment,
      }),
    );
    core.position.z = 0.175;
    core.renderOrder = 3.6;
    return core;
  }

  private createLights(): Mesh[] {
    const { context, opacity } = this;
    const glow = createLightPlane(context, {
      shape: coreGlow,
      color: [0.35, 0.8, 1],
      size: [0.8, 0.8],
      opacity,
    });
    glow.position.z = 0.19;
    const lights = createLightPlane(context, {
      shape: ringLights,
      color: [0.42, 0.82, 1],
      size: [0.92, 0.92],
      opacity,
    });
    lights.position.z = 0.046;
    return [glow, lights];
  }

  private createShip(metal: ShaderMaterial): Group {
    const trail = createLightPlane(this.context, {
      shape: shipTrail,
      color: [0.45, 0.8, 1],
      size: [0.24, 0.028],
      opacity: this.opacity,
    });
    trail.position.x = -0.16;
    return new Group().add(createMetalMesh(createShipParts(), metal), trail);
  }
}
