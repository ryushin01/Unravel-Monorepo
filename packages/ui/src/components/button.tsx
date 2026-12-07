import type { ComponentProps } from "react";
import { cx } from "../lib/cx";
import styles from "./button.module.scss";

export type ButtonVariant = "primary" | "ghost" | "danger" | "quiet";

type Options = {
  variant?: ButtonVariant;
  size?: "md" | "small";
  block?: boolean;
  className?: string;
};

/** 링크(<a>, Next.js Link)를 버튼 모양으로 보일 때도 같은 클래스를 쓴다. */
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

export type ButtonProps = ComponentProps<"button"> & Options;

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, className })} {...props} />
  );
}
