import { forwardRef, type ButtonHTMLAttributes } from "react";
import { pillClassName, type PillVariant } from "./pill-class-name";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillVariant;
}

export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(function PillButton(
  { variant = "primary", className = "", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={`${pillClassName(variant)} ${className}`}
      {...props}
    />
  );
});
