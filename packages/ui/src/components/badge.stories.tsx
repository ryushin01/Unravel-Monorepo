import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, LevelBadge, VerdictBadge } from "./badge";

const meta: Meta<typeof Badge> = { title: "기본/Badge", component: Badge };
export default meta;
type Story = StoryObj<typeof Badge>;

export const Tones: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Badge>스택</Badge>
      <Badge tone="ember">진행 중</Badge>
      <VerdictBadge verdict="accepted" />
      <VerdictBadge verdict="wrong" />
      <VerdictBadge verdict="error" />
      <VerdictBadge verdict="timeout" />
    </div>
  ),
};
export const Levels: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 8 }}>
      <LevelBadge level={1} />
      <LevelBadge level={2} />
      <LevelBadge level={3} />
    </div>
  ),
};
