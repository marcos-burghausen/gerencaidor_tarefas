import type { InputHTMLAttributes, ReactNode } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export function TextField({
  label,
  error,
  helperText,
  startIcon,
  endIcon,
  className = "",
  id,
  ...props
}: TextFieldProps) {
  const inputId = id || `input-${label?.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className={`space-y-xs ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-label-md text-on-surface font-medium"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {startIcon && (
          <div className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant">
            {startIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`
            w-full rounded bg-surface border transition-colors duration-200
            text-body-md text-on-surface placeholder:text-on-surface-variant
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-error focus:ring-error focus:border-error" : "border-outline-variant"}
            ${startIcon ? "pl-xl" : "pl-md"}
            ${endIcon ? "pr-xl" : "pr-md"}
            py-sm
          `}
          {...props}
        />
        {endIcon && (
          <div className="absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant">
            {endIcon}
          </div>
        )}
      </div>
      {error && <p className="text-label-sm text-error">{error}</p>}
      {helperText && !error && (
        <p className="text-label-sm text-on-surface-variant">{helperText}</p>
      )}
    </div>
  );
}
