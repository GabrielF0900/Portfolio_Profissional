const MAXIMUM_PIXEL_RATIO = 1.5;
const MINIMUM_PIXEL_RATIO = 0.55;
const LOW_DETAIL_PIXEL_RATIO = 0.7;
const MEASURE_SECONDS = 1.3;
/** Um quadro mais longo que isso é uma pausa da aba, e não lentidão. */
const LONGEST_VALID_FRAME = 0.5;

/** Mede os quadros por segundo e ajusta a resolução para a animação ficar fluida. */
export class AdaptiveQuality {
  private readonly maximumRatio = Math.min(window.devicePixelRatio || 1, MAXIMUM_PIXEL_RATIO);
  private ratio = this.maximumRatio;
  private elapsed = 0;
  private frames = 0;

  constructor(
    private readonly onPixelRatioChange: () => void,
    private readonly onLowPerformance: () => void,
  ) {}

  get pixelRatio(): number {
    return this.ratio;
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
    if (framesPerSecond < 30 && this.ratio < LOW_DETAIL_PIXEL_RATIO) this.onLowPerformance();

    let ratio = this.ratio;
    if (framesPerSecond < 44) ratio = Math.max(MINIMUM_PIXEL_RATIO, ratio * 0.86);
    else if (framesPerSecond > 58) ratio = Math.min(this.maximumRatio, ratio * 1.05);
    if (Math.abs(ratio - this.ratio) <= 0.03) return;
    this.ratio = ratio;
    this.onPixelRatioChange();
  }
}
