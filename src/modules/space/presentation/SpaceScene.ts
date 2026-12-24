import { Scene, type Matrix3, type Texture, type WebGLRenderer } from "three";
import { easeFactor, lerp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { toGlobePosition, type GeographicPoint } from "@/shared/three/geographic-coordinates";
import { loadWrappingTexture } from "@/shared/three/texture-loader";
import { Comets } from "./comets/Comets";
import { Earth } from "./earth/Earth";
import { LocationMarker } from "./location-marker/LocationMarker";
import { MagneticField } from "./magnetic-field/MagneticField";
import { AtmosphericMeteor } from "./meteors/AtmosphericMeteor";
import { DriftingRocks } from "./meteors/DriftingRocks";
import { Moon, type MoonPlacement } from "./moon-and-sun/Moon";
import { Sun } from "./moon-and-sun/Sun";
import { SatelliteConstellation } from "./satellites/SatelliteConstellation";
import { DeepSky } from "./sky/DeepSky";
import { DistantGalaxies } from "./sky/DistantGalaxies";
import { createSkyUniforms } from "./sky/sky-uniforms";
import { Stars } from "./sky/Stars";
import { createSpaceUniforms } from "./space-uniforms";

/** O que a viagem pede do espaço em cada quadro. */
export interface SpaceView {
  /** De 0, planeta invisível, a 1. */
  planetVisibility: number;
  starsIntensity: number;
  skyIntensity: number;
  sun: GeographicPoint;
  skyRotation: Matrix3;
  verticalShift: number;
  showsComets: boolean;
  /** De 0 a 1. */
  satellitesOpacity: number;
  showsLocation: boolean;
  isFlying: boolean;
  isExploring: boolean;
  moonPlacement: MoonPlacement | null;
}

const MINIMUM_ROCKS_DISTANCE = 2.2;
const MINIMUM_METEOR_DISTANCE = 1.3;

/** Reúne tudo o que existe no espaço: planeta, céu, Lua, Sol, cometas e satélites. */
export class SpaceScene {
  /** Céu distante, desenhado antes do planeta. */
  readonly background = new Scene();
  readonly foreground = new Scene();
  readonly uniforms = createSpaceUniforms();
  readonly marker: LocationMarker;
  readonly magneticField: MagneticField;
  readonly sun: Sun;
  moon: Moon | null = null;

  private readonly sky = createSkyUniforms();
  private readonly earth: Earth;
  private readonly stars: Stars;
  private readonly galaxies: DistantGalaxies;
  private readonly comets: Comets;
  private readonly satellites: SatelliteConstellation;
  private readonly meteor: AtmosphericMeteor;
  private readonly rocks: DriftingRocks;
  private cometsPresence = 0;
  private satellitesPresence = 0;
  private markerPresence = 0;

  constructor(noise: Texture, isCompact: boolean, markedLocation: GeographicPoint) {
    this.uniforms.uNoise.value = noise;
    this.earth = new Earth(this.uniforms, isCompact);
    this.stars = new Stars(this.uniforms, this.sky, isCompact);
    this.galaxies = new DistantGalaxies(this.uniforms, this.sky, isCompact);
    this.comets = new Comets(this.uniforms, isCompact);
    this.satellites = new SatelliteConstellation(this.uniforms);
    this.meteor = new AtmosphericMeteor(this.uniforms);
    this.rocks = new DriftingRocks(this.uniforms, isCompact);
    this.marker = new LocationMarker(this.uniforms, markedLocation);
    this.magneticField = new MagneticField(this.uniforms, isCompact);
    this.sun = new Sun(this.uniforms);

    this.background.add(this.stars.object, this.galaxies.object, this.sun.object);
    this.foreground.add(
      this.earth.object,
      this.comets.object,
      this.satellites.object,
      this.meteor.object,
      this.rocks.object,
      this.marker.object,
      this.magneticField.object,
    );
  }

  /** Nebulosas, Andrômeda e Lua. */
  async loadSky(renderer: WebGLRenderer, isCompact: boolean): Promise<void> {
    this.background.add(new DeepSky(renderer, this.sky, isCompact).object);
    this.moon = new Moon(
      this.uniforms,
      await loadWrappingTexture(renderer, "/textures/moon/surface.webp"),
    );
    this.background.add(this.moon.object);
  }

  loadPlanet(renderer: WebGLRenderer, onTextureReady: () => Promise<void>): Promise<void> {
    return this.earth.loadTextures(renderer, onTextureReady);
  }

  reduceDetail(): void {
    this.satellites.hideDetailedBodies();
  }

  update(frame: FrameContext, view: SpaceView): void {
    this.updateUniforms(frame, view);
    this.updateSky(frame, view);
    this.updateOrbits(frame, view);

    const distance = frame.camera.position.length();
    const canShowRocks = view.isFlying && !frame.prefersReducedMotion;
    this.meteor.update(frame, canShowRocks && distance > MINIMUM_METEOR_DISTANCE);
    this.rocks.update(frame, canShowRocks && distance > MINIMUM_ROCKS_DISTANCE);

    this.sun.update(frame, view.isExploring);
    this.moon?.update(frame, view.moonPlacement);
    this.magneticField.update(frame, this.sun, view.isExploring);
  }

  private updateUniforms({ camera, deltaSeconds }: FrameContext, view: SpaceView): void {
    const { uniforms } = this;
    uniforms.uTime.value += deltaSeconds;
    uniforms.uVisibility.value = view.planetVisibility;
    uniforms.uVerticalShift.value = view.verticalShift;
    uniforms.uCameraPosition.value.copy(camera.position);
    uniforms.uSunDirection.value.copy(toGlobePosition(view.sun));
    uniforms.uProximity.value = 1 - smootherStep((camera.position.length() - 1.02) / 0.34);
    this.earth.object.visible = view.planetVisibility > 0.001;
  }

  private updateSky({ pixelScale }: FrameContext, view: SpaceView): void {
    this.sky.uSkyRotation.value.copy(view.skyRotation);
    this.sky.uIntensity.value = view.skyIntensity;
    this.stars.intensity = view.starsIntensity;
    this.stars.pixelScale = Math.max(1, pixelScale) * 1.25;
    this.galaxies.pixelScale = pixelScale;
    this.background.visible = Math.max(view.skyIntensity, view.starsIntensity) > 0.002;
  }

  private updateOrbits(frame: FrameContext, view: SpaceView): void {
    const { deltaSeconds, pixelScale } = frame;
    this.cometsPresence = lerp(
      this.cometsPresence,
      Number(view.showsComets),
      easeFactor(deltaSeconds, 1.2),
    );
    this.satellitesPresence = lerp(
      this.satellitesPresence,
      view.satellitesOpacity,
      easeFactor(deltaSeconds, 0.9),
    );
    this.markerPresence = lerp(
      this.markerPresence,
      Number(view.showsLocation),
      easeFactor(deltaSeconds, 1.6),
    );
    this.comets.update(frame, this.cometsPresence * view.planetVisibility);
    this.satellites.update(pixelScale, this.satellitesPresence);
    this.marker.opacity = this.markerPresence;
  }
}
