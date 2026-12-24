export type PillVariant = "primary" | "secondary";

const base =
  "inline-flex min-h-[54px] items-center justify-center gap-3 whitespace-nowrap rounded-full px-8 text-base font-bold transition-[background-color,box-shadow,color] duration-300 disabled:cursor-default disabled:opacity-35 narrow:min-h-[52px]";

const variants: Record<PillVariant, string> = {
  primary: "bg-star text-ink hover:bg-amber hover:shadow-ember",
  secondary:
    "bg-panel/50 text-star shadow-outline backdrop-blur-sm hover:bg-panel-light/75 hover:shadow-outline-strong",
};

export function pillClassName(variant: PillVariant): string {
  return `${base} ${variants[variant]}`;
}
