const MAXIMUM_SCREEN_RATIO = 1.5;
/** Abaixo disso os textos da cena perdem a nitidez. */
const MINIMUM_SCREEN_RATIO = 0.85;
const PLANET_SHARES = [1, 0.82, 0.68, 0.56];
const SCREEN_REDUCTIONS = [0.86, 0.74, 0.64, 0.56];

const MEASURE_SECONDS = 1.3;
/** Um quadro mais longo que isso é uma pausa da aba, e não lentidão. */
const LONGEST_VALID_FRAME = 0.5;
const SLOW_FRAME_RATE = 42;
const SMOOTH_FRAME_RATE = 57;
const LOW_FRAME_RATE = 30;
/** Uma lentidão isolada, como a de uma cena que acabou de entrar, não conta. */
const SLOW_MEASURES_TO_REDUCE = 2;
/** Medições suaves seguidas antes de tentar mais resolução. Dobra a cada tentativa frustrada. */
const INITIAL_PATIENCE = 4;
const MAXIMUM_PATIENCE = 64;

export interface QualityLevel {
  /** Pontos desenhados para cada ponto da página. */
  screenRatio: number;
  /** Resolução do planeta em relação à da tela. */
  planetShare: number;
}

/** Do melhor para o mais leve: onde há planeta, ele cede primeiro, e a tela só depois. */
function createLevels(devicePixelRatio: number, hasPlanet: boolean): readonly QualityLevel[] {
  const maximum = Math.min(devicePixelRatio, MAXIMUM_SCREEN_RATIO);
  const planetShares = hasPlanet ? PLANET_SHARES : [1];
  const lightestPlanet = planetShares[planetShares.length - 1];
  return [
    ...planetShares.map((planetShare) => ({ screenRatio: maximum, planetShare })),
    ...SCREEN_REDUCTIONS.map((reduction) => maximum * reduction)
      .filter((screenRatio) => screenRatio >= MINIMUM_SCREEN_RATIO)
      .map((screenRatio) => ({ screenRatio, planetShare: lightestPlanet })),
  ];
}

/** Mede os quadros por segundo e escolhe a melhor resolução que mantém a animação fluida. */
export class AdaptiveQuality {
  private readonly levels: readonly QualityLevel[];
  private index = 0;
  private smoothMeasures = 0;
  private slowMeasures = 0;
  private patience = INITIAL_PATIENCE;
  private elapsed = 0;
  private frames = 0;

  constructor(
    hasPlanet: boolean,
    private readonly onLevelChange: () => void,
    private readonly onLowPerformance: () => void,
  ) {
    this.levels = createLevels(window.devicePixelRatio || 1, hasPlanet);
  }

  get level(): QualityLevel {
    return this.levels[this.index];
  }

  measure(frameSeconds: number): void {
    if (frameSeconds > LONGEST_VALID_FRAME) return;
    this.elapsed += frameSeconds;
    this.frames++;
    if (this.elapsed <= MEASURE_SECONDS) return;

    const framesPerSecond = this.frames / this.elapsed;
    this.elapsed = 0;
    this.frames = 0;
    this.adjust(framesPerSecond);
  }

  private adjust(framesPerSecond: number): void {
    const isLightest = this.index === this.levels.length - 1;
    this.smoothMeasures = framesPerSecond > SMOOTH_FRAME_RATE ? this.smoothMeasures + 1 : 0;
    this.slowMeasures = framesPerSecond < SLOW_FRAME_RATE ? this.slowMeasures + 1 : 0;
    if (framesPerSecond < LOW_FRAME_RATE && isLightest) this.onLowPerformance();

    if (this.slowMeasures >= SLOW_MEASURES_TO_REDUCE && !isLightest) {
      this.patience = Math.min(MAXIMUM_PATIENCE, this.patience * 2);
      this.goTo(this.index + 1);
    } else if (this.smoothMeasures >= this.patience && this.index > 0) {
      this.goTo(this.index - 1);
    }
  }

  private goTo(index: number): void {
    this.index = index;
    this.smoothMeasures = 0;
    this.slowMeasures = 0;
    this.onLevelChange();
  }
}
