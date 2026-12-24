import { lerp } from "@/shared/math/interpolation";
import { ring, roundedBox, sphere, tube } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { fadeAtEnds, getCycleProgress, setScale } from "../motion";

/** Urgente, em andamento e resolvido. */
const priorities = [
  { stripe: colors.red, light: colors.redLight },
  { stripe: colors.orange, light: colors.amberLight },
  { stripe: colors.green, light: colors.greenLight },
];

function createHeadset() {
  return [
    ring([0.46, 0.05], [0, 0.12, 0], colors.white, { arc: Math.PI }),
    ...[-1, 1].flatMap((side) => [
      roundedBox([0.17, 0.36, 0.26], [side * 0.47, 0.02, 0], colors.blue, { rounding: 0.07 }),
      roundedBox([0.06, 0.3, 0.22], [side * 0.37, 0.02, 0], colors.dark),
    ]),
    tube(
      [
        [-0.48, -0.14, 0.04],
        [-0.46, -0.38, 0.14],
        [-0.26, -0.5, 0.28],
        [-0.1, -0.5, 0.32],
      ],
      0.022,
      colors.gray,
    ),
    sphere(0.065, [-0.06, -0.5, 0.33], colors.dark, { stretch: [1.3, 0.9, 0.9] }),
  ];
}

/** Chamados sobem pelo fone de atendimento, cada um com a sua prioridade. */
export const supportTickets: MiniatureRecipe = (addPart) => {
  addPart(createHeadset());
  const tickets = priorities.map(({ stripe, light }) =>
    addPart([
      roundedBox([0.5, 0.24, 0.04], [0, 0, 0], colors.white),
      roundedBox([0.07, 0.24, 0.045], [-0.215, 0, 0], stripe, { rounding: 0.01 }),
      roundedBox([0.24, 0.03, 0.01], [0.02, 0.045, 0.025], colors.dark, { rounding: 0.005 }),
      roundedBox([0.17, 0.025, 0.01], [-0.015, -0.03, 0.025], colors.gray, { rounding: 0.005 }),
      sphere(0.026, [0.18, -0.04, 0.025], light),
    ]),
  );
  const microphoneLight = addPart(
    [sphere(0.05, [0, 0, 0], colors.greenLight)],
    [-0.06, -0.5, 0.38],
  );

  return (time) => {
    tickets.forEach((ticket, index) => {
      const progress = getCycleProgress(time, 0.28, index / tickets.length);
      const arc = Math.sin(progress * Math.PI);
      ticket.position.set(0.02 + arc * 0.03, lerp(-0.42, 0.42, progress), 0.3 + arc * 0.24);
      ticket.rotation.set(-0.1, Math.sin(time * 0.8 + index) * 0.15, 0);
      setScale(ticket, fadeAtEnds(progress, 6));
    });
    microphoneLight.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(time * 5)));
  };
};
