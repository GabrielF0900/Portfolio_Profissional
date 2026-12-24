import { useLayoutEffect, useRef, type ReactNode } from "react";

interface InertAreaProps {
  isInert: boolean;
  children: ReactNode;
}

/** Quando inerte, o conteúdo sai do teclado, do mouse e dos leitores de tela. */
export function InertArea({ isInert, children }: InertAreaProps) {
  const area = useRef<HTMLDivElement>(null);

  /* antes dos outros efeitos, para o foco poder voltar a um botão daqui */
  useLayoutEffect(() => {
    if (area.current) area.current.inert = isInert;
  }, [isInert]);

  return <div ref={area}>{children}</div>;
}
