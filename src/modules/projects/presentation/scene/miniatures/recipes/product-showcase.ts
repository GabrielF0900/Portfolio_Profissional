import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { cone, cylinder, ring, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { EasedValue } from "../motion";

const AWNING_STRIPES = [0, 1, 2, 3, 4, 5, 6];
const SHELF_Z = 0.04;

function createShop(): ColoredPart[] {
  return [
    roundedBox([1.44, 1.1, 0.06], [0, -0.05, -0.28], [0.14, 0.22, 0.48]),
    roundedBox([0.07, 1.12, 0.6], [-0.72, -0.05, 0], colors.white),
    roundedBox([0.07, 1.12, 0.6], [0.72, -0.05, 0], colors.white),
    roundedBox([1.5, 0.07, 0.62], [0, -0.58, 0], colors.white),
    roundedBox([1.38, 0.04, 0.5], [0, -0.08, -0.02], colors.gray),
    roundedBox([1.3, 0.02, 0.02], [0, -0.105, 0.23], colors.amberLight, { rounding: 0.006 }),
    roundedBox([1.3, 0.02, 0.02], [0, 0.4, 0.23], colors.amberLight, { rounding: 0.006 }),
    ...AWNING_STRIPES.flatMap((stripe) => {
      const x = -0.666 + stripe * 0.222;
      const color = stripe % 2 === 0 ? colors.orange : colors.white;
      return [
        roundedBox([0.222, 0.05, 0.46], [x, 0.54, 0.22], color, {
          rounding: 0.02,
          turn: [0.42, 0, 0],
        }),
        cylinder([0.111, 0.111, 0.03], [x, 0.42, 0.43], color, {
          sides: 20,
          turn: [Math.PI / 2, 0, 0],
        }),
      ];
    }),
  ];
}

const productsOnDisplay: readonly { x: number; y: number; parts: readonly ColoredPart[] }[] = [
  {
    x: -0.42,
    y: 0.08,
    parts: [
      roundedBox([0.24, 0.26, 0.2], [0, 0, 0], colors.blue),
      roundedBox([0.05, 0.27, 0.21], [0, 0, 0], colors.white, { rounding: 0.008 }),
    ],
  },
  {
    x: 0,
    y: 0.09,
    parts: [
      cylinder([0.07, 0.09, 0.26], [0, -0.02, 0], colors.green),
      cylinder([0.035, 0.035, 0.09], [0, 0.14, 0], colors.white),
    ],
  },
  {
    x: 0.42,
    y: 0.07,
    parts: [
      sphere(0.13, [0, 0, 0], colors.red),
      ring([0.132, 0.012], [0, 0, 0], colors.white, { turn: [0.6, 0, 0] }),
    ],
  },
  {
    x: -0.42,
    y: -0.43,
    parts: [
      cylinder([0.1, 0.075, 0.19], [0, 0, 0], colors.white),
      ring([0.05, 0.015], [0.12, 0, 0], colors.white),
    ],
  },
  {
    x: 0,
    y: -0.39,
    parts: [
      roundedBox([0.2, 0.3, 0.05], [0, 0, 0], colors.dark),
      roundedBox([0.17, 0.25, 0.02], [0, 0, 0.025], colors.blueLight, { rounding: 0.01 }),
    ],
  },
  { x: 0.42, y: -0.41, parts: [cone([0.13, 0.26], [0, 0, 0], colors.orange, { sides: 4 })] },
];

/** Vitrine em que cada produto vem para a frente na sua vez. */
export const productShowcase: MiniatureRecipe = (addPart) => {
  addPart(createShop());
  const products = productsOnDisplay.map(({ x, y, parts }) => ({
    item: addPart(parts, [x, y, SHELF_Z]),
    spotlight: new EasedValue(5),
  }));

  return (time, deltaSeconds) => {
    const highlightedIndex = Math.floor(time * 0.8) % products.length;
    products.forEach(({ item, spotlight }, index) => {
      const strength = spotlight.follow(Number(index === highlightedIndex), deltaSeconds);
      item.rotation.y = time * 0.5 + index + strength * 0.6;
      item.position.z = SHELF_Z + strength * 0.2;
      item.scale.setScalar(1 + strength * 0.25);
    });
  };
};
