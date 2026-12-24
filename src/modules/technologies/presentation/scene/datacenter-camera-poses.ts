import { MathUtils } from "three";
import type { Viewport } from "@/shared/three/frame-context";
import { technologyStops, type TechnologyStop } from "../../domain/technology-stop";
import { CORE_POSITION, getRackDisplay } from "./datacenter-layout";

/** Distâncias em metros e ângulos em graus. O giro para a direita é positivo. */
export interface DatacenterCameraPose {
  x: number;
  y: number;
  z: number;
  heading: number;
  elevation: number;
  fieldOfView: number;
  /** Deslocamento do centro da imagem, em fração da tela, para abrir espaço aos textos. */
  shiftX: number;
  shiftY: number;
}

const NARROW_FIELD_OF_VIEW = 46;
const NARROW_VIEW_TANGENT = 2 * Math.tan(MathUtils.degToRad(NARROW_FIELD_OF_VIEW / 2));
/** Proporção de tela em que o rack inteiro cabe ao lado do texto. */
const COMFORTABLE_ASPECT = 1.7;
/** Largura que precisa caber na tela de um celular. */
const NARROW_RACK_WIDTH = 3.04;
const NARROW_SKILLS_WIDTH = 3.75;
/** A câmera não encosta na fileira da esquerda. */
const LEFTMOST_X = -1.75;

/** De onde a câmera parte quando a pessoa pula a chegada. */
export const corridorEntrance: DatacenterCameraPose = {
  x: 0, y: 2.1, z: 7.7, heading: 0, elevation: -6, fieldOfView: 46, shiftX: 0, shiftY: 0,
};

function getOverviewPose(isNarrow: boolean): DatacenterCameraPose {
  return isNarrow
    ? { x: 0, y: 1.72, z: 4.2, heading: 0, elevation: -2, fieldOfView: NARROW_FIELD_OF_VIEW, shiftX: -0.2, shiftY: 0.12 }
    : { x: -0.25, y: 1.72, z: 4.2, heading: 0, elevation: 1.5, fieldOfView: 38, shiftX: 0.3, shiftY: 0.02 };
}

function getRackPose(rackIndex: number, { isNarrow, aspect }: Viewport): DatacenterCameraPose {
  const rack = getRackDisplay(rackIndex, isNarrow);
  if (isNarrow) {
    return {
      x: -0.05,
      y: 1.45,
      z: rack.z + NARROW_RACK_WIDTH / (NARROW_VIEW_TANGENT * aspect),
      heading: 0, elevation: 0, fieldOfView: NARROW_FIELD_OF_VIEW, shiftX: 0, shiftY: 0.36,
    };
  }
  const recoil = Math.max(1, COMFORTABLE_ASPECT / aspect) * 1.24;
  const distance = Math.hypot(2.95, 3.75) * recoil * 0.8;
  const x = Math.max(LEFTMOST_X, rack.x - 2.95 * recoil);
  return {
    x,
    y: 1.42,
    z: rack.z + distance,
    heading: MathUtils.radToDeg(Math.atan2(rack.x - x, distance)),
    elevation: -1.6, fieldOfView: 34, shiftX: 0.41, shiftY: 0.13,
  };
}

function getSkillsPose({ isNarrow, aspect }: Viewport): DatacenterCameraPose {
  if (isNarrow) {
    return {
      x: 0,
      y: 1.9,
      z: CORE_POSITION.z + NARROW_SKILLS_WIDTH / (NARROW_VIEW_TANGENT * aspect),
      heading: 0, elevation: 0, fieldOfView: NARROW_FIELD_OF_VIEW, shiftX: 0, shiftY: 0.29,
    };
  }
  return {
    x: 0,
    y: 1.85,
    z: CORE_POSITION.z + 7.9 * Math.max(1, COMFORTABLE_ASPECT / aspect),
    heading: 0, elevation: 0, fieldOfView: 36, shiftX: 0.42, shiftY: 0.1,
  };
}

/** Enquadramento de cada parada, calculado para o formato da tela. */
export function getStopPose(stop: TechnologyStop, viewport: Viewport): DatacenterCameraPose {
  if (stop === "datacenter") return getOverviewPose(viewport.isNarrow);
  if (stop === "skills") return getSkillsPose(viewport);
  return getRackPose(technologyStops.indexOf(stop) - 1, viewport);
}
