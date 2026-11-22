import type { Meta, StoryObj } from "@storybook/react-vite";
import { SelectField, TextAreaField, TextField } from "./field";

const meta: Meta<typeof TextField> = { title: "기본/Field", component: TextField };
export default meta;
type Story = StoryObj<typeof TextField>;

export const Text: Story = {
  args: { label: "이메일", type: "email", hint: "로그인에 쓰는 주소입니다.", requiredMark: true },
};
export const WithError: Story = {
  args: { label: "이메일", defaultValue: "abc", error: "이메일 형식이 아닙니다." },
};
export const TextArea: Story = {
  render: () => <TextAreaField label="안내 문구" hint="지원자에게 보여 줍니다." />,
};
export const Select: Story = {
  render: () => (
    <SelectField
      label="난이도"
      options={[
        { value: "", label: "전체" },
        { value: "1", label: "Lv.1 입문" },
      ]}
    />
  ),
};
