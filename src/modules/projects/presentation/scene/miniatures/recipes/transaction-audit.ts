import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import { cylinder, ring, roundedBox } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createCheckMark } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { setScale } from "../motion";

const COLUMNS = 5;
const ROWS = 3;
const CELL_SIZE = [0.27, 0.28, 0.05] as const;
/** Passa um pouco do fim, para mostrar o lote inteiro conferido. */
const CYCLE_LENGTH = 1.25;

const getColumnX = (column: number) => -0.64 + column * 0.32;
const getRowY = (row: number) => 0.34 - row * 0.34;

/** Uma lupa percorre as transações e marca cada uma como conferida. */
export const transactionAudit: MiniatureRecipe = (addPart) => {
  const transactions = Array.from({ length: ROWS * COLUMNS }, (_, index) => {
    const at = [getColumnX(index % COLUMNS), getRowY(Math.floor(index / COLUMNS)), -0.12] as const;
    return {
      pending: addPart(
        [
          roundedBox(CELL_SIZE, [0, 0, 0], [0.22, 0.32, 0.62]),
          roundedBox([0.17, 0.02, 0.02], [-0.01, 0.06, 0.03], colors.white, { rounding: 0.006 }),
          roundedBox([0.12, 0.02, 0.02], [-0.035, 0, 0.03], colors.gray, { rounding: 0.006 }),
        ],
        at,
      ),
      verified: addPart(
        [
          roundedBox(CELL_SIZE, [0, 0, 0], [0.1, 0.48, 0.34]),
          ...createCheckMark(0.17, [0, 0, 0.05], colors.greenLight),
        ],
        at,
      ),
    };
  });
  const magnifier = addPart(
    [
      ring([0.27, 0.045], [0, 0, 0], colors.white),
      cylinder([0.05, 0.06, 0.42], [0.34, -0.34, 0], colors.orange, {
        sides: 16,
        turn: [0, 0, Math.PI / 4],
      }),
      ring([0.235, 0.012], [0, 0, 0.02], colors.blueLight),
    ],
    [0, 0, 0.22],
  );

  return (time) => {
    const progress = ((time * 0.24) % CYCLE_LENGTH) * transactions.length;
    transactions.forEach(({ pending, verified }, index) => {
      const verification = smootherStep(clamp(progress - index - 0.4));
      setScale(pending, 1 - verification);
      setScale(verified, verification);
    });

    const cell = Math.min(transactions.length - 0.01, progress);
    const row = Math.floor(cell / COLUMNS);
    const column = cell - row * COLUMNS;
    const lastColumn = COLUMNS - 1;
    const rowChange = row < ROWS - 1 ? smootherStep(clamp(column - lastColumn)) : 0;
    magnifier.position.x = lerp(getColumnX(Math.min(lastColumn, column)), getColumnX(0), rowChange);
    magnifier.position.y = lerp(getRowY(row), getRowY(row + 1), rowChange);
  };
};
