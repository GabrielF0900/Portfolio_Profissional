import { clamp, smootherStep } from "@/shared/math/interpolation";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { cone, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, setScale } from "../motion";

const TYPING_DOTS_Y = -0.29;

/** Balão de conversa com a ponta em um dos lados. */
function createSpeechBubble(color: Rgb, side: -1 | 1): ColoredPart[] {
  return [
    roundedBox([0.86, 0.48, 0.14], [0, 0, 0], color, { rounding: 0.12 }),
    cone([0.1, 0.22], [side * 0.28, -0.29, 0], color, {
      sides: 4,
      turn: [Math.PI, Math.PI / 4, 0],
    }),
  ];
}

/** Uma mensagem chega e a resposta aparece com o aviso de quem está digitando. */
export const liveChat: MiniatureRecipe = (addPart) => {
  const received = addPart(createSpeechBubble(colors.blue, -1), [-0.24, 0.3, 0.05]);
  const reply = addPart(createSpeechBubble([0.2, 0.7, 0.48], 1), [0.24, -0.3, 0.18]);
  const typingDots = [-1, 0, 1].map((step) =>
    addPart([sphere(0.055, [0, 0, 0], colors.white)], [0.24 + step * 0.19, TYPING_DOTS_Y, 0.28]),
  );
  const textLines = [0.56, 0.38].map((width, index) =>
    addPart(
      [roundedBox([width, 0.055, 0.02], [width / 2, 0, 0], colors.white, { rounding: 0.02 })],
      [-0.52, 0.38 - index * 0.14, 0.14],
    ),
  );
  const onlineLight = addPart([sphere(0.075, [0, 0, 0], colors.greenLight)], [0.18, 0.52, 0.1]);

  return (time) => {
    const progress = getCycleProgress(time, 0.24);
    received.scale.setScalar(0.92 + 0.08 * smootherStep(progress * 9));
    received.position.y = 0.3 + Math.sin(time) * 0.015;
    textLines.forEach((line, index) => {
      line.scale.x = Math.max(0.001, smootherStep(progress * 5 - index * 0.7));
    });

    const replyGrowth = smootherStep((progress - 0.34) * 6);
    const replyScale = replyGrowth * clamp((1 - progress) * 14);
    setScale(reply, replyScale);
    typingDots.forEach((dot, index) => {
      setScale(dot, replyScale);
      dot.position.y =
        TYPING_DOTS_Y + Math.max(0, Math.sin(time * 5 - index * 0.9)) * 0.07 * replyGrowth;
    });
    onlineLight.scale.setScalar(1 + 0.15 * Math.sin(time * 4));
  };
};
