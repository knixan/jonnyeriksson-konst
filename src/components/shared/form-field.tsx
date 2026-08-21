import { cloneElement, isValidElement, useId } from "react";

export function FormField({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const errorId = useId();
  const field = isValidElement<{
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }>(children)
    ? cloneElement(children, {
        "aria-invalid": !!error,
        ...(error ? { "aria-describedby": errorId } : {}),
      })
    : children;

  return (
    <label
      className={`flex flex-col gap-1 text-sm text-primary ${className ?? ""}`}
    >
      {label}
      {field}
      {error ? (
        <span id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </span>
      ) : null}
    </label>
  );
}
