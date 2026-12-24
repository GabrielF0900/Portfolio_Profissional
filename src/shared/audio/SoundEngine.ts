import { connectAmbientPad } from "./ambient-pad";
import { createReverbBuffer, createRumbleBuffer } from "./noise-buffers";
import { connectSeaAmbience } from "./sea-ambience";
import { connectServerRoomAmbience } from "./server-room-ambience";

const MASTER_VOLUME = 0.9;
const AMBIENT_VOLUME = 0.5;
const AMBIENT_VOLUME_UNDER_SPEECH = 0.17;
const SEA_VOLUME = 1.8;
const SERVER_ROOM_VOLUME = 0.5;
const SEA_VOLUME_UNDER_SPEECH = 1;
const SILENCE = 0.0001;

/** Lugares com som de fundo próprio. */
export type Ambience = "space" | "salvador" | "datacenter";

/** O som do lugar toma o espaço de parte do fundo espacial. */
const ambientVolumes: Readonly<Record<Ambience, number>> = {
  space: AMBIENT_VOLUME,
  salvador: 0.24,
  datacenter: 0.36,
};

interface AudioGraph {
  context: AudioContext;
  master: GainNode;
  ambient: GainNode;
  sea: GainNode;
  serverRoom: GainNode;
  reverb: ConvolverNode;
  speech: GainNode;
  speechAnalyser: AnalyserNode;
}

function createAudioGraph(): AudioGraph {
  const context = new AudioContext();

  const master = new GainNode(context, { gain: MASTER_VOLUME });
  const limiter = new DynamicsCompressorNode(context, { threshold: -8, ratio: 12, attack: 0.004 });
  master.connect(limiter).connect(context.destination);

  const reverb = new ConvolverNode(context, { buffer: createReverbBuffer(context, 5) });
  reverb.connect(new GainNode(context, { gain: 0.9 })).connect(master);

  const ambient = new GainNode(context, { gain: 0 });
  ambient.connect(master);
  ambient.connect(new GainNode(context, { gain: 0.55 })).connect(reverb);
  connectAmbientPad(context, ambient);

  const sea = new GainNode(context, { gain: 0 });
  sea.connect(master);

  const serverRoom = new GainNode(context, { gain: 0 });
  serverRoom.connect(master);
  connectServerRoomAmbience(context, serverRoom);

  const speech = new GainNode(context, { gain: 1.05 });
  const speechAnalyser = new AnalyserNode(context, { fftSize: 512 });
  speech.connect(speechAnalyser).connect(master);
  speech.connect(new GainNode(context, { gain: 0.1 })).connect(reverb);

  return { context, master, ambient, sea, serverRoom, reverb, speech, speechAnalyser };
}

/** Todo o som do site: fundo espacial, transições e a voz gravada da Nimba. */
export class SoundEngine {
  private graph: AudioGraph | null = null;
  private isEnabled = true;
  private ambience: Ambience = "space";
  private readonly recordings = new Map<string, AudioBuffer>();
  private currentSpeech: AudioBufferSourceNode | null = null;
  private readonly samples = new Uint8Array(512);

  /** Só pode ser chamado depois de um toque ou clique, por regra dos navegadores. */
  start(): void {
    if (this.graph) return;
    this.graph = createAudioGraph();
    void this.graph.context.resume();
    this.setEnabled(this.isEnabled);
    this.playDeparture(this.graph);
  }

  /** Baixa as gravações em segundo plano. Uma falha deixa a fala apenas na legenda. */
  async preloadRecordings(urlsById: Readonly<Record<string, string>>): Promise<void> {
    const { graph } = this;
    if (!graph) return;
    await Promise.allSettled(
      Object.entries(urlsById).map(async ([id, url]) => {
        if (this.recordings.has(id)) return;
        const response = await fetch(url);
        if (!response.ok) return;
        const recording = await graph.context.decodeAudioData(await response.arrayBuffer());
        this.recordings.set(id, recording);
      }),
    );
  }

  /** Sem a gravação, a cena do mar fica apenas com o fundo espacial. */
  async loadSeaRecording(url: string): Promise<void> {
    const { graph } = this;
    if (!graph) return;
    const response = await fetch(url).catch(() => null);
    if (!response?.ok) return;
    const recording = await graph.context.decodeAudioData(await response.arrayBuffer());
    connectSeaAmbience(graph.context, graph.sea, recording);
  }

