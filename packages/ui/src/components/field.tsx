import { type ComponentProps, type ReactNode, useId } from "react";
import styles from "./field.module.scss";

type FieldShell = {
  label: string;
  hint?: ReactNode;
  error?: string;
  /** 레이블 옆 '필수' 표시 */
  requiredMark?: boolean;
};

function describedBy(
  hintId: string,
  errorId: string,
  hint: unknown,
  error: unknown,
): string | undefined {
  return [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
}

function Shell({
  id,
  label,
  hint,
  error,
  requiredMark,
  children,
}: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {requiredMark ? <span className={styles.required}> (필수)</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type TextFieldProps = FieldShell & ComponentProps<"input">;

/** 레이블·도움말·오류를 입력칸과 aria-describedby로 묶는다. 오류가 있으면 aria-invalid. */
export function TextField({
  label,
  hint,
  error,
  requiredMark,
  id,
  className,
  ...props
}: TextFieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} hint={hint} error={error} requiredMark={requiredMark}>
      <input
        id={fieldId}
        className={[styles.control, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      />
    </Shell>
  );
}

export type TextAreaFieldProps = FieldShell & ComponentProps<"textarea">;

export function TextAreaField({
  label,
  hint,
  error,
  requiredMark,
  id,
  className,
  ...props
}: TextAreaFieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} hint={hint} error={error} requiredMark={requiredMark}>
      <textarea
        id={fieldId}
        className={[styles.control, styles.textarea, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      />
    </Shell>
  );
}

export type SelectFieldProps = FieldShell &
  ComponentProps<"select"> & { options: { value: string; label: string }[] };

export function SelectField({
  label,
  hint,
  error,
  requiredMark,
  id,
  options,
  className,
  ...props
}: SelectFieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} hint={hint} error={error} requiredMark={requiredMark}>
      <select
        id={fieldId}
        className={[styles.control, styles.select, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}
