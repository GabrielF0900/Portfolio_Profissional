import type { Store } from "@/shared/state/create-store";
import type { ScheduledAction, Timeline } from "@/shared/time/Timeline";
import { clamp } from "@/shared/math/interpolation";
import type { Narration, NarrationId } from "../domain/narration";

/** Toca a gravação de uma fala. Devolve 0 quando não há som. */
export interface VoicePlayer {
  speak: (id: string) => number;
  stopSpeech: () => void;
  readonly speechLevel: number;
}

export interface CaptionState {
  words: readonly string[];
  revealedWords: number;
  isVisible: boolean;
  canRepeat: boolean;
}

export const initialCaptionState: CaptionState = {
  words: [],
  revealedWords: 0,
  isVisible: false,
  canRepeat: false,
};

interface CurrentSpeech {
  startTime: number;
  duration: number;
  wordCount: number;
}

interface LastNarration {
  id: NarrationId;
  onFinish?: () => void;
  scheduledFinish?: ScheduledAction;
}

const SECONDS_PER_CHARACTER = 0.062;
const PAUSE_AFTER_SPEECH = 0.25;
const CAPTION_LINGER = 1.6;

/** Conduz as falas da Nimba: voz, legenda no ritmo da voz e repetição. */
export class Narrator {
  isMuted = false;
  private current: CurrentSpeech | null = null;
  private last: LastNarration | null = null;
  private repetitionEnd = 0;

  constructor(
    private readonly narrations: Readonly<Record<NarrationId, Narration>>,
    private readonly voice: VoicePlayer,
    private readonly timeline: Timeline,
    private readonly captions: Store<CaptionState>,
  ) {}

  speak(id: NarrationId, onFinish?: () => void): void {
    const { text } = this.narrations[id];
    const spokenDuration = this.isMuted ? 0 : this.voice.speak(id);
    const duration = spokenDuration || text.length * SECONDS_PER_CHARACTER + 0.6;
    const words = text.split(" ");

    this.current = { startTime: this.timeline.time, duration, wordCount: words.length };
    this.captions.setState({ words, revealedWords: 0, isVisible: true });

    const scheduledFinish =
      onFinish && this.timeline.after(duration + PAUSE_AFTER_SPEECH, onFinish);
    /* a resposta curta não substitui a fala que vale a pena repetir */
    if (id !== "acknowledgement" || !this.last) {
      this.last = { id, onFinish, scheduledFinish };
      this.captions.setState({ canRepeat: true });
    }
  }

  repeatLast(): void {
    if (this.isMuted || !this.last) return;
    if (this.last.scheduledFinish) this.timeline.cancel(this.last.scheduledFinish);
    this.speak(this.last.id, this.last.onFinish);
    this.repetitionEnd = this.timeline.time + (this.current?.duration ?? 0);
  }

  /** A pessoa pediu para ouvir de novo, e a próxima fala deve esperar. */
  get isRepeating(): boolean {
    return this.timeline.time < this.repetitionEnd;
  }

  hush(): void {
    this.voice.stopSpeech();
    this.current = null;
    this.repetitionEnd = 0;
    this.captions.setState({ isVisible: false });
  }

  /** A viagem mudou de rumo: a última fala ainda pode ser repetida, mas não leva a outra. */
  forgetContinuation(): void {
    if (!this.last) return;
    if (this.last.scheduledFinish) this.timeline.cancel(this.last.scheduledFinish);
    this.last = { id: this.last.id };
  }

  update(): void {
    if (!this.current) return;
    const { startTime, duration, wordCount } = this.current;
    const elapsed = this.timeline.time - startTime;
    const progress = clamp(elapsed / (duration * 0.93));
    this.captions.setState({ revealedWords: Math.ceil(progress * wordCount + 0.4) });
    if (elapsed > duration + CAPTION_LINGER) {
      this.current = null;
      this.captions.setState({ isVisible: false });
    }
  }

  /** Intensidade da voz, de 0 a 1. Sem áudio, a Nimba ainda se mexe no ritmo da legenda. */
  get voiceLevel(): number {
    const { speechLevel } = this.voice;
    const isReadingSilently =
      speechLevel === 0 &&
      !this.isMuted &&
      this.current !== null &&
      this.timeline.time < this.current.startTime + this.current.duration * 0.93;
    if (!isReadingSilently) return speechLevel;
    return 0.22 + 0.2 * Math.sin(this.timeline.time * 9) * Math.sin(this.timeline.time * 3.1);
  }
}
