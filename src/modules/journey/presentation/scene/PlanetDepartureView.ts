import { Matrix4, Quaternion, Vector3 } from "three";
import type { GeographicPoint } from "@/shared/three/geographic-coordinates";
import type { SectionCameraView } from "@/shared/three/section-camera-view";

/** Raios da Terra. Daqui, ela é só um ponto. */
const FAREWELL_DISTANCE = 90;
const UP = new Vector3(0, 1, 0);
const EARTH_CENTER = new Vector3();

/** Câmera que recua até a Terra sumir ao longe, a caminho do buraco negro. */
export class PlanetDepartureView implements SectionCameraView {
  readonly position = new Vector3(0, 0, FAREWELL_DISTANCE);
  readonly quaternion = new Quaternion();
  readonly offset = { x: 0, y: 0.1 };
  readonly sky = { x: -0.64, y: 0.3 };
  sunLongitude = 0;
  sunLatitude = 0;
  presence = 0;
  private readonly orientation = new Matrix4();

  update(presence: number, cameraPosition: Vector3, sun: GeographicPoint): void {
    if (this.presence === 0) {
      this.sunLongitude = sun.longitude;
      this.sunLatitude = sun.latitude;
      this.position.copy(cameraPosition).setLength(FAREWELL_DISTANCE);
      this.quaternion.setFromRotationMatrix(
        this.orientation.lookAt(this.position, EARTH_CENTER, UP),
      );
    }
    this.presence = presence;
  }
}
