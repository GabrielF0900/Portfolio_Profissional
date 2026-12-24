import { drawLettering, measureLettering } from "../../application/lettering-layout";

const LINES = ["GABRIEL FALCÃO"];
const { width } = measureLettering(LINES);

function createLogoPath(): string {
  const commands: string[] = [];
  const format = (...values: number[]) => values.map((value) => value.toFixed(3)).join(" ");
  drawLettering(
    { lines: LINES, centerX: width / 2, centerY: 0.5, letterHeight: 1 },
    {
      moveTo: (...point) => commands.push(`M${format(...point)}`),
      lineTo: (...point) => commands.push(`L${format(...point)}`),
      quadraticCurveTo: (...points) => commands.push(`Q${format(...points)}`),
    },
  );
  return commands.join("");
}

const logoPath = createLogoPath();

export function NameLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Gabriel Falcão"
      viewBox={`-0.1 -0.42 ${(width + 0.2).toFixed(2)} 1.5`}
      className={`w-auto fill-none stroke-current ${className}`}
    >
      <path d={logoPath} strokeWidth="0.13" />
    </svg>
  );
}
