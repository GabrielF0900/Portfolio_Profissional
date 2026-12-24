import {
  CylinderGeometry,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  CORE_POSITION,
  CORE_ROOM_HEIGHT,
  CORE_ROOM_RADIUS,
  CORRIDOR_END_Z,
  CORRIDOR_HALF_WIDTH,
  CORRIDOR_HEIGHT,
  CORRIDOR_START_Z,
  layoutDefines,
} from "../datacenter-layout";
import { serverChunks } from "../shaders/corridor-chunks";
import surfaceVertex from "../shaders/surface.vert.glsl";
import coreRoomFragment from "./shaders/core-room.frag.glsl";
import corridorShellFragment from "./shaders/corridor-shell.frag.glsl";

function createShellMaterial({ uniforms }: StationContext, fragmentShader: string): ShaderMaterial {
  return new ShaderMaterial({
    uniforms,
    defines: layoutDefines,
    side: DoubleSide,
    vertexShader: surfaceVertex,
    fragmentShader: serverChunks + fragmentShader,
  });
}

/** Teto e paredes do corredor. O chão, que reflete tudo, fica à parte. */
export function createCorridorShell(context: StationContext): Mesh {
  const length = CORRIDOR_START_Z - CORRIDOR_END_Z;
  const centerZ = (CORRIDOR_START_Z + CORRIDOR_END_Z) / 2;
  const planes: BufferGeometry[] = [
    new PlaneGeometry(CORRIDOR_HALF_WIDTH * 2 + 0.16, length)
      .rotateX(Math.PI / 2)
      .translate(0, CORRIDOR_HEIGHT, centerZ),
  ];
  for (const side of [-1, 1]) {
    planes.push(
      new PlaneGeometry(length, CORRIDOR_HEIGHT)
        .rotateY((-side * Math.PI) / 2)
        .translate(side * CORRIDOR_HALF_WIDTH, CORRIDOR_HEIGHT / 2, centerZ),
    );
  }
  return new Mesh(mergeGeometries(planes), createShellMaterial(context, corridorShellFragment));
}

/** Parede da sala redonda onde o corredor termina. */
export function createCoreRoom(context: StationContext): Mesh {
  const room = new Mesh(
    new CylinderGeometry(CORE_ROOM_RADIUS, CORE_ROOM_RADIUS, CORE_ROOM_HEIGHT, 72, 1, true),
    createShellMaterial(context, coreRoomFragment),
  );
  room.position.set(0, CORE_ROOM_HEIGHT / 2, CORE_POSITION.z);
  return room;
}
