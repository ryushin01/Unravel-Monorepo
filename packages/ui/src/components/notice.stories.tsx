import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { DemoBanner, EmptyState, Panel, Stat, StatList, StatusMessage } from "./notice";

const meta: Meta<typeof DemoBanner> = { title: "기본/Notice", component: DemoBanner };
export default meta;
type Story = StoryObj<typeof DemoBanner>;

export const Demo: Story = {
  render: () => (
    <DemoBanner action={<Button size="small">데모 데이터 초기화</Button>}>
      공개 데모입니다. 바꾼 내용은 서버가 다시 시작되면 처음 상태로 돌아갑니다.
    </DemoBanner>
  ),
};
export const Status: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 8 }}>
      <StatusMessage>노트를 저장했습니다.</StatusMessage>
      <StatusMessage tone="ok">모든 테스트를 통과했습니다.</StatusMessage>
      <StatusMessage tone="danger">제출하지 못했습니다.</StatusMessage>
    </div>
  ),
};
export const PanelWithStats: Story = {
  render: () => (
    <Panel title="나의 진행" id="progress">
      <StatList label="진행 요약">
        <Stat label="푼 문제" value={5} unit="/ 12" />
        <Stat label="제출" value={14} />
      </StatList>
    </Panel>
  ),
};
export const Empty: Story = {
  render: () => <EmptyState title="아직 제출이 없습니다.">첫 문제를 풀어 보세요.</EmptyState>,
};
