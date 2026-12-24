import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";

const { steel, mediumSteel, darkSteel, blue, windowLight, cyanLight } = stationColors;
const ORANGE_LIGHT: Rgb = [2.2, 1.1, 0.4];
const WHEEL_RADIUS = 0.36;
const INNER_RING_RADIUS = 0.215;
const WINDOW_COUNT = 30;

/** Vinte e quatro emendas escuras dividem o aro em módulos. */
function getWheelColor(x: number, y: number, z: number): Rgb {
  const segment = (Math.atan2(y, x) / Math.PI) * 12;
  if (Math.abs(segment - Math.round(segment)) < 0.1) return darkSteel;
  return Math.abs(z) > 0.03 ? steel : mediumSteel;
}

function createWindows(): ColoredPart[] {
  const windows: ColoredPart[] = [];
  for (let i = 0; i < WINDOW_COUNT; i++) {
    if (i % 5 === 4) continue;
    const angle = (i / WINDOW_COUNT) * 2 * Math.PI;
    const pane = rotated(new BoxGeometry(0.03, 0.012, 0.012), 0, 0, angle + Math.PI / 2);
    windows.push({
      geometry: placed(
        pane,
        Math.cos(angle) * WHEEL_RADIUS,
        Math.sin(angle) * WHEEL_RADIUS,
        0.04,
      ),
      color: windowLight,
    });
  }
  return windows;
}

function createDockingPorts(): ColoredPart[] {
  return Array.from({ length: 8 }, (_, i): ColoredPart[] => {
    const angle = (i * Math.PI) / 4;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const isDark = i % 2 === 1;
    const port = rotated(new BoxGeometry(0.045, 0.1, 0.055), 0, 0, angle);
    const beacon = new SphereGeometry(0.01, 8, 6);
    return [
      {
        geometry: placed(port, x * (WHEEL_RADIUS + 0.048), y * (WHEEL_RADIUS + 0.048), 0),
        color: isDark ? [0.5, 0.55, 0.66] : [0.74, 0.78, 0.86],
      },
      {
        geometry: placed(beacon, x * (WHEEL_RADIUS + 0.08), y * (WHEEL_RADIUS + 0.08), 0.01),
        color: isDark ? ORANGE_LIGHT : cyanLight,
      },
    ];
  }).flat();
}

function createSpokes(): ColoredPart[] {
  const middle = (WHEEL_RADIUS + 0.09) / 2;
  return Array.from({ length: 4 }, (_, i) => {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const spoke = new CylinderGeometry(0.012, 0.012, WHEEL_RADIUS - 0.09, 8);
    return {
      geometry: placed(
        rotated(spoke, 0, 0, angle - Math.PI / 2),
        Math.cos(angle) * middle,
        Math.sin(angle) * middle,
        0,
      ),
      color: darkSteel,
    };
  });
}

export function createWheelParts(): ColoredPart[] {
  return [
    { geometry: new TorusGeometry(WHEEL_RADIUS, 0.04, 16, 96), color: getWheelColor },
    { geometry: placed(new TorusGeometry(WHEEL_RADIUS - 0.03, 0.004, 8, 120), 0, 0, 0.032), color: cyanLight },
    { geometry: placed(new TorusGeometry(WHEEL_RADIUS + 0.03, 0.003, 8, 120), 0, 0, 0.032), color: ORANGE_LIGHT },
    ...createWindows(),
    ...createDockingPorts(),
    ...createSpokes(),
  ];
}

/** Asas de energia atrás do aro, com braços e luzes de ponta. */
export function createSolarWingParts(): ColoredPart[] {
  return [-1, 1].flatMap((side): ColoredPart[] => [
    {
      geometry: placed(
        rotated(new CylinderGeometry(0.008, 0.008, 0.6, 8), 0, 0, Math.PI / 2),
        side * 0.3,
        0,
        -0.2,
      ),
      color: mediumSteel,
    },
    ...[0.2, 0.36, 0.52].map(
      (x): ColoredPart => ({
        geometry: placed(new BoxGeometry(0.145, 0.2, 0.006), side * x, 0, -0.2),
        color: [0.07, 0.18, 0.62],
      }),
    ),
    {
      geometry: placed(new SphereGeometry(0.012, 10, 8), side * 0.605, 0, -0.2),
      color: side > 0 ? [0.5, 2.4, 1.2] : [2.6, 0.5, 0.4],
    },
  ]);
}

/** Anel de dentro, que gira ao contrário do aro. */
export function createInnerRingParts(): ColoredPart[] {
  const teeth = Array.from({ length: 12 }, (_, i): ColoredPart => {
    const angle = (i * Math.PI) / 6;
    return {
      geometry: placed(
        rotated(new BoxGeometry(0.022, 0.044, 0.03), 0, 0, angle),
        Math.cos(angle) * INNER_RING_RADIUS,
        Math.sin(angle) * INNER_RING_RADIUS,
        0,
      ),
      color: i % 3 ? blue : cyanLight,
    };
  });
  return [
    { geometry: new TorusGeometry(INNER_RING_RADIUS, 0.01, 10, 72), color: [0.7, 0.75, 0.85] },
    ...teeth,
  ];
}

export function createHubParts(): ColoredPart[] {
  const quarterTurn = Math.PI / 2;
  const collar = rotated(new CylinderGeometry(0.105, 0.085, 0.05, 24), quarterTurn);
  const antenna = rotated(new CylinderGeometry(0.03, 0.05, 0.2, 12), quarterTurn);
  const rings = Array.from({ length: 3 }, (_, i): ColoredPart => ({
    geometry: placed(new TorusGeometry(0.092 + 0.006 * i, 0.004, 6, 40), 0, 0, 0.08 - 0.06 * i),
    color: cyanLight,
  }));
  return [
    { geometry: rotated(new CylinderGeometry(0.085, 0.105, 0.26, 24), quarterTurn), color: steel },
    { geometry: placed(collar, 0, 0, 0.14), color: [0.8, 0.84, 0.9] },
    { geometry: placed(antenna, 0, 0, -0.22), color: darkSteel },
    ...rings,
  ];
}

export function createShipParts(): ColoredPart[] {
  return [
    {
      geometry: rotated(new ConeGeometry(0.02, 0.074, 12), 0, 0, -Math.PI / 2),
      color: [0.86, 0.9, 0.97],
    },
    { geometry: placed(new BoxGeometry(0.03, 0.007, 0.07), -0.017, 0, 0), color: blue },
    { geometry: placed(new SphereGeometry(0.011, 10, 8), -0.042, 0, 0), color: [0.6, 2, 2.6] },
  ];
}
