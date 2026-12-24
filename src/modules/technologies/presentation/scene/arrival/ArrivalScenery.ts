import { Group } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { FACADE_Z } from "../datacenter-layout";
import { LaunchBeam } from "../launch/LaunchBeam";
import { createAntennaTowers } from "./city/antenna-towers";
import { createCityBuildings } from "./city/city-buildings";
import { createCityGround } from "./city/city-ground";
import { createDuskSky } from "./city/dusk-sky";
import { Reception } from "./reception/Reception";
import { createDatacenterSite } from "./site/datacenter-site";

/** Do corredor para dentro, a recepção já ficou para trás. */
const RECEPTION_END_Z = 5.5;
/** Velocidade da onda de luz pelas ruas, em metros por segundo. */
const PULSE_SPEED = 46;
const NO_PULSE = -200;

/** Tudo o que a câmera vê até entrar no corredor: a cidade, o prédio e a recepção. */
export class ArrivalScenery {
  readonly object = new Group();
  /** Lado de fora, que não aparece no reflexo do piso. */
  readonly outdoors = new Group();
  private readonly reception: Reception;
  private readonly beam: LaunchBeam;
  private readonly pulseRadius = { value: NO_PULSE };

  constructor(context: StationContext, displayFontFamily: string) {
    this.reception = new Reception(context);
    this.beam = new LaunchBeam(context);
    this.outdoors.add(
      createDuskSky(context),
      createCityGround(context, this.pulseRadius),
      createCityBuildings(context),
      createAntennaTowers(context),
      createDatacenterSite(context, displayFontFamily),
      this.beam.object,
    );
    this.object.add(this.outdoors, this.reception.object);
  }

  /** `launchSeconds` é o tempo da saída sobre a cidade, ou null fora dela. */
  update(cameraZ: number, launchSeconds: number | null): void {
    this.beam.update(launchSeconds);
    this.pulseRadius.value = launchSeconds === null ? NO_PULSE : launchSeconds * PULSE_SPEED;
    this.outdoors.visible = cameraZ > FACADE_Z - 0.6;
    this.reception.object.visible = cameraZ > RECEPTION_END_Z;
    if (this.reception.object.visible) this.reception.update(cameraZ);
  }
}
