import type { Meta, StoryObj } from "@storybook/react-vite";
import { Logo, LogoMark } from "./logo";

const meta: Meta<typeof Logo> = { title: "기본/Logo", component: Logo };
export default meta;
type Story = StoryObj<typeof Logo>;

export const Wordmark: Story = {};
export const Backoffice: Story = { args: { suffix: "BACKOFFICE" } };
export const Mark: Story = { render: () => <LogoMark size={64} label="Unravel" /> };
/** 밝은 바탕에서 쓰는 어두운 판 */
export const OnLight: Story = {
  render: () => (
    <div style={{ background: "#f4e8dd", padding: 24, display: "grid", gap: 16 }}>
      <Logo tone="dark" />
      <LogoMark size={64} label="Unravel" tone="dark" />
    </div>
  ),
};
