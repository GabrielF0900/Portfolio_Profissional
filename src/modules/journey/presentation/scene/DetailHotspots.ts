import { Vector3 } from "three";
import { clamp } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { DetailTarget } from "@/shared/three/station/OrbitalStation";

interface ScreenBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** O objeto balança de leve. A área clicável só o acompanha quando ele muda de lugar. */
const MOVEMENT_TOLERANCE = 9;

/** Mantém os botões invisíveis por cima dos objetos 3D que abrem um detalhe. */
export class DetailHotspots {
  private readonly boxes = new Map<string, ScreenBox>();
  private readonly corner = new Vector3();

  constructor(private readonly buttons: ReadonlyMap<string, HTMLElement>) {}

  update(frame: FrameContext, targets: readonly DetailTarget[]): void {
    this.buttons.forEach((button, id) => {
      const target = targets.find((candidate) => candidate.id === id);
      if (target) this.follow(button, target, frame);
      else this.hide(button, id);
    });
  }

  private hide(button: HTMLElement, id: string): void {
    if (this.boxes.delete(id)) button.style.visibility = "hidden";
  }

  private follow(button: HTMLElement, target: DetailTarget, frame: FrameContext): void {
    const box = this.projectBox(target, frame);
    const previous = this.boxes.get(target.id);
    if (previous && !this.hasMoved(previous, box)) return;
    this.boxes.set(target.id, box);
    button.style.width = `${box.width}px`;
    button.style.height = `${box.height}px`;
    button.style.transform = `translate(${box.left}px, ${box.top}px)`;
    button.style.visibility = "visible";
  }

  private hasMoved(previous: ScreenBox, next: ScreenBox): boolean {
    return (Object.keys(next) as (keyof ScreenBox)[]).some(
      (side) => Math.abs(next[side] - previous[side]) >= MOVEMENT_TOLERANCE,
    );
  }

  private projectBox(target: DetailTarget, { camera, viewport }: FrameContext): ScreenBox {
    const { object, halfWidth, halfHeight } = target;
    const horizontal: number[] = [];
    const vertical: number[] = [];
    object.updateWorldMatrix(true, false);
    for (const x of [-halfWidth, halfWidth]) {
      for (const y of [-halfHeight, halfHeight]) {
        this.corner.set(x, y, 0).applyMatrix4(object.matrixWorld).project(camera);
        horizontal.push((clamp(this.corner.x, -1, 1) + 1) * (viewport.width / 2));
        vertical.push((1 - clamp(this.corner.y, -1, 1)) * (viewport.height / 2));
      }
    }
    const left = Math.min(...horizontal);
    const top = Math.min(...vertical);
    return {
      left,
      top,
      width: Math.max(...horizontal) - left,
      height: Math.max(...vertical) - top,
    };
  }
}
