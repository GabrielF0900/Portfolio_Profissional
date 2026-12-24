import type { CanvasTexture } from "three";
import { createGradient, paintTexture, traceRoundedRectangle } from "@/shared/three/canvas-texture";
import type { kanbanBoardData } from "../../../../infrastructure/kanban-board-data";
import { traceCardIcon } from "./trace-card-icon";

type CardData = (typeof kanbanBoardData.cards)[number];
type ColumnData = (typeof kanbanBoardData.columns)[number];

/** Cartão do quadro. O shader desenha por cima a barra de progresso e o sinal de feito. */
export function paintKanbanCard(card: CardData, fontFamily: string): CanvasTexture {
  const { title, icon, color } = card;
  return paintTexture(900, 528, (context) => {
    context.fillStyle = createGradient(context, { x: 620, y: 528 }, [
      [0, "rgba(58,112,240,.98)"],
      [0.45, "rgba(28,60,164,.98)"],
      [1, "rgba(13,28,92,.98)"],
    ]);
    traceRoundedRectangle(context, [12, 12, 876, 504], 52);
    context.fill();
    context.save();
    context.clip();
    /* brilho da cor do cartão, que nasce no canto do ícone */
    const glow = context.createRadialGradient(110, 110, 20, 110, 110, 560);
    glow.addColorStop(0, `${color}88`);
    glow.addColorStop(1, `${color}00`);
    context.fillStyle = glow;
    context.fillRect(0, 0, 900, 528);
    context.fillStyle = color;
    context.fillRect(12, 12, 20, 504);
    context.restore();
    context.lineWidth = 8;
    context.strokeStyle = createGradient(context, { x: 900, y: 528 }, [
      [0, "#e2f3ff"],
      [0.5, "#8ccaff"],
      [1, color],
    ]);
    traceRoundedRectangle(context, [12, 12, 876, 504], 52);
    context.stroke();

    context.fillStyle = color;
    traceRoundedRectangle(context, [70, 66, 132, 132], 36);
    context.fill();
    context.strokeStyle = "#07123c";
    traceCardIcon(context, icon, { x: 92, y: 88, size: 88 });

    context.fillStyle = "#fff";
    const fontSize = title.length > 11 ? 78 : 92;
    context.font = `700 ${fontSize}px ${fontFamily}`;
    context.fillText(title, 236, 162);

    context.fillStyle = "rgba(214,230,255,.86)";
    traceRoundedRectangle(context, [70, 244, 700, 22], 11);
    context.fill();
    context.fillStyle = "rgba(214,230,255,.58)";
    traceRoundedRectangle(context, [70, 294, 520, 22], 11);
    context.fill();
  });
}

export function paintKanbanColumn(column: ColumnData, fontFamily: string): CanvasTexture {
  const { title, color } = column;
  return paintTexture(768, 1650, (context) => {
    const frame = [12, 12, 744, 1626] as const;
    traceRoundedRectangle(context, frame, 60);
    context.fillStyle = createGradient(context, { x: 0, y: 1650 }, [
      [0, "rgba(38,82,204,.82)"],
      [0.4, "rgba(17,40,122,.66)"],
      [1, "rgba(9,22,78,.5)"],
    ]);
    context.fill();
    context.save();
    context.clip();
    context.fillStyle = createGradient(context, { x: 0, y: 420 }, [
      [0, `${color}66`],
      [1, `${color}00`],
    ]);
    context.fillRect(0, 0, 768, 420);
    context.fillStyle = color;
    context.fillRect(12, 12, 744, 14);
    context.restore();
    context.lineWidth = 8;
    context.strokeStyle = createGradient(context, { x: 0, y: 1650 }, [
      [0, color],
      [0.4, "#8fc4ff"],
      [1, "rgba(120,160,255,.5)"],
    ]);
    traceRoundedRectangle(context, frame, 60);
    context.stroke();

    context.fillStyle = color;
    context.beginPath();
    context.arc(84, 116, 20, 0, 2 * Math.PI);
    context.fill();
    context.fillStyle = "#fff";
    context.font = `700 72px ${fontFamily}`;
    context.fillText(title, 126, 141);
  });
}
