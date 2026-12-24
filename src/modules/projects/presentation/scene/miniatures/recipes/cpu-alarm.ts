import { lerp, smootherStep } from "@/shared/math/interpolation";
import { cylinder, ring, roundedBox, sphere, tube } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { EasedValue, getCycleProgress, setScale } from "../motion";

const QUARTER_TURN = Math.PI / 2;
const GAUGE_START = Math.PI * 1.25;
const GAUGE_SWEEP = Math.PI * 1.5;
const TICK_COUNT = 21;
const FIRST_RED_TICK = 16;
const ALARM_LEVEL = 0.8;

const getGaugeAngle = (level: number) => GAUGE_START - level * GAUGE_SWEEP;

function createGauge() {
  const ticks = Array.from({ length: TICK_COUNT }, (_, tick) => {
    const angle = getGaugeAngle(tick / (TICK_COUNT - 1));
    return roundedBox(
      [tick % 4 === 0 ? 0.1 : 0.05, 0.02, 0.02],
      [Math.cos(angle) * 0.57, Math.sin(angle) * 0.57, 0.02],
      tick >= FIRST_RED_TICK ? colors.redLight : colors.blueLight,
      { rounding: 0.006, turn: [0, 0, angle] },
    );
  });
  return [
    cylinder([0.7, 0.74, 0.12], [0, 0, -0.06], colors.dark, {
      sides: 56,
      turn: [QUARTER_TURN, 0, 0],
    }),
    ring([0.71, 0.035], [0, 0, 0], colors.white),
    ...ticks,
    cylinder([0.07, 0.07, 0.1], [0, 0, 0.04], colors.orange, {
      sides: 24,
      turn: [QUARTER_TURN, 0, 0],
    }),
  ];
}

/** O ponteiro da CPU passa de 80%, o sino toca e um e-mail sai. */
export const cpuAlarm: MiniatureRecipe = (addPart) => {
  addPart(createGauge());
  const needle = addPart([
    roundedBox([0.5, 0.035, 0.03], [0.22, 0, 0.055], colors.amberLight, { rounding: 0.012 }),
  ]);
  const bell = addPart(
    [
      sphere(0.16, [0, 0.04, 0], colors.orange, { stretch: [1, 1.05, 1] }),
      cylinder([0.13, 0.21, 0.18], [0, -0.06, 0], colors.orange),
      ring([0.2, 0.026], [0, -0.15, 0], colors.orange, { turn: [QUARTER_TURN, 0, 0] }),
      sphere(0.05, [0, -0.2, 0], colors.white),
      ring([0.04, 0.014], [0, 0.22, 0], colors.white),
    ],
    [0.62, 0.6, 0.2],
  );
  const email = addPart(
    [
      roundedBox([0.36, 0.24, 0.03], [0, 0, 0], colors.white, { rounding: 0.02 }),
      tube([[-0.17, 0.11, 0.02], [0, -0.02, 0.03], [0.17, 0.11, 0.02]], 0.012, colors.blue, 8),
    ],
    [-0.56, 0.62, 0.2],
  );
  const bellAlert = new EasedValue(7.7);
  const emailPresence = new EasedValue(4.4);

  return (time, deltaSeconds) => {
    const progress = getCycleProgress(time, 0.17);
    const level =
      progress < 0.5
        ? 0.3 + 0.62 * smootherStep(progress / 0.5) + Math.sin(time * 7) * 0.012
        : lerp(0.92, 0.3, smootherStep((progress - 0.72) / 0.28));
    const isAlarming = Number(level > ALARM_LEVEL);
    needle.rotation.z = getGaugeAngle(level);

    const alert = bellAlert.follow(isAlarming, deltaSeconds);
    bell.scale.setScalar(0.72 + 0.38 * alert);
    bell.rotation.z = Math.sin(time * 22) * 0.28 * alert;
    const presence = emailPresence.follow(isAlarming, deltaSeconds);
    setScale(email, presence);
    email.position.y = 0.4 + 0.22 * presence;
  };
};
