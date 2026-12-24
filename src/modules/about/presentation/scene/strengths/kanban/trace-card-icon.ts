import type { KanbanCardIcon } from "../../../../infrastructure/kanban-board-data";

/** Desenhos em uma grade de 24 por 24, com linhas. */
const iconPaths: Readonly<Record<KanbanCardIcon, string>> = {
  checklist: "M4 6l2 2 3-4M4 16l2 2 3-4M13 6h7M13 17h7",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  code: "M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16",
  review: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21M8 10.5l2 2 3.5-4",
  flask: "M9 3h6M10 3v6l-6 10a1.5 1.5 0 0 0 1.4 2h13.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7 15h10",
  rocket:
    "M12 3c4 2 5.5 6 5 11l-3 3h-4l-3-3c-.5-5 1-9 5-11zM12 8v2.5M7 13l-3 3 1 3 3-2M17 13l3 3-1 3-3-2M12 19v2.5",
  book: "M12 6c-2-2-5-2.500-9-2v14c4-.5 7 0 9 2 2-2 5-2.500 9-2V4c-4-.5-7 0-9 2zM12 6v14",
};

export function traceCardIcon(
  context: CanvasRenderingContext2D,
  icon: KanbanCardIcon,
  { x, y, size }: { x: number; y: number; size: number },
): void {
  context.save();
  context.translate(x, y);
  context.scale(size / 24, size / 24);
  context.lineWidth = 2.1;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke(new Path2D(iconPaths[icon]));
  context.restore();
}
