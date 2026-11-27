import type { Meta, StoryObj } from "@storybook/react-vite";
import { sampleEditorial } from "../stories/fixtures";
import { EditorialReveal } from "./editorial-reveal";

const meta: Meta<typeof EditorialReveal> = {
  title: "문제/EditorialReveal",
  component: EditorialReveal,
  args: { editorial: sampleEditorial },
};
export default meta;
type Story = StoryObj<typeof EditorialReveal>;

/** 아직 풀지 못함: 스포일러 경고와 '해설 보기' 확인 단계 */
export const Locked: Story = {};
/** 정답을 맞힘: 확인 없이 펼칠 수 있다 */
export const Solved: Story = { args: { solved: true } };
export const Open: Story = { args: { initialOpen: true } };
