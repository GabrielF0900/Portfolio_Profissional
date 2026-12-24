import { Group, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, type Object3D } from "three";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { ProjectMiniature, type MiniatureProject } from "./ProjectMiniature";
import miniatureBackdrop from "./shaders/miniature-backdrop.frag.glsl";

const FADE_SPEED = 2.4;

/** Palco no centro do índice, sempre de frente para a câmera. Mostra uma miniatura por vez. */
export class MiniatureStage {
  readonly object = new Group();
  private readonly miniatures = new Map<string, ProjectMiniature>();
  private readonly backdropOpacity = { value: 0 };
  private readonly stationRotation = new Quaternion();
  private readonly rotationMatrix = new Matrix4();
  private emphasisValue = 0;

  constructor(
    private readonly context: StationContext,
    private readonly projects: readonly MiniatureProject[],
  ) {
    this.object.add(this.createBackdrop());
    /* a primeira miniatura já nasce pronta, para os shaders serem compilados com a cena */
    if (projects[0]) this.getMiniature(projects[0]);
  }

  /** De 0 a 1, conforme uma miniatura ocupa o centro da estação. */
  get emphasis(): number {
    return this.emphasisValue;
  }

  update(
    frame: StationFrame,
    { activeIndex, stationOpacity }: { activeIndex: number | null; stationOpacity: number },
  ): void {
    const project = activeIndex === null ? undefined : this.projects[activeIndex];
    const active = project && this.getMiniature(project);
    this.emphasisValue +=
      (Number(active !== undefined) - this.emphasisValue) *
      (1 - Math.exp(-frame.deltaSeconds * FADE_SPEED));
    this.backdropOpacity.value = this.emphasisValue * stationOpacity;
    this.miniatures.forEach((miniature) =>
      miniature.update(frame, miniature === active, stationOpacity),
    );
  }

  faceCamera(station: Object3D, camera: Object3D): void {
    station.updateWorldMatrix(true, false);
    this.rotationMatrix.extractRotation(station.matrixWorld);
    this.stationRotation.setFromRotationMatrix(this.rotationMatrix).invert();
    this.object.quaternion.copy(this.stationRotation).multiply(camera.quaternion);
  }

  /** As miniaturas só são montadas quando aparecem pela primeira vez. */
  private getMiniature(project: MiniatureProject): ProjectMiniature {
    const existing = this.miniatures.get(project.slug);
    if (existing) return existing;
    const miniature = new ProjectMiniature(this.context, project);
    this.miniatures.set(project.slug, miniature);
    this.object.add(miniature.object);
    return miniature;
  }

  /** Escurece o fundo para a miniatura se destacar da rede. */
  private createBackdrop(): Mesh {
    const backdrop = new Mesh(
      new PlaneGeometry(2.3, 2.3),
      new ShaderMaterial({
        uniforms: { uOpacity: this.backdropOpacity },
        transparent: true,
        depthWrite: false,
        vertexShader: planeVertex,
        fragmentShader: miniatureBackdrop,
      }),
    );
    backdrop.position.set(0, -0.05, -0.75);
    backdrop.renderOrder = 3.05;
    return backdrop;
  }
}
