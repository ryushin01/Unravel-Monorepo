import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleStatement } from "../stories/fixtures";
import { MarkdownView } from "./markdown-view";

const meta: Meta<typeof MarkdownView> = {
  title: "문제/MarkdownView",
  component: MarkdownView,
  args: { children: sampleStatement },
};
export default meta;

/** 서버 파이프라인(remark·rehype·KaTeX·Shiki)이 만든 문제 설명: 수식·표·코드 블록·제목 앵커 */
export const Statement: StoryObj<typeof MarkdownView> = {};
