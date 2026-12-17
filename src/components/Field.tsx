interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

/** Label, control and hint, wired together so every control has an accessible name. */
export function Field({ id, label, hint, children, className }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
