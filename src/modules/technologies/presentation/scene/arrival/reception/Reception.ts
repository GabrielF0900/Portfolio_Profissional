import { DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { clamp, smootherStep } from "@/shared/math/interpolation";
import { paintTexture } from "@/shared/three/canvas-texture";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import { createImagePanel } from "@/shared/three/station/image-panel";
import type { StationContext } from "@/shared/three/station/station-context";
import { randomChunk, sharedUniforms, toneMapChunk } from "../../shaders/corridor-chunks";
import surfaceVertex from "../../shaders/surface.vert.glsl";
import glassDoorFragment from "../shaders/glass-door.frag.glsl";
import monitorWallFragment from "../shaders/monitor-wall.frag.glsl";
import receptionFragment from "../shaders/reception.frag.glsl";
import receptionVertex from "../shaders/reception.vert.glsl";
import { createReceptionParts } from "./reception-parts";

interface SlidingDoor {
  mesh: Mesh;
  closedX: number;
  /** Quanto a folha anda até abrir. As de fora ficam paradas. */
  travel: number;
}

const DOOR_HEIGHT = 3.24;
const STREET_DOOR_Z = 13.9;
const CORRIDOR_DOOR_Z = 8.7;
const MONITOR_SIZE = [3.4, 1.5] as const;

function createDoor(
  material: ShaderMaterial,
  width: number,
  closedX: number,
  z: number,
  travel: number,
): SlidingDoor {
  const mesh = new Mesh(new PlaneGeometry(width, DOOR_HEIGHT), material);
  mesh.position.set(closedX, DOOR_HEIGHT / 2, z);
  mesh.renderOrder = 5;
  return { mesh, closedX, travel };
}

function paintGreeting(fontFamily: string): Texture {
  return paintTexture(1000, 150, (canvas) => {
    canvas.textAlign = "center";
    canvas.fillStyle = "#fff";
    canvas.font = `800 96px ${fontFamily}`;
    canvas.fillText("Boas-vindas", 500, 108);
  });
}

/** Porta de vidro, catracas, painéis de monitoramento e a segunda porta, que dá no corredor. */
export class Reception {
  readonly object = new Group();
  /** De 0, acesso em análise, a 1, liberado. */
  private readonly access = { value: 0 };
  private readonly streetDoors: readonly SlidingDoor[];
  private readonly corridorDoors: readonly SlidingDoor[];

  constructor({ uniforms, fontFamily }: StationContext) {
    const glass = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: surfaceVertex,
      fragmentShader: glassDoorFragment,
    });
    this.streetDoors = [
      createDoor(glass, 1.6, -2.4, STREET_DOOR_Z, 0),
      createDoor(glass, 1.6, -0.8, STREET_DOOR_Z + 0.05, -1.55),
      createDoor(glass, 1.6, 0.8, STREET_DOOR_Z + 0.05, 1.55),
      createDoor(glass, 1.6, 2.4, STREET_DOOR_Z, 0),
    ];
    this.corridorDoors = [
      createDoor(glass, 1, -0.5, CORRIDOR_DOOR_Z, -0.98),
      createDoor(glass, 1, 0.5, CORRIDOR_DOOR_Z, 0.98),
    ];
    const furniture = new Mesh(
      mergeColoredGeometries(createReceptionParts()),
      new ShaderMaterial({
        uniforms: { ...uniforms, uAccess: this.access },
        vertexShader: receptionVertex,
        fragmentShader: sharedUniforms + toneMapChunk + receptionFragment,
      }),
    );
    const greeting = createImagePanel(paintGreeting(fontFamily), [1.55, 0.2325], { value: 1 }, 3);
    greeting.position.set(0, 2.925, 8.735);
    this.object.add(
      furniture,
      greeting,
      this.createMonitorWall(uniforms, -1),
      this.createMonitorWall(uniforms, 1),
      ...[...this.streetDoors, ...this.corridorDoors].map(({ mesh }) => mesh),
    );
  }

  /** As portas se abrem conforme a câmera chega perto. */
  update(cameraZ: number): void {
    this.access.value = clamp((14.4 - cameraZ) / 1.2);
    const slide = (doors: readonly SlidingDoor[], opening: number) =>
      doors.forEach(({ mesh, closedX, travel }) => (mesh.position.x = closedX + travel * opening));
    slide(this.streetDoors, smootherStep((34 - cameraZ) / 9));
    slide(this.corridorDoors, smootherStep((13.2 - cameraZ) / 3.4));
  }

  private createMonitorWall(uniforms: StationContext["uniforms"], side: 1 | -1): Mesh {
    const wall = new Mesh(
      new PlaneGeometry(...MONITOR_SIZE),
      new ShaderMaterial({
        uniforms,
        vertexShader: surfaceVertex,
        fragmentShader: sharedUniforms + randomChunk + toneMapChunk + monitorWallFragment,
      }),
    );
    wall.rotation.y = (-side * Math.PI) / 2;
    wall.position.set(side * 3.04, 1.75, 11);
    return wall;
  }
}
