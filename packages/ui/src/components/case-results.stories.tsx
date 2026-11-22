import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaseResults } from "./case-results";

const meta: Meta<typeof CaseResults> = { title: "문제/CaseResults", component: CaseResults };
export default meta;

export const Mixed: StoryObj<typeof CaseResults> = {
  args: {
    caption: "실행 결과",
    rows: [
      {
        testCase: { args: ["--oo-o"], expected: 2 },
        result: { status: "passed", actual: "2", durationMs: 0.4, logs: ["확인"] },
      },
      {
        testCase: { args: ["ooo"], expected: 1 },
        result: { status: "failed", actual: "3", durationMs: 0.2, logs: [] },
      },
      {
        testCase: null,
        result: {
          status: "timeout",
          message: "2초 안에 끝나지 않았습니다.",
          durationMs: 2000,
          logs: [],
        },
      },
      { testCase: null, result: null },
    ],
  },
};
