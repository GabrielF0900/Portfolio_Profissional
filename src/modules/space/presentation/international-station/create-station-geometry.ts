import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  mergeColoredGeometries,
  type ColoredPart,
  type Rgb,
} from "@/shared/three/merge-colored-geometries";
import { rotated } from "@/shared/three/station/part-geometry";
import {
  box,
  cone,
  cylinder,
  ring,
  roundedBox,
  sphere,
  tube,
  type Point3,
} from "@/shared/three/station/solid-shapes";

/**
 * Peças em metros, nas proporções da estação real. A treliça fica no eixo x, a proa no z
 * e o lado oposto à Terra no y.
 */
export const TRUSS_LENGTH = 109;
const TRUSS_HALF_WIDTH = 2.2;
const TRUSS_Y = 5;
const TRUSS_BAYS = 26;
/** Eixos em que ficam os quatro pares de asas solares. */
const WING_POSITIONS = [-49, -35, 35, 49];
/** As asas acompanham o Sol, inclinadas em relação à treliça. */
const WING_TILT = 0.5;

const white: Rgb = [0.86, 0.87, 0.89];
const offWhite: Rgb = [0.74, 0.75, 0.76];
const aluminium: Rgb = [0.56, 0.59, 0.64];
const darkMetal: Rgb = [0.2, 0.22, 0.27];
const blanket: Rgb = [0.62, 0.55, 0.42];
const gold: Rgb = [0.86, 0.58, 0.2];
const darkBlue: Rgb = [0.08, 0.13, 0.36];
const litWindow: Rgb = [2.6, 1.9, 1.05];
const redLamp: Rgb = [2.8, 0.3, 0.2];
const greenLamp: Rgb = [0.25, 2.4, 0.7];

const ALONG_Z: Point3 = [Math.PI / 2, 0, 0];
const ALONG_X: Point3 = [0, 0, Math.PI / 2];

/** Barra fina entre dois pontos do mesmo plano ou não. */
function strut(start: Point3, end: Point3, thickness: number, color: Rgb): ColoredPart {
  return { ...tube([start, end], thickness, color, 1) };
}

