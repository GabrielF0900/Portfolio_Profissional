import type { Planet } from "./planets-data";

/** Miniatura do planeta, para os botões de escolha. */
export function PlanetIcon({ planet }: { planet: Planet }) {
  const [lit, shaded] = planet.iconColors;
  const gradientId = `planet-${planet.id}`;
  const radius = planet.hasRings ? 7.5 : 10;

  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="size-[26px]">
      <defs>
        <radialGradient id={gradientId} cx=".68" cy=".3" r=".85">
          <stop stopColor={lit} />
          <stop offset="1" stopColor={shaded} />
        </radialGradient>
      </defs>
      <circle cx="14" cy="14" r={radius} fill={`url(#${gradientId})`} />
      {planet.hasRings && (
        <path
          d="M6.900 12.300C3.200 15.300 1 18 1.800 19.200c1.300 1.900 8.300-.4 14.200-4.300s11-8.700 10.200-10c-.7-1.100-3.300-.7-6.700.7"
          fill="none"
          stroke={lit}
          strokeWidth="1.700"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
