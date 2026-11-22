import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleDoc } from "../stories/fixtures";
import { RichTextView } from "./rich-text";

const meta: Meta<typeof RichTextView> = {
  title: "문제/RichTextView",
  component: RichTextView,
  args: { doc: sampleDoc },
};
export default meta;
export const Statement: StoryObj<typeof RichTextView> = {};
