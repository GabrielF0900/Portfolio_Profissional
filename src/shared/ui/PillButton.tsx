import type { ButtonHTMLAttributes } from "react";
import { pillClassName, type PillVariant } from "./pill-class-name";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillVariant;
}

export function PillButton({ variant = "primary", className = "", ...props }: PillButtonProps) {
  return <button type="button" className={`${pillClassName(variant)} ${className}`} {...props} />;
}
