import type { Technology } from "../../../domain/technology";
import { RACK } from "../datacenter-layout";

const MOST_ROWS_IN_ONE_COLUMN = 5;
const COLUMN_GAP = 0.04;
const DRAWER_GAP = { x: 0.03, y: 0.035 };

export interface DrawerPlacement {
  technology: Technology;
  /** Centro da gaveta dentro do rack. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Metade da largura do rack: o texto se aperta e o gráfico sai. */
  isHalfWidth: boolean;
}

/** Uma gaveta por tecnologia. Racks cheios têm duas colunas, e a que sobra ocupa a linha toda. */
export function arrangeDrawers(technologies: readonly Technology[]): DrawerPlacement[] {
  const total = technologies.length;
  const columns = total > MOST_ROWS_IN_ONE_COLUMN ? 2 : 1;
  const rows = Math.ceil(total / columns);
  const hasWideDrawer = columns > 1 && total % columns === 1;
  const rowsPerColumn = hasWideDrawer ? rows - 1 : rows;
  const columnWidth = (RACK.width - (columns - 1) * COLUMN_GAP) / columns;
  const rowHeight = RACK.height / rows;

  return technologies.map((technology, index) => {
    const isWide = columns === 1 || (hasWideDrawer && index === total - 1);
    const column = Math.floor(index / rowsPerColumn);
    const row = isWide && columns > 1 ? rows - 1 : index % rowsPerColumn;
    return {
      technology,
      x: isWide ? 0 : -RACK.width / 2 + columnWidth / 2 + column * (columnWidth + COLUMN_GAP),
      y: RACK.base + RACK.height - rowHeight * (row + 0.5),
      width: (isWide ? RACK.width : columnWidth) - DRAWER_GAP.x,
      height: rowHeight - DRAWER_GAP.y,
      isHalfWidth: !isWide,
    };
  });
}
