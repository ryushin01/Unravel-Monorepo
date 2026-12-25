// 정적 데모의 안내: 데모 데이터를 다시 만들었을 때만 상태 안내(role="status")가 보입니다.
import { render, screen, waitFor } from "@testing-library/react";
import { DataNotice } from "./data-notice.demo";

const mockIsDataFallback = jest.fn<Promise<boolean>, []>();
jest.mock("../api/index.server", () => ({ isDataFallback: () => mockIsDataFallback() }));

it("데모 데이터를 처음 상태로 다시 만들었으면 지워졌다고 알린다", async () => {
  mockIsDataFallback.mockResolvedValue(true);
  render(<DataNotice />);
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent("전에 바꾼 내용은 지워졌습니다"),
  );
});

it("평소에는 빈 상태 상자만 둔다", async () => {
  mockIsDataFallback.mockResolvedValue(false);
  render(<DataNotice />);
  await waitFor(() => expect(mockIsDataFallback).toHaveBeenCalled());
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});
