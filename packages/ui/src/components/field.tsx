// 입력칸 컴포넌트입니다(한 줄 입력, 여러 줄 입력, 선택 상자). 레이블·도움말·오류 문구를 입력칸과 접근성 속성으로 이어 줍니다.
import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "../lib/cx";
import styles from "./field.module.scss";

// 세 입력칸이 같이 받는 값입니다.
type FieldShell = {
  label: string;
  // 입력칸 아래의 도움말입니다.
  hint?: ReactNode;
  // 오류 문구입니다. 있으면 입력칸이 "잘못됨" 상태가 됩니다.
  error?: string;
  // 레이블 옆에 '(필수)'를 보여 줄지입니다.
  requiredMark?: boolean;
};

// aria-describedby에 넣을 id 목록을 만듭니다. 오류와 도움말 가운데 있는 것만 공백으로 이어 붙입니다.
function describedBy(
  hintId: string,
  errorId: string,
  hint: unknown,
  error: unknown,
): string | undefined {
  // 둘 다 없으면 빈 글자 대신 undefined를 돌려줘 속성 자체가 붙지 않게 합니다.
  return cx(error ? errorId : null, hint ? hintId : null) || undefined;
}

// 레이블 + 입력칸(children) + 도움말 + 오류를 한 묶음으로 그리는 껍데기입니다. 세 입력칸이 같이 씁니다.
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
      {/* <label htmlFor>가 입력칸의 id를 가리킵니다. 레이블을 눌러도 입력칸에 초점이 가고, 화면 읽기 프로그램이 입력칸의 이름으로 읽습니다. */}
      {/* placeholder만으로 레이블을 대신하지 않습니다. 글자를 치면 사라지고 대비도 낮기 때문입니다. */}
      <label htmlFor={id} className={styles.label}>
        {label}
        {/* 필수 표시는 색이나 별표가 아니라 글자("필수")로 알립니다. */}
        {requiredMark ? <span className={styles.required}> (필수)</span> : null}
      </label>
      {children}
      {/* 도움말과 오류에는 id를 붙여, 입력칸의 aria-describedby가 가리킬 수 있게 합니다. */}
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

// 네이티브 <input>이 받는 모든 속성에 위 값을 더한 타입입니다.
export type TextFieldProps = FieldShell & ComponentProps<"input">;

// 한 줄 입력칸입니다.
export function TextField({
  label,
  hint,
  error,
  requiredMark,
  id,
  className,
  // 우리가 따로 다루는 값을 빼고, 나머지(name, type, value, onChange, ref 등)는 ...props로 모아 <input>에 그대로 넘깁니다.
  ...props
}: TextFieldProps) {
  // id를 주지 않으면 useId가 고유한 id를 만들어 줍니다. 같은 화면에 입력칸이 여러 개 있어도 겹치지 않습니다.
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Shell id={fieldId} label={label} hint={hint} error={error} requiredMark={requiredMark}>
      <input
        id={fieldId}
        className={cx(styles.control, className)}
        // 오류가 있으면 aria-invalid로 "이 칸의 값이 잘못됐다"고 알립니다. 없을 때는 undefined라 속성이 붙지 않습니다.
        aria-invalid={error ? true : undefined}
        // 입력칸에 초점이 가면 화면 읽기 프로그램이 오류와 도움말을 이어서 읽어 줍니다.
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      />
    </Shell>
  );
}

// 네이티브 <textarea>가 받는 속성에 위 값을 더한 타입입니다.
export type TextAreaFieldProps = FieldShell & ComponentProps<"textarea">;

// 여러 줄 입력칸입니다. 구조는 TextField와 같습니다.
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
        className={cx(styles.control, styles.textarea, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      />
    </Shell>
  );
}

// 네이티브 <select>가 받는 속성에 선택지 목록을 더한 타입입니다.
export type SelectFieldProps = FieldShell &
  ComponentProps<"select"> & { options: { value: string; label: string }[] };

// 선택 상자입니다. 선택지는 { value, label } 배열로 받습니다.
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
        className={cx(styles.control, styles.select, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(`${fieldId}-hint`, `${fieldId}-error`, hint, error)}
        {...props}
      >
        {options.map((option) => (
          // 선택지마다 <option>을 그립니다. 값이 겹치지 않으므로 key로 씁니다.
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}
