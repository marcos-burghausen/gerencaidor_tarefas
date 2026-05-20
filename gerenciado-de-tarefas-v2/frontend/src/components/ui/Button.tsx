import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center gap-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface";

  const variantClasses = {
    primary:
      "bg-primary text-on-primary hover:bg-primary-container active:bg-primary-fixed-dim",
    secondary:
      "bg-secondary text-on-secondary hover:bg-secondary-container active:bg-secondary-fixed-dim",
    ghost:
      "bg-transparent text-on-surface border border-outline-variant hover:bg-surface-container-high hover:border-outline",
    danger: "bg-error text-on-error hover:bg-error-container active:opacity-90",
  };

  const sizeClasses = {
    sm: "px-md py-xs text-label-md rounded",
    md: "px-md py-sm text-label-md rounded",
    lg: "px-lg py-md text-body-md rounded-lg",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
