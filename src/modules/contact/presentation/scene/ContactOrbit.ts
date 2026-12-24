import type { Texture } from "three";
import type { FrameContext } from "@/shared/three/frame-context";
import {
  OrbitalSection,
  type OrbitalSectionOptions,
} from "@/shared/three/orbital-section/OrbitalSection";
import { contactStops, type ContactStop } from "../../domain/contact-stop";
import { ContactCamera } from "./ContactCamera";
import { stationPlacement } from "./contact-layout";
import { StarName } from "./farewell/StarName";
import { SunriseGlow } from "./farewell/SunriseGlow";
import { ConnectedNetwork } from "./network/ConnectedNetwork";
import { LaunchTrail } from "./network/LaunchTrail";
import { ContactPathsStation } from "./paths/ContactPathsStation";

export interface ContactOrbitOptions extends OrbitalSectionOptions {
  /** Primeira página do currículo. */
  resumePage: Texture;
}

const STATION_START = 0.45;
/** A rede se acende quando o planeta já está enquadrado. */
const NETWORK_START = 0.6;
const FAREWELL_START = 0.5;

/** Seção Contato: o planeta conectado, os quatro caminhos e a despedida. */
export class ContactOrbit extends OrbitalSection<ContactStop> {
  private readonly network: ConnectedNetwork;
  private readonly launchTrail: LaunchTrail;
  private readonly starName: StarName;
  private readonly sunrise: SunriseGlow;

  constructor({ resumePage, ...options }: ContactOrbitOptions) {
    super(options, {
      stops: contactStops,
      camera: new ContactCamera(),
      stationStart: STATION_START,
    });
    const { context } = this;
    this.network = new ConnectedNetwork(context);
    this.launchTrail = new LaunchTrail(context);
    this.starName = new StarName(context);
    this.sunrise = new SunriseGlow();
    this.assemble(
      [new ContactPathsStation(context, stationPlacement, resumePage)],
      [this.network, this.launchTrail, this.starName, this.sunrise],
    );
  }

  /** A câmera acaba de sair do datacenter: o facho de luz ainda aparece sobre São Paulo. */
  lightLaunchTrail(): void {
    this.launchTrail.light();
  }

  protected override resetSurroundings(): void {
    this.network.reset();
    this.starName.reset();
  }

  protected animateSurroundings(frame: FrameContext): void {
    const { rawPresence, flightCompletion } = this.camera;
    const isAtFarewell = this.isVisiting && contactStops[this.stopIndex] === "farewell";
    const isAtPaths = contactStops[this.stopIndex] === "contact-paths";
    this.launchTrail.update(frame.deltaSeconds, rawPresence > NETWORK_START);
    this.network.update(frame, {
      isLit: this.isVisiting && !isAtPaths && rawPresence > NETWORK_START,
      isDimmed: isAtFarewell,
    });
    this.starName.update(frame, isAtFarewell && flightCompletion > FAREWELL_START);
    this.sunrise.opacity = this.starName.formation;
  }
}
