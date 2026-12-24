import { Vector3, Vector4, type IUniform } from "three";
import { SUN_DIRECTION, VIEWPOINT } from "./salvador-layout";

/** Luz, mar e câmera: valores que todos os elementos da cena leem no mesmo quadro. */
export function createSalvadorUniforms(time: IUniform<number>) {
  return {
    uTime: time,
    /** De 0, noite, a 1, amanhecer. */
    uDawn: { value: 0 },
    /** De 0, cidade apagada, a 1, todas as luzes acesas. */
    uCityLights: { value: 0 },
    uSunDirection: { value: SUN_DIRECTION.clone() },
    uCameraPosition: { value: VIEWPOINT.clone() },
    uLampPosition: { value: new Vector3() },
    uBeamDirection: { value: new Vector3(1, 0, 0) },
    uPortraitGlow: { value: 0 },
    /** Posição (x, z) e rumo do saveiro que deixa esteira na água. */
    uBoat: { value: new Vector4(0, 0, 1, 0) },
    uSeaHeight: { value: 0.75 },
  };
}

export type SalvadorUniforms = ReturnType<typeof createSalvadorUniforms>;
