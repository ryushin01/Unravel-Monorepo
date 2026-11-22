import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleSteps } from "../stories/fixtures";
import { StepReveal } from "./step-reveal";

const meta: Meta<typeof StepReveal> = {
  title: "문제/StepReveal",
  component: StepReveal,
  args: { steps: sampleSteps },
};
export default meta;
type Story = StoryObj<typeof StepReveal>;

export const Closed: Story = {};
export const Partly: Story = { args: { initialRevealed: 2 } };
export const AllOpen: Story = { args: { initialRevealed: 3 } };
