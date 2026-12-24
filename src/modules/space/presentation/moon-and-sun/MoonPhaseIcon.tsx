import { BLOOD_MOON_INDEX, FULL_MOON_INDEX, moonPhasesData } from "./moon-phases-data";

const RADIUS = 11;

/** Metade iluminada, fechada pela elipse que separa o claro do escuro. */
function describeLitArea(cyclePosition: number): string {
  const cosine = Math.cos(cyclePosition * 2 * Math.PI);
  const isWaxing = cyclePosition <= 0.5;
  const outerSweep = isWaxing ? 1 : 0;
  const innerSweep = isWaxing === cosine > 0 ? 0 : 1;
  const terminatorRadius = (Math.abs(cosine) * RADIUS).toFixed(2);
  return `M14 3A11 11 0 0 ${outerSweep} 14 25A${terminatorRadius} 11 0 0 ${innerSweep} 14 3`;
}

export function MoonPhaseIcon({ phaseIndex }: { phaseIndex: number }) {
  const { cyclePosition } = moonPhasesData[phaseIndex];

  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="size-[26px]">
      {phaseIndex === BLOOD_MOON_INDEX ? (
        <>
          <circle cx="14" cy="14" r={RADIUS} fill="#c8401c" />
          <circle cx="10.5" cy="11" r="2.6" fill="#8f2811" />
          <circle cx="17" cy="17" r="3.2" fill="#8f2811" />
        </>
      ) : (
        <>
          <circle cx="14" cy="14" r={RADIUS} fill="#18244c" stroke="#7f95cf" strokeWidth="1.2" />
          {phaseIndex === FULL_MOON_INDEX && (
            <circle cx="14" cy="14" r={RADIUS} fill="#f1f4ff" />
          )}
          {phaseIndex !== FULL_MOON_INDEX && phaseIndex > 0 && (
            <path d={describeLitArea(cyclePosition)} fill="#f1f4ff" />
          )}
        </>
      )}
    </svg>
  );
}
