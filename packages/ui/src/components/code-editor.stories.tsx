import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { CodeEditor } from "./code-editor";

const meta: Meta<typeof CodeEditor> = { title: "문제/CodeEditor", component: CodeEditor };
export default meta;

function Controlled() {
  const [value, setValue] = useState("function solution(rope) {\n  return 0;\n}\n");
  return <CodeEditor label="풀이 코드 (JavaScript)" value={value} onChange={setValue} />;
}

export const Default: StoryObj<typeof CodeEditor> = { render: () => <Controlled /> };