/** Treliça de quatro longarinas, com quadros e diagonais. */
function createTruss(): ColoredPart[] {
  const parts: ColoredPart[] = [];
  const corners: readonly (readonly [number, number])[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const toPoint = (x: number, [z, y]: readonly [number, number]): Point3 => [
    x,
    TRUSS_Y + y * TRUSS_HALF_WIDTH,
    z * TRUSS_HALF_WIDTH,
  ];
  const half = TRUSS_LENGTH / 2;
  const bay = TRUSS_LENGTH / TRUSS_BAYS;
  corners.forEach((corner, side) => {
    const nextCorner = corners[(side + 1) % corners.length];
    parts.push(box([TRUSS_LENGTH, 0.42, 0.42], toPoint(0, corner), offWhite));
    for (let i = 0; i <= TRUSS_BAYS; i++) {
      const x = -half + i * bay;
      parts.push(strut(toPoint(x, corner), toPoint(x, nextCorner), 0.16, aluminium));
      if (i === TRUSS_BAYS) continue;
      const [from, to] = i % 2 ? [corner, nextCorner] : [nextCorner, corner];
      parts.push(strut(toPoint(x, from), toPoint(x + bay, to), 0.12, aluminium));
    }
  });
  /* equipamentos presos entre as longarinas */
  for (let x = -44; x <= 44; x += 8) {
    const isGold = Math.abs(x) % 16 === 12;
    parts.push(roundedBox([3.8, 2.6, 2.8], [x, TRUSS_Y, 0], isGold ? gold : white, { rounding: 0.3 }));
  }
  return parts;
}

/** Mastros, caixas e juntas que seguram cada par de asas. */
function createWingSupports(): ColoredPart[] {
  return WING_POSITIONS.flatMap((x) => [
    cylinder([1.7, 1.7, 2.4], [x, TRUSS_Y, 0], darkMetal, { turn: ALONG_X }),
    roundedBox([4.6, 1.8, 5.4], [x, TRUSS_Y, 0], white, { rounding: 0.3 }),
    ...[-1, 1].map((side) => {
      const reach = side * 40;
      return strut(
        [x, TRUSS_Y, 0],
        [x, TRUSS_Y - Math.sin(WING_TILT) * reach, Math.cos(WING_TILT) * reach],
        0.26,
        gold,
      );
    }),
    /* radiador de cada módulo de energia */
    box([2.4, 11, 0.22], [x + Math.sign(x) * -4.2, TRUSS_Y - 7, 0.4], white),
  ]);
}

/** Radiadores centrais: três painéis sanfonados de cada lado. */
function createRadiators(): ColoredPart[] {
  return [-1, 1].flatMap((side) =>
    [-1, 0, 1].flatMap((column) => {
      const x = side * 13 + column * 3.7;
      return [
        ...Array.from({ length: 7 }, (_, i) =>
          box([3.3, 0.16, 2.9], [x, TRUSS_Y - 0.6 - i * 0.12, -5 - i * 3.1], i % 2 ? white : offWhite),
        ),
        strut([x, TRUSS_Y - 0.4, -2], [x, TRUSS_Y - 1.4, -24], 0.13, aluminium),
      ];
    }),
  );
}

/** Módulo pressurizado, com anéis, tampas e mantas. */
function createModule(
  length: number,
  radius: number,
  [x, y, z]: Point3,
  color: Rgb,
  axis: "x" | "y" | "z" = "z",
): ColoredPart[] {
  const turn: Point3 = axis === "z" ? ALONG_Z : axis === "x" ? ALONG_X : [0, 0, 0];
  const move = (offset: number): Point3 =>
    axis === "z" ? [x, y, z + offset] : axis === "x" ? [x + offset, y, z] : [x, y + offset, z];
  const ringTurn: Point3 =
    axis === "z" ? [0, 0, 0] : axis === "x" ? [0, Math.PI / 2, 0] : [Math.PI / 2, 0, 0];
  const cap = radius * 0.45;
  /* girado, o topo do cilindro aponta para +z ou -x */
  const direction = axis === "x" ? -1 : 1;
  return [
    cylinder([radius, radius, length - cap * 2], move(0), color, { turn, sides: 32 }),
    cylinder([radius * 0.56, radius, cap], move((direction * (length - cap)) / 2), offWhite, { turn, sides: 32 }),
    cylinder([radius, radius * 0.56, cap], move((-direction * (length - cap)) / 2), offWhite, { turn, sides: 32 }),
    ...[-0.36, 0, 0.36].map((share) =>
      ring([radius + 0.02, 0.09], move(share * length), aluminium, { turn: ringTurn }),
    ),
  ];
}

function createSmallWing(at: Point3, width: number, color: Rgb): ColoredPart[] {
  const [x, y, z] = at;
  return [-1, 1].flatMap((side) => [
    box([width, 0.14, 3], [x + side * (width / 2 + 2.4), y, z], color),
    ...[0.2, 0.4, 0.6, 0.8].map((share) =>
      box([0.1, 0.2, 3.04], [x + side * (2.4 + width * share), y, z], aluminium),
    ),
  ]);
}

function createModules(): ColoredPart[] {
  return [
    /* da popa à proa: Zvezda, Zarya, Unity, Destiny e Harmony */
    ...createModule(13, 2.05, [0, 0, -30], offWhite),
    ...createSmallWing([0, 0, -33], 12, darkBlue),
    ...createModule(12.6, 2.05, [0, 0, -16.8], blanket),
    ...createSmallWing([0, 0, -18], 9, darkBlue),
    ...createModule(5.6, 2.25, [0, 0, -7.4], white),
    ...createModule(8.6, 2.2, [0, 0, 0], white),
    ...createModule(7.2, 2.2, [0, 0, 8.2], white),
    /* Columbus e Kibo, de um lado e do outro da proa */
    ...createModule(7, 2.2, [6.2, 0, 8.6], white, "x"),
    ...createModule(11.2, 2.2, [-8.4, 0, 8.6], white, "x"),
    ...createModule(4, 2.2, [-10.4, 4.1, 8.6], offWhite, "y"),
    box([5.6, 0.5, 5], [-17, -0.8, 8.6], offWhite),
    /* Quest, Tranquility e a cúpula de vidro */
    ...createModule(5.6, 2, [5.2, 0, -7.4], white, "x"),
    ...createModule(6.6, 2.2, [-5.8, 0, -7.4], white, "x"),
    cylinder([1.5, 0.9, 1.5], [-6, -2.8, -7.4], darkMetal, { sides: 7 }),
    cylinder([0.8, 0.5, 0.3], [-6, -3.6, -7.4], litWindow, { sides: 7 }),
    /* Dragon na proa, com a cápsula em cone, e Soyuz e Progress atrás */
    cylinder([1.1, 1.95, 3.2], [0, 0, 14.2], white, { turn: ALONG_Z }),
    cylinder([1.95, 1.95, 1.2], [0, 0, 12.2], darkMetal, { turn: ALONG_Z }),
    sphere(1.12, [0, 0, 15.8], offWhite, { stretch: [1, 1, 0.5] }),
    ...createModule(6.4, 1.35, [0, -5.4, -16], blanket, "y"),
    ...createSmallWing([0, -6.4, -16], 4, darkBlue),
    ...createModule(6.4, 1.35, [0, 0, -40], blanket),
    ...createSmallWing([0, 0, -41], 4, darkBlue),
    cone([1.2, 1.6], [0, 0, -44], darkMetal, { turn: [-Math.PI / 2, 0, 0] }),
    /* ligação com a treliça */
    cylinder([1, 1, 3], [0, 2.6, 0], aluminium),
  ];
}

/** Braço robótico, antenas e luzes de navegação. */
function createDetails(): ColoredPart[] {
  const windows = [-32, -29, -26, 1.8, 9.6].flatMap((z) => [
    sphere(0.3, [1.95, 0.7, z], litWindow),
    sphere(0.3, [-1.95, 0.7, z], litWindow),
  ]);
  return [
    ...windows,
    tube([[3, 6.5, 3], [6, 12, 7], [12, 13, 12]], 0.42, white, 18),
    tube([[12, 13, 12], [15, 9.5, 17], [17, 5, 19]], 0.42, white, 18),
    sphere(0.75, [12, 13, 12], darkMetal),
    sphere(0.7, [17, 5, 19], gold),
    ...[-20, 20].flatMap((x) => [
      strut([x, TRUSS_Y + 2, 0], [x, TRUSS_Y + 5.4, 0], 0.14, aluminium),
      cylinder([1.5, 0.3, 0.8], [x, TRUSS_Y + 5.8, 0], white),
    ]),
    sphere(0.55, [TRUSS_LENGTH / 2, TRUSS_Y, 0], greenLamp),
    sphere(0.55, [-TRUSS_LENGTH / 2, TRUSS_Y, 0], redLamp),
  ];
}

export function createStationStructure(): BufferGeometry {
  return mergeColoredGeometries([
    ...createTruss(),
    ...createWingSupports(),
    ...createRadiators(),
    ...createModules(),
    ...createDetails(),
  ]);
}

/** Dezesseis mantas de células solares, duas em cada asa. */
export function createSolarWings(): BufferGeometry {
  const blankets = WING_POSITIONS.flatMap((x) =>
    [-1, 1].flatMap((side) =>
      [-1, 1].map((half) =>
        rotated(
          new BoxGeometry(4.7, 0.12, 33).translate(half * 2.75, 0, side * 22.5),
          WING_TILT,
        ).translate(x, TRUSS_Y, 0),
      ),
    ),
  );
  return mergeGeometries(blankets);
}
