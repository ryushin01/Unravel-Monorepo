import type { Preview } from "@storybook/react-vite";
import "../src/styles/global.scss";

const preview: Preview = {
  parameters: {
    layout: "padded",
    backgrounds: { disable: true },
    // 모든 스토리를 axe로 검사하고, 위반이 있으면 실패로 본다(e2e/storybook.spec.ts에서도 다시 검사).
    a11y: { test: "error" },
  },
  decorators: [
    (Story) => (
      <div
        lang="ko"
        style={{ background: "#050303", color: "#f4e8dd", padding: "1.5rem", minHeight: "100%" }}
      >
        <Story />
      </div>
    ),
  ],
};

export default preview;