  /** Troca o som de fundo aos poucos, junto com a mudança de lugar. */
  setAmbience(ambience: Ambience): void {
    this.ambience = ambience;
    if (!this.graph) return;
    const { sea, serverRoom, ambient, context } = this.graph;
    const now = context.currentTime;
    sea.gain.cancelScheduledValues(now);
    sea.gain.setTargetAtTime(this.seaVolume, now, this.isAtSea ? 2.4 : 1.4);
    const isInServerRoom = ambience === "datacenter";
    const serverRoomVolume = isInServerRoom ? SERVER_ROOM_VOLUME : 0;
    serverRoom.gain.setTargetAtTime(serverRoomVolume, now, isInServerRoom ? 6 : 1.2);
    ambient.gain.setTargetAtTime(this.ambientVolume, now, 2.4);
  }

  setEnabled(isEnabled: boolean): void {
    this.isEnabled = isEnabled;
    if (!this.graph) return;
    const { master, context } = this.graph;
    master.gain.setTargetAtTime(isEnabled ? MASTER_VOLUME : 0, context.currentTime, 0.12);
  }

  setPaused(isPaused: boolean): void {
    void (isPaused ? this.graph?.context.suspend() : this.graph?.context.resume());
  }

  dispose(): void {
    void this.graph?.context.close();
    this.graph = null;
  }

  /** Toca uma gravação e devolve a duração em segundos, ou 0 se ela não estiver pronta. */
  speak(id: string): number {
    this.stopSpeech();
    const recording = this.recordings.get(id);
    if (!this.graph || !recording) return 0;

    const { context, speech, ambient, sea } = this.graph;
    this.currentSpeech = new AudioBufferSourceNode(context, { buffer: recording });
    this.currentSpeech.connect(speech);
    this.currentSpeech.start();

    const now = context.currentTime;
    ambient.gain.cancelScheduledValues(now);
    ambient.gain.setTargetAtTime(AMBIENT_VOLUME_UNDER_SPEECH, now, 0.25);
    ambient.gain.setTargetAtTime(this.ambientVolume, now + recording.duration, 0.9);
    if (this.isAtSea) {
      sea.gain.cancelScheduledValues(now);
      sea.gain.setTargetAtTime(SEA_VOLUME_UNDER_SPEECH, now, 0.6);
      sea.gain.setTargetAtTime(SEA_VOLUME, now + recording.duration, 1.4);
    }
    return recording.duration;
  }

  stopSpeech(): void {
    if (!this.graph || !this.currentSpeech) return;
    this.currentSpeech.stop();
    this.currentSpeech = null;
    const { ambient, sea, context } = this.graph;
    const now = context.currentTime;
    ambient.gain.cancelScheduledValues(now);
    ambient.gain.setTargetAtTime(this.ambientVolume, now, 0.6);
    sea.gain.cancelScheduledValues(now);
    sea.gain.setTargetAtTime(this.seaVolume, now, 1.4);
  }

  /** Intensidade da voz neste instante, de 0 a 1. */
  get speechLevel(): number {
    if (!this.graph || !this.currentSpeech) return 0;
    this.graph.speechAnalyser.getByteTimeDomainData(this.samples);
    const energy = this.samples.reduce((sum, sample) => sum + (sample - 128) ** 2, 0);
    return Math.min(1, (Math.sqrt(energy / this.samples.length) / 128) * 4.2);
  }

  playTap(): void {
    this.whenAudible((graph) => {
      const now = graph.context.currentTime;
      this.playNote(graph, 880, now, 0.035, 0.5);
      this.playNote(graph, 1318.5, now + 0.05, 0.02, 0.6);
    });
  }

  playGuideArrival(): void {
    this.whenAudible((graph) => {
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((frequency, i) =>
        this.playNote(graph, frequency, graph.context.currentTime + i * 0.09, 0.035, 2.6),
      );
    });
  }

  /** Acorde que cresce devagar enquanto a câmera viaja. */
  playTravel(): void {
    this.whenAudible((graph) => {
      const volumes = [0.05, 0.035, 0.022, 0.01];
      [146.83, 220, 293.66, 440].forEach((frequency, i) => {
        const start = graph.context.currentTime + i * 0.18;
        const oscillator = new OscillatorNode(graph.context);
        oscillator.frequency.setValueAtTime(frequency * 0.985, start);
        oscillator.frequency.linearRampToValueAtTime(frequency, start + 2.4);
        const volume = new GainNode(graph.context, { gain: 0 });
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(volumes[i], start + 1.7);
        volume.gain.linearRampToValueAtTime(0, start + 4.8);
        oscillator.connect(volume);
        volume.connect(graph.master);
        volume.connect(graph.reverb);
        oscillator.start(start);
        oscillator.stop(start + 4.9);
      });
    });
  }

