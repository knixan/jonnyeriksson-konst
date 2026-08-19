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
  // det här return statement är för att rendera ett formulärfält som innehåller en etikett,
  // ett textfält och eventuellt ett felmeddelande. Etiketten visas ovanför textfältet,
  // och om det finns ett felmeddelande visas det under textfältet i rött. Klassen för
  // formulärfältet kan anpassas med className-propen.

  return (
    <label
      className={`flex flex-col gap-1 text-sm text-primary ${className ?? ""}`}
    >
      {label}
      {children}
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
    </label>
  );
}
