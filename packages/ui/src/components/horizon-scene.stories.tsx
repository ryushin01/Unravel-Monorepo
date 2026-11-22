import type { Meta, StoryObj } from "@storybook/react-vite";
import { HorizonScene } from "./horizon-scene";

const meta: Meta<typeof HorizonScene> = {
  title: "연출/HorizonScene",
  component: HorizonScene,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div style={{ position: "relative", height: 480 }}>
      <HorizonScene {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof HorizonScene>;

export const Threshold: Story = { args: { position: 0 } };
export const PhotonRing: Story = { args: { position: 3 } };
export const TimeDilation: Story = { args: { position: 6 } };
export const Singularity: Story = { args: { position: 7 } };
