import { Group } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { FACADE_Z } from "../datacenter-layout";
import { createAntennaTowers } from "./city/antenna-towers";
import { createCityBuildings } from "./city/city-buildings";
import { createCityGround } from "./city/city-ground";
import { createDuskSky } from "./city/dusk-sky";
import { Reception } from "./reception/Reception";
import { createDatacenterSite } from "./site/datacenter-site";

/** Do corredor para dentro, a recepção já ficou para trás. */
const RECEPTION_END_Z = 5.5;

/** Tudo o que a câmera vê até entrar no corredor: a cidade, o prédio e a recepção. */
export class ArrivalScenery {
  readonly object = new Group();
  /** Lado de fora, que não aparece no reflexo do piso. */
  readonly outdoors = new Group();
  private readonly reception: Reception;

  constructor(context: StationContext, displayFontFamily: string) {
    this.reception = new Reception(context);
    this.outdoors.add(
      createDuskSky(context),
      createCityGround(context),
      createCityBuildings(context),
      createAntennaTowers(context),
      createDatacenterSite(context, displayFontFamily),
    );
    this.object.add(this.outdoors, this.reception.object);
  }

  update(cameraZ: number): void {
    this.outdoors.visible = cameraZ > FACADE_Z - 0.6;
    this.reception.object.visible = cameraZ > RECEPTION_END_Z;
    if (this.reception.object.visible) this.reception.update(cameraZ);
  }
}
