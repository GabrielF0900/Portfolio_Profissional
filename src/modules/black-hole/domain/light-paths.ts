/**
 * Caminhos da luz em volta de um buraco negro sem rotação, na métrica de Schwarzschild.
 * O comprimento é medido em raios do horizonte de eventos.
 */

/** Raio de luz que passa mais perto que isto cai no buraco negro. */
export const CRITICAL_IMPACT = (3 * Math.sqrt(3)) / 2;
/** Acima disto o desvio é pequeno e segue uma regra simples. */
export const LARGEST_IMPACT = 30;
/** Ângulo varrido em cada caminho: o bastante para a luz dar uma volta e meia. */
export const LARGEST_SWEEP = 10.6;

export interface LightPaths {
  /** Uma linha por ângulo e uma coluna por raio de luz: horizonte dividido pela distância. */
  proximity: Float32Array;
  /** Desvio total de cada raio, em radianos. Negativo quando a luz é engolida. */
  deflection: Float32Array;
}

/** As colunas se concentram em volta do raio crítico, onde a luz dá mais voltas. */
function toImpact(share: number): number {
  const q = share * 2 - 1;
  return q < 0
    ? CRITICAL_IMPACT * (1 - q * q)
    : CRITICAL_IMPACT + (LARGEST_IMPACT - CRITICAL_IMPACT) * q * q;
}

/** Aceleração da proximidade `u` em relação ao ângulo: u'' = 1,5 u² - u. */
const bend = (u: number): number => 1.5 * u * u - u;

export function traceLightPaths(columns: number, rows: number): LightPaths {
  const proximity = new Float32Array(columns * rows);
  const deflection = new Float32Array(columns);
  const step = LARGEST_SWEEP / (rows - 1);

  for (let column = 0; column < columns; column++) {
    const impact = Math.max(0.004, toImpact(column / (columns - 1)));
    let u = 0;
    let speed = 1 / impact;
    let hasEnded = false;
    deflection[column] = -1;
    for (let row = 1; row < rows; row++) {
      if (!hasEnded) {
        const previous = u;
        const k1 = bend(u);
        const k2 = bend(u + (step / 2) * speed);
        const k3 = bend(u + (step / 2) * speed + (step * step * k1) / 4);
        const k4 = bend(u + step * speed + (step * step * k2) / 2);
        u += step * speed + (step * step * (k1 + k2 + k3)) / 6;
        speed += (step * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
        if (u <= 0) {
          const crossing = row - 1 + previous / (previous - u);
          deflection[column] = crossing * step - Math.PI;
          hasEnded = true;
        } else if (u >= 1) {
          u = 1;
          hasEnded = true;
        }
      }
      proximity[row * columns + column] = u;
    }
  }
  return { proximity, deflection };
}
