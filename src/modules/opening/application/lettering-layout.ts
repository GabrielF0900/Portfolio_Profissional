import { drawLetter, drawMiddleBarOfE, type PathPen } from "../domain/letterforms";

/* medidas em alturas de letra */
const LETTER_WIDTH = 1.2;
const LETTER_GAP = 0.46;
const WORD_GAP = 0.95;
const LINE_HEIGHT = 1.62;

interface LetteringOptions {
  lines: readonly string[];
  centerX: number;
  centerY: number;
  letterHeight: number;
}

function getLetterWidth(character: string): number {
  return character === "I" ? 0 : LETTER_WIDTH;
}

function getAdvance(character: string): number {
  return character === " " ? WORD_GAP : getLetterWidth(character) + LETTER_GAP;
}

function measureLine(line: string): number {
  return Array.from(line).reduce((width, character) => width + getAdvance(character), -LETTER_GAP);
}

/** Largura e altura do letreiro, em alturas de letra. */
export function measureLettering(lines: readonly string[]): { width: number; height: number } {
  return {
    width: Math.max(...lines.map(measureLine)),
    height: 1 + (lines.length - 1) * LINE_HEIGHT,
  };
}

function createPlacedPen(pen: PathPen, x: number, y: number, width: number, height: number): PathPen {
  return {
    moveTo: (a, b) => pen.moveTo(x + a * width, y + b * height),
    lineTo: (a, b) => pen.lineTo(x + a * width, y + b * height),
    quadraticCurveTo: (a, b, c, d) =>
      pen.quadraticCurveTo(x + a * width, y + b * height, x + c * width, y + d * height),
  };
}

/** Percorre as letras já posicionadas. O detalhe do E pode ir para uma segunda caneta. */
export function drawLettering(
  { lines, centerX, centerY, letterHeight }: LetteringOptions,
  pen: PathPen,
  accentPen?: PathPen,
): void {
  const top = centerY - (measureLettering(lines).height * letterHeight) / 2;

  lines.forEach((line, lineIndex) => {
    const y = top + lineIndex * LINE_HEIGHT * letterHeight;
    let x = centerX - (measureLine(line) * letterHeight) / 2;
    for (const character of Array.from(line)) {
      const width = getLetterWidth(character) * letterHeight;
      if (character !== " ") {
        drawLetter(character, createPlacedPen(pen, x, y, width, letterHeight));
      }
      if (character === "E" && accentPen) {
        drawMiddleBarOfE(createPlacedPen(accentPen, x, y, width, letterHeight));
      }
      x += getAdvance(character) * letterHeight;
    }
  });
}
