import { useState } from "react";

/** Guarda o último valor, para um painel não ficar vazio enquanto se despede da tela. */
export function useLastValue<T>(value: T | null): T | null {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(value);
  return value ?? last;
}
