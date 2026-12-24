import { useEffect, useId, useRef, useState } from "react";
import type { SoundChannel, SoundLevels } from "@/shared/audio/sound-levels";
import { LineIcon } from "@/shared/ui/LineIcon";
import { useGestureContainment } from "@/shared/ui/use-gesture-containment";

export interface SoundControlProps {
  isEnabled: boolean;
  levels: SoundLevels;
  onToggle: () => void;
  onChangeLevel: (channel: SoundChannel, level: number) => void;
  /** Fim do ajuste, para tocar uma amostra do novo volume. */
  onFinishChange: () => void;
  onReset: () => void;
}

interface SoundControlButtonProps extends SoundControlProps {
  buttonClassName: string;
}

const channels: readonly { id: SoundChannel; label: string }[] = [
  { id: "general", label: "Volume geral" },
  { id: "voice", label: "Voz da Nimba" },
  { id: "ambience", label: "Som de fundo" },
  { id: "effects", label: "Efeitos" },
];

function VolumeSlider(props: {
  label: string;
  level: number;
  onChange: (level: number) => void;
  onFinish: () => void;
}) {
  const { label, level, onChange, onFinish } = props;
  const id = useId();
  const percentage = Math.round(level * 100);

  return (
    <div>
      <div className="flex justify-between text-[15px] font-semibold">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden="true" className="tabular-nums text-haze">
          {percentage}%
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={percentage}
        aria-valuetext={`${percentage}%`}
        className="volume-slider"
        style={{ backgroundSize: `${percentage}% 100%` }}
        onChange={({ currentTarget }) => onChange(Number(currentTarget.value) / 100)}
        onPointerUp={onFinish}
        onKeyUp={onFinish}
      />
    </div>
  );
}

/** Botão de som do cabeçalho, com os volumes logo abaixo dele. */
export function SoundControl({ buttonClassName, ...props }: SoundControlButtonProps) {
  const { isEnabled, levels, onToggle, onChangeLevel, onFinishChange, onReset } = props;
  const [isOpen, setOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const isAudible = isEnabled && levels.general > 0;
  useGestureContainment(area);

  useEffect(() => {
    if (!isOpen) return;
    const listeners = new AbortController();
    const options = { signal: listeners.signal, capture: true };
    window.addEventListener(
      "pointerdown",
      ({ target }) => {
        if (!area.current?.contains(target as Node)) setOpen(false);
      },
      options,
    );
    window.addEventListener(
      "keydown",
      ({ key }) => {
        if (key !== "Escape") return;
        setOpen(false);
        opener.current?.focus();
      },
      options,
    );
    return () => listeners.abort();
  }, [isOpen]);

  return (
    <div ref={area} className="relative narrow:static">
      <button
        ref={opener}
        type="button"
        aria-expanded={isOpen}
        aria-controls="sound-panel"
        className={buttonClassName}
        onClick={() => setOpen(!isOpen)}
      >
        <LineIcon>
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
          <path d={isAudible ? "M15.5 9.2a4 4 0 0 1 0 5.6M18 6.6a7.6 7.6 0 0 1 0 10.8" : "M16 9.5l5 5M21 9.5l-5 5"} />
        </LineIcon>
        <span className="narrow:sr-only">Volume</span>
      </button>
      <div
        id="sound-panel"
        role="group"
        aria-label="Controle de volume"
        className={`absolute right-0 top-[52px] w-[300px] rounded-2xl border border-mist/30 bg-[#050d26]/95 p-5 shadow-[0_24px_70px_rgb(0_2_14/0.7)] transition-[opacity,transform,visibility] duration-200 narrow:left-4 narrow:right-4 narrow:top-[62px] narrow:w-auto ${isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"}`}
      >
        <button
          type="button"
          role="switch"
          aria-checked={isEnabled}
          className="group mb-3 flex min-h-11 w-full items-center justify-between text-[15px] font-semibold"
          onClick={onToggle}
        >
          Som ligado
          <span className="flex h-7 w-12 items-center rounded-full bg-mist/25 p-1 transition-colors group-aria-checked:bg-amber">
            <span className="size-5 rounded-full bg-white transition-transform group-aria-checked:translate-x-5" />
          </span>
        </button>
        <div className={`space-y-2 transition-opacity ${isEnabled ? "" : "opacity-50"}`}>
          {channels.map(({ id, label }) => (
            <VolumeSlider
              key={id}
              label={label}
              level={levels[id]}
              onChange={(level) => onChangeLevel(id, level)}
              onFinish={onFinishChange}
            />
          ))}
        </div>
        <button
          type="button"
          className="text-link mt-2 min-h-11 text-sm text-haze"
          onClick={onReset}
        >
          Voltar ao volume padrão
        </button>
      </div>
    </div>
  );
}
