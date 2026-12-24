/** Letreiro desenhado para o Gabriel: traço único, cantos largos, A sem barra e E em três linhas. */
export interface PathPen {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  quadraticCurveTo(controlX: number, controlY: number, x: number, y: number): void;
}

/** Desenha uma letra em um quadrado de lado 1, com a origem no canto superior esquerdo. */
type Letterform = (pen: PathPen) => void;

const CORNER = 0.2;

const drawRoundedC: Letterform = (pen) => {
  pen.moveTo(1, 0);
  pen.lineTo(CORNER, 0);
  pen.quadraticCurveTo(0, 0, 0, CORNER);
  pen.lineTo(0, 1 - CORNER);
  pen.quadraticCurveTo(0, 1, CORNER, 1);
  pen.lineTo(1, 1);
};

const letterforms: Readonly<Record<string, Letterform>> = {
  C: drawRoundedC,
  G(pen) {
    drawRoundedC(pen);
    pen.lineTo(1, 0.52);
    pen.lineTo(0.52, 0.52);
  },
  A(pen) {
    pen.moveTo(0, 1);
    pen.lineTo(0.5, 0);
    pen.lineTo(1, 1);
  },
  B(pen) {
    pen.moveTo(0, 0);
    pen.lineTo(1 - CORNER, 0);
    pen.quadraticCurveTo(1, 0, 1, 0.25);
    pen.quadraticCurveTo(1, 0.5, 1 - CORNER, 0.5);
    pen.lineTo(0.3, 0.5);
    pen.moveTo(1 - CORNER, 0.5);
    pen.quadraticCurveTo(1, 0.5, 1, 0.75);
    pen.quadraticCurveTo(1, 1, 1 - CORNER, 1);
    pen.lineTo(0, 1);
    pen.lineTo(0, 0);
  },
  R(pen) {
    pen.moveTo(0, 1);
    pen.lineTo(0, 0);
    pen.lineTo(1 - CORNER, 0);
    pen.quadraticCurveTo(1, 0, 1, 0.28);
    pen.quadraticCurveTo(1, 0.56, 1 - CORNER, 0.56);
    pen.lineTo(0.3, 0.56);
    pen.moveTo(0.6, 0.56);
    pen.lineTo(1, 1);
  },
  I(pen) {
    pen.moveTo(0, 0);
    pen.lineTo(0, 1);
  },
  E(pen) {
    pen.moveTo(0, 0);
    pen.lineTo(1, 0);
    drawMiddleBarOfE(pen);
    pen.moveTo(0, 1);
    pen.lineTo(1, 1);
  },
  L(pen) {
    pen.moveTo(0, 0);
    pen.lineTo(0, 1 - CORNER);
    pen.quadraticCurveTo(0, 1, CORNER, 1);
    pen.lineTo(1, 1);
  },
  F(pen) {
    pen.moveTo(0, 1);
    pen.lineTo(0, CORNER);
    pen.quadraticCurveTo(0, 0, CORNER, 0);
    pen.lineTo(1, 0);
    pen.moveTo(0.3, 0.5);
    pen.lineTo(0.85, 0.5);
  },
  O(pen) {
    pen.moveTo(CORNER, 0);
    pen.lineTo(1 - CORNER, 0);
    pen.quadraticCurveTo(1, 0, 1, CORNER);
    pen.lineTo(1, 1 - CORNER);
    pen.quadraticCurveTo(1, 1, 1 - CORNER, 1);
    pen.lineTo(CORNER, 1);
    pen.quadraticCurveTo(0, 1, 0, 1 - CORNER);
    pen.lineTo(0, CORNER);
    pen.quadraticCurveTo(0, 0, CORNER, 0);
  },
};

export function drawTilde(pen: PathPen): void {
  pen.moveTo(0.24, -0.2);
  pen.quadraticCurveTo(0.37, -0.36, 0.5, -0.27);
  pen.quadraticCurveTo(0.63, -0.18, 0.76, -0.34);
}

/** O traço do meio do E é o detalhe em tom quente da marca. */
export function drawMiddleBarOfE(pen: PathPen): void {
  pen.moveTo(0, 0.5);
  pen.lineTo(0.8, 0.5);
}

export function drawLetter(character: string, pen: PathPen): void {
  const hasTilde = character === "Ã";
  const letterform = letterforms[hasTilde ? "A" : character];
  if (!letterform) throw new Error(`O letreiro não tem a letra "${character}".`);
  letterform(pen);
  if (hasTilde) drawTilde(pen);
}
