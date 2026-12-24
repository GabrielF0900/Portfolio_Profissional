import type { FrameContext } from "@/shared/three/frame-context";
import {
  OrbitalSection,
  type OrbitalSectionOptions,
} from "@/shared/three/orbital-section/OrbitalSection";
import type { OverviewStars } from "@/shared/three/orbital-section/OverviewStars";
import { certificationStops, type CertificationStop } from "../../domain/certification-stop";
import { CertificationsCamera } from "./CertificationsCamera";
import type { CertificateCardData } from "./collection/CertificateCard";
import { CollectionStation } from "./collection/CollectionStation";
import { stationPlacements } from "./constellation-layout";
import { CredentialStation, type CredentialStationOptions } from "./credential/CredentialStation";
import { createBoxBody, createCylinderBody } from "./credential/satellite-bodies";
import { OrbitRing } from "./orbit/OrbitRing";
import { createOrbitStars } from "./orbit/orbit-stars";
import { RestartStation, type RestartStationImages } from "./restart/RestartStation";
import { UpcomingStation, type UpcomingCertification } from "./upcoming/UpcomingStation";

type Credential = Omit<CredentialStationOptions, "color" | "body">;

export interface CertificationConstellationOptions extends OrbitalSectionOptions {
  solutionsArchitect: Credential;
  cloudPractitioner: Credential;
  restart: RestartStationImages;
  inProgress: readonly [UpcomingCertification, UpcomingCertification];
  otherCertificates: readonly CertificateCardData[];
}

const STATION_START = 0.45;
/** As estrelas acendem quando a órbita inteira já está na tela. */
const STARS_START = 0.6;

/** Seção Certificações: cinco satélites em uma órbita em volta do planeta. */
export class CertificationConstellation extends OrbitalSection<CertificationStop> {
  private readonly ring: OrbitRing;
  private readonly stars: OverviewStars;

  constructor(options: CertificationConstellationOptions) {
    super(options, {
      stops: certificationStops,
      camera: new CertificationsCamera(),
      stationStart: STATION_START,
    });
    const { context } = this;
    this.ring = new OrbitRing(context);
    this.stars = createOrbitStars(context);
    this.assemble(
      [
        new CredentialStation(context, stationPlacements[0], {
          ...options.solutionsArchitect,
          color: [0.38, 0.55, 1],
          body: createBoxBody(),
        }),
        new CredentialStation(context, stationPlacements[1], {
          ...options.cloudPractitioner,
          color: [0.5, 0.8, 0.95],
          body: createCylinderBody(),
        }),
        new RestartStation(context, stationPlacements[2], options.restart),
        new UpcomingStation(context, stationPlacements[3], options.inProgress),
        new CollectionStation(context, stationPlacements[4], options.otherCertificates),
      ],
      [this.ring, this.stars],
    );
  }

  protected animateSurroundings(frame: FrameContext): void {
    const { rawPresence, flightCompletion } = this.camera;
    const isOverviewStop = this.stopIndex === 0;
    this.ring.update(frame.deltaSeconds, {
      presence: rawPresence,
      isAtOverview: isOverviewStop,
      hasTextOnLeft: !isOverviewStop && !frame.viewport.isNarrow,
    });
    const hasArrived = rawPresence > STARS_START && flightCompletion > STARS_START;
    this.stars.update(frame, this.isAtOverview && hasArrived);
  }
}
