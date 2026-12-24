import { Mesh, PlaneGeometry, ShaderMaterial, type Vector3 } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { toGlobePosition, type GeographicPoint } from "@/shared/three/geographic-coordinates";
import type { SpaceUniforms } from "../space-uniforms";
import markerFragment from "./shaders/location-marker.frag.glsl";
import markerVertex from "./shaders/location-marker.vert.glsl";

const SURFACE_OFFSET = 1.003;
const MARKER_SIZE = 0.26;

/** Ponto de luz com anéis, preso a um lugar do planeta. */
export class LocationMarker {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor(space: SpaceUniforms, location: GeographicPoint) {
    this.object = new Mesh(
      new PlaneGeometry(MARKER_SIZE, MARKER_SIZE),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { uTime: space.uTime, uOpacity: { value: 0 } },
        vertexShader: markerVertex,
        fragmentShader: markerFragment,
      }),
    );
    this.object.renderOrder = 5;
    this.moveTo(location);
  }

  moveTo(location: GeographicPoint): void {
    this.object.position.copy(toGlobePosition(location, SURFACE_OFFSET));
    this.object.lookAt(this.object.position.clone().multiplyScalar(2));
  }

  get position(): Vector3 {
    return this.object.position;
  }

  set opacity(value: number) {
    this.object.visible = value > 0.01;
    this.object.material.uniforms.uOpacity.value = value;
  }
}
