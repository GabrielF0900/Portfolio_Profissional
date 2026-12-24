import { Scene, type Camera, type CubeTexture, type Matrix3, type Texture, type WebGLRenderer } from "three";
import { easeFactor, lerp, smootherStep } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import { toGlobePosition, type GeographicPoint } from "@/shared/three/geographic-coordinates";
import { loadWrappingTexture } from "@/shared/three/texture-loader";
import { Comets } from "./comets/Comets";
import { LowClouds } from "./descent/LowClouds";
import { Earth } from "./earth/Earth";
import { LocationMarker } from "./location-marker/LocationMarker";
import { MagneticField } from "./magnetic-field/MagneticField";
import { DriftingRocks } from "./meteors/DriftingRocks";
import { findPathOverNightSide } from "./meteors/find-path-over-night-side";
import { InternationalSpaceStation } from "./international-station/InternationalSpaceStation";
import { Meteor } from "./meteors/Meteor";
import { Moon, type MoonPlacement } from "./moon-and-sun/Moon";
import { Sun, type SunSetting } from "./moon-and-sun/Sun";
import type { DiscPlacement } from "./planets/PlanetDisc";
import type { PlanetId } from "./planets/planets-data";
import { SolarSystem } from "./planets/SolarSystem";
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
  /** Quanto as nuvens baixas se destacam perto da superfície, de 0 a 1. */
  lowCloudsIntensity: number;
  /** Centro do trecho coberto por elas. */
  lowCloudsCenter: GeographicPoint;
  showsComets: boolean;
  /** De 0 a 1. */
  satellitesOpacity: number;
  /** Lugar com o ponto de luz aceso, ou null. */
  markedLocation: GeographicPoint | null;
  /** Rochas e meteoros que passam perto da câmera. */
  showsRocks: boolean;
  isExploring: boolean;
  /** Onde o Sol aparece, ou null quando ele fica fora da cena. */
  sunSetting: SunSetting | null;
  moonPlacement: MoonPlacement | null;
  /** Planeta escolhido para ver de perto, no lugar da Lua, ou null. */
  chosenPlanet: PlanetId | null;
  planetPlacement: DiscPlacement;
  /** Outros planetas, pequenos, no céu ao fundo. */
  showsDistantPlanets: boolean;
  /** A câmera acompanha a Estação Espacial Internacional. */
  isFollowingStation: boolean;
  pointer: Readonly<{ x: number; y: number }>;
}

const MINIMUM_ROCKS_DISTANCE = 2.2;
const MINIMUM_METEOR_DISTANCE = 1.3;
const HIDDEN_MARKER_PRESENCE = 0.02;

/** Reúne tudo o que existe no espaço: planeta, céu, Lua, Sol, cometas e satélites. */
export class SpaceScene {
  /** Céu distante, desenhado antes do planeta. */
  readonly background = new Scene();
  readonly foreground = new Scene();
  readonly uniforms = createSpaceUniforms();
  readonly marker: LocationMarker;
  readonly magneticField: MagneticField;
  readonly sun: Sun;
  readonly planets: SolarSystem;
  moon: Moon | null = null;
  /** Pronto depois de `loadSky`. */
  nebulaeMap: CubeTexture | null = null;
  station: InternationalSpaceStation | null = null;

  private readonly sky = createSkyUniforms();
  private readonly earth: Earth;
  private readonly lowClouds: LowClouds;
  private readonly stars: Stars;
  private readonly galaxies: DistantGalaxies;
  private readonly comets: Comets;
  private readonly satellites: SatelliteConstellation;
  private readonly meteor: Meteor;
  private readonly rocks: DriftingRocks;
  private cometsPresence = 0;
  private satellitesPresence = 0;
  private markerPresence = 0;

