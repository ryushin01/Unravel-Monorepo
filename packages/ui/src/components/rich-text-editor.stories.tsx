import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { sampleDoc } from "../stories/fixtures";
import { RichTextEditor } from "./rich-text-editor";

const meta: Meta<typeof RichTextEditor> = {
  title: "문제/RichTextEditor",
  component: RichTextEditor,
};
export default meta;

function Controlled() {
  const [value, setValue] = useState(sampleDoc);
  return (
    <RichTextEditor
      label="문제 설명"
      value={value}
      onChange={setValue}
      hint="굵게·코드·목록·코드 블록을 쓸 수 있습니다."
    />
  );
}

export const Default: StoryObj<typeof RichTextEditor> = { render: () => <Controlled /> };
