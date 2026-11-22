import type { Meta, StoryObj } from "@storybook/react-vite";
import { Logo, LogoMark } from "./logo";

const meta: Meta<typeof Logo> = { title: "기본/Logo", component: Logo };
export default meta;
type Story = StoryObj<typeof Logo>;

export const Wordmark: Story = {};
export const Backoffice: Story = { args: { suffix: "BACKOFFICE" } };
export const Mark: Story = { render: () => <LogoMark size={64} label="Unravel" /> };