  constructor(noise: Texture, isCompact: boolean, private markerLocation: GeographicPoint) {
    this.uniforms.uNoise.value = noise;
    this.earth = new Earth(this.uniforms, isCompact);
    this.stars = new Stars(this.uniforms, this.sky, isCompact);
    this.galaxies = new DistantGalaxies(this.uniforms, this.sky, isCompact);
    this.comets = new Comets(this.uniforms, isCompact);
    this.satellites = new SatelliteConstellation(this.uniforms);
    this.meteor = new Meteor(this.uniforms.uTime, {
      firstDelay: 2.2,
      minimumInterval: 5,
      intervalVariation: 6,
      size: 0.62,
    });
    this.lowClouds = new LowClouds(this.uniforms);
    this.rocks = new DriftingRocks(this.uniforms, isCompact);
    this.marker = new LocationMarker(this.uniforms, markerLocation);
    this.magneticField = new MagneticField(this.uniforms, isCompact);
    this.sun = new Sun(this.uniforms);
    this.planets = new SolarSystem(isCompact);

    this.background.add(this.stars.object, this.galaxies.object, this.sun.object, this.planets.object);
    this.foreground.add(
      this.earth.object,
      this.lowClouds.object,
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
    const deepSky = new DeepSky(renderer, this.sky, this.uniforms.uTime, isCompact);
    this.nebulaeMap = deepSky.nebulaeMap;
    this.background.add(deepSky.object);
    this.moon = new Moon(
      this.uniforms,
      await loadWrappingTexture(renderer, "/textures/moon/surface.webp"),
    );
    this.background.add(this.moon.object);
  }

  /** Estação e planetas, montados nas pausas da viagem para não pesar na abertura. */
  async loadExtras(renderer: WebGLRenderer, waitForPause: () => Promise<void>): Promise<void> {
    await waitForPause();
    this.station = new InternationalSpaceStation(this.uniforms);
    this.foreground.add(this.station.object);
    await this.planets.prepare(renderer, waitForPause);
  }

  loadPlanet(renderer: WebGLRenderer, onTextureReady: () => Promise<void>): Promise<void> {
    return this.earth.loadTextures(renderer, onTextureReady);
  }

  /** Cenas à parte, com os shaders mais pesados, para compilar junto com as outras. */
  get heavyScenes(): readonly Scene[] {
    return this.heavyLayers.map(({ scene }) => scene);
  }

  /** `share` é a resolução do planeta em relação à da tela. */
  setSize(screenWidth: number, screenHeight: number, share: number): void {
    this.heavyLayers.forEach((layer) => layer.setSize(screenWidth, screenHeight, share));
  }

  /** Desenha o planeta fora da tela, antes do resto do quadro. */
  prepareFrame(renderer: WebGLRenderer, camera: Camera): void {
    if (this.earth.object.visible) {
      this.heavyLayers.forEach((layer) => layer.render(renderer, camera));
    }
  }

  dispose(): void {
    this.heavyLayers.forEach((layer) => layer.dispose());
    this.planets.dispose();
  }

  private get heavyLayers() {
    return [this.earth.surface, this.lowClouds.layer];
  }

  reduceDetail(): void {
    this.satellites.hideDetailedBodies();
  }

  update(frame: FrameContext, view: SpaceView): void {
    this.updateUniforms(frame, view);
    this.updateSky(frame, view);
    this.updateOrbits(frame, view);

    const distance = frame.camera.position.length();
    const canShowRocks = view.showsRocks && !view.isFollowingStation && !frame.prefersReducedMotion;
    const canShowMeteor = canShowRocks && distance > MINIMUM_METEOR_DISTANCE;
    this.meteor.update(frame, () =>
      canShowMeteor
        ? findPathOverNightSide(
            this.uniforms.uCameraPosition.value,
            this.uniforms.uSunDirection.value,
          )
        : null,
    );
    this.rocks.update(frame, canShowRocks && distance > MINIMUM_ROCKS_DISTANCE);

    this.sun.update(frame, view.sunSetting);
    this.moon?.update(frame, view.chosenPlanet ? null : view.moonPlacement);
    this.planets.update(frame, {
      chosenPlanet: view.chosenPlanet,
      closePlacement: view.planetPlacement,
      showsDistantPlanets: view.showsDistantPlanets,
      skyRotation: view.skyRotation,
    });
    this.station?.update(frame, {
      opacity: this.satellitesPresence * view.planetVisibility,
      isFollowing: view.isFollowingStation,
      pointer: view.pointer,
    });
    this.magneticField.update(frame, this.sun, view.isExploring);
  }

  /** Vistos da superfície, só o céu distante continua em cena. */
  updateSkyFromSurface(
    frame: FrameContext,
    view: { skyRotation: Matrix3; skyIntensity: number },
  ): void {
    this.uniforms.uTime.value += frame.deltaSeconds;
    this.updateSky(frame, { ...view, starsIntensity: view.skyIntensity });
    this.sun.update(frame, null);
    this.moon?.update(frame, null);
  }

  private updateUniforms({ camera, deltaSeconds }: FrameContext, view: SpaceView): void {
    const { uniforms } = this;
    uniforms.uTime.value += deltaSeconds;
    uniforms.uVisibility.value = view.planetVisibility;
    uniforms.uVerticalShift.value = view.verticalShift;
    uniforms.uCameraPosition.value.copy(camera.position);
    uniforms.uSunDirection.value.copy(toGlobePosition(view.sun));
    uniforms.uProximity.value =
      view.lowCloudsIntensity * (1 - smootherStep((camera.position.length() - 1.02) / 0.34));
    this.earth.object.visible = view.planetVisibility > 0.001;
    this.lowClouds.update(view.lowCloudsCenter);
  }

  private updateSky(
    { pixelScale }: FrameContext,
    view: Pick<SpaceView, "skyRotation" | "skyIntensity" | "starsIntensity">,
  ): void {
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
    this.moveMarker(view.markedLocation);
    this.markerPresence = lerp(
      this.markerPresence,
      Number(view.markedLocation === this.markerLocation),
      easeFactor(deltaSeconds, 1.6),
    );
    this.comets.update(frame, this.cometsPresence * view.planetVisibility);
    /* de perto, os satélites ampliados pareceriam maiores que a estação */
    const nearStation = this.station?.cameraView.presence ?? 0;
    this.satellites.update(pixelScale, this.satellitesPresence * (1 - nearStation));
    this.marker.opacity = this.markerPresence;
  }

  /** O ponto só troca de cidade depois de apagado. */
  private moveMarker(location: GeographicPoint | null): void {
    const isLit = this.markerPresence > HIDDEN_MARKER_PRESENCE;
    if (!location || location === this.markerLocation || isLit) return;
    this.markerLocation = location;
    this.marker.moveTo(location);
  }
}
