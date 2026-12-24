import type { HTMLAttributes } from "react";

interface RevealPanelProps extends HTMLAttributes<HTMLDivElement> {
  isVisible: boolean;
}

/**
 * Painel que surge sobre a cena. Escondido, ele sai também da navegação por teclado
 * e dos leitores de tela, por causa do visibility.
 */
export function RevealPanel({ isVisible, className = "", ...props }: RevealPanelProps) {
  const visibility = isVisible
    ? "visible translate-y-0 opacity-100"
    : "invisible translate-y-3.5 opacity-0";

  return (
    <div
      className={`fixed transition-[opacity,transform,visibility] duration-1000 ease-settle ${visibility} ${className}`}
      {...props}
    />
  );
}