  /** Sopro que acelera dentro da fibra óptica e se abre em um acorde claro. */
  playFiberFlight(): void {
    this.whenAudible((graph) => {
      const { context, master, reverb } = graph;
      const now = context.currentTime;
      const rush = new AudioBufferSourceNode(context, {
        buffer: createRumbleBuffer(context, 2),
        loop: true,
      });
      const filter = new BiquadFilterNode(context, { type: "bandpass", Q: 1.1 });
      filter.frequency.setValueAtTime(160, now);
      filter.frequency.exponentialRampToValueAtTime(1500, now + 4);
      filter.frequency.exponentialRampToValueAtTime(420, now + 8.6);
      const volume = new GainNode(context, { gain: 0 });
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(0.34, now + 3.6);
      volume.gain.linearRampToValueAtTime(0.16, now + 6.4);
      volume.gain.linearRampToValueAtTime(0, now + 8.8);
      rush.connect(filter).connect(volume);
      volume.connect(master);
      volume.connect(reverb);
      rush.start(now);
      rush.stop(now + 9);
      [220, 329.63, 440, 659.25].forEach((frequency, i) =>
        this.playNote(graph, frequency, now + 2.9 + i * 0.16, 0.04, 3.2),
      );
    });
  }

  /** Sopro grave da erupção e um brilho leve quando o campo desvia o plasma. */
  playSolarEruption(): void {
    this.whenAudible((graph) => {
      const { context, master } = graph;
      const now = context.currentTime;
      const rumble = new AudioBufferSourceNode(context, {
        buffer: createRumbleBuffer(context, 2),
        loop: true,
      });
      const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: 140 });
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.linearRampToValueAtTime(620, now + 2.4);
      filter.frequency.linearRampToValueAtTime(160, now + 6);
      const volume = new GainNode(context, { gain: 0 });
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(0.16, now + 1.2);
      volume.gain.linearRampToValueAtTime(0.1, now + 3);
      volume.gain.linearRampToValueAtTime(0, now + 6.4);
      rumble.connect(filter).connect(volume).connect(master);
      rumble.start(now);
      rumble.stop(now + 6.6);
      [587.33, 880, 1318.5].forEach((frequency, i) =>
        this.playNote(graph, frequency, now + 2.2 + i * 0.22, 0.018, 3),
      );
    });
  }

  private get ambientVolume(): number {
    return ambientVolumes[this.ambience];
  }

  private get isAtSea(): boolean {
    return this.ambience === "salvador";
  }

  private get seaVolume(): number {
    return this.isAtSea ? SEA_VOLUME : 0;
  }

  /** Impacto grave da partida, com o fundo surgindo aos poucos. */
  private playDeparture(graph: AudioGraph): void {
    const { context, ambient, master } = graph;
    const now = context.currentTime;
    ambient.gain.setValueAtTime(0, now);
    ambient.gain.linearRampToValueAtTime(AMBIENT_VOLUME, now + 4.5);

    const impact = new OscillatorNode(context);
    impact.frequency.setValueAtTime(92, now);
    impact.frequency.exponentialRampToValueAtTime(31, now + 1.6);
    const volume = new GainNode(context, { gain: 0 });
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.6, now + 0.02);
    volume.gain.exponentialRampToValueAtTime(SILENCE, now + 3);
    impact.connect(volume).connect(master);
    impact.start(now);
    impact.stop(now + 3);

    [293.66, 440, 659.25, 739.99, 1174.66].forEach((frequency, i) =>
      this.playNote(graph, frequency, now + 2.5 + i * 0.13, 0.05, 3.4),
    );
  }

  private playNote(
    { context, master, reverb }: AudioGraph,
    frequency: number,
    start: number,
    peakVolume: number,
    duration: number,
  ): void {
    const oscillator = new OscillatorNode(context, { frequency });
    const volume = new GainNode(context, { gain: 0 });
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(peakVolume, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(SILENCE, start + duration);
    oscillator.connect(volume);
    volume.connect(master);
    volume.connect(reverb);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  private whenAudible(play: (graph: AudioGraph) => void): void {
    if (this.graph && this.isEnabled && this.graph.context.state === "running") play(this.graph);
  }
}
