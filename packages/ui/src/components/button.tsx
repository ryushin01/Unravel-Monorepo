// 버튼 컴포넌트와, 같은 모양을 링크에도 입힐 수 있는 클래스 함수입니다.
import type { ComponentProps } from "react";
import { cx } from "../lib/cx";
import styles from "./button.module.scss";

// 버튼의 모양 종류입니다: 주요 동작, 기본(테두리), 위험한 동작, 조용한(눈에 덜 띄는) 동작.
export type ButtonVariant = "primary" | "ghost" | "danger" | "quiet";

// 모양을 정하는 값입니다. block은 가로를 꽉 채웁니다.
type Options = {
  variant?: ButtonVariant;
  size?: "md" | "small";
  block?: boolean;
  className?: string;
};

// 버튼 모양의 클래스 이름을 만듭니다. 링크(<a>, Next.js Link)를 버튼처럼 보이게 할 때도 이 함수를 씁니다.
// "다른 화면으로 간다"는 링크이고 "무언가를 한다"는 버튼입니다. 모양이 같아도 요소는 뜻에 맞게 고릅니다.
export function buttonClass({
  variant = "ghost",
  size = "md",
  block = false,
  className,
}: Options = {}): string {
  return cx(
    styles.button,
    styles[variant],
    size === "small" && styles.small,
    block && styles.block,
    className,
  );
}

// 네이티브 <button>이 받는 모든 속성(onClick, disabled, ref 등)에 모양 값을 더한 타입입니다.
export type ButtonProps = ComponentProps<"button"> & Options;

export function Button({
  variant,
  size,
  block,
  className,
  // type의 기본값을 "button"으로 둡니다. HTML의 기본값은 "submit"이라, 폼 안에서 실수로 폼을 제출하는 일을 막습니다.
  type = "button",
  // 나머지 속성은 ...props로 모아 <button>에 그대로 넘깁니다. React 19에서는 ref도 여기에 함께 들어옵니다(forwardRef가 필요 없습니다).
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, className })} {...props} />
  );
}
