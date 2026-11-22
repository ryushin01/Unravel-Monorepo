import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, buttonClass } from "./button";

const meta: Meta<typeof Button> = {
  title: "기본/Button",
  component: Button,
  args: { children: "여정 시작하기" },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: "primary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger", children: "테스트 마감" } };
export const Quiet: Story = { args: { variant: "quiet", children: "처음부터 다시" } };
export const Disabled: Story = { args: { variant: "primary", disabled: true } };
export const AsLink: Story = {
  render: () => (
    <a className={buttonClass({ variant: "primary" })} href="#problems">
      문제 둘러보기
    </a>
  ),
};
