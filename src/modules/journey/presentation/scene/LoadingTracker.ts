import { clamp, easeFactor } from "@/shared/math/interpolation";

/** Com a aba escondida não há quadros, e o carregamento segue por este limite. */
const LONGEST_FRAME_WAIT = 80;

/** Passos concluídos de verdade, mostrados em um ritmo suave. */
export class LoadingTracker {
  private completedSteps = 0;
  private smoothProgress = 0;
  private elapsed = 0;

  constructor(
    private readonly totalSteps: number,
    /** Tempo para o código ser lido na tela, mesmo quando tudo já está em cache. */
    private readonly minimumSeconds: number,
  ) {}

  /** Conta um passo e espera um quadro ser desenhado, para a tela não travar. */
  completeStep = (): Promise<void> => {
    this.completedSteps++;
    return new Promise((resolve) => {
      requestAnimationFrame(() => setTimeout(resolve));
      setTimeout(resolve, LONGEST_FRAME_WAIT);
    });
  };

  update(deltaSeconds: number): number {
    this.elapsed += deltaSeconds;
    const realProgress = this.completedSteps / this.totalSteps;
    this.smoothProgress += (realProgress - this.smoothProgress) * easeFactor(deltaSeconds, 5);
    const visibleProgress = this.smoothProgress > 0.985 ? 1 : this.smoothProgress;
    return Math.min(visibleProgress, clamp(this.elapsed / this.minimumSeconds));
  }
}
