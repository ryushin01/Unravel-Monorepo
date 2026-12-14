// 기록된 제출 코드를 이 브라우저에서 다시 채점하는 버튼입니다.
// 버튼 자체는 두 앱이 함께 쓰는 @unravel/app에 있고, 여기서는 사례를 받아 오는 서버 액션만 이어 줍니다.
"use client";

import { RegradeButton as SharedRegradeButton } from "@unravel/app/regrade-button";
import type { ComponentProps } from "react";
import { reviewCasesAction } from "../api/regrade-actions";

export function RegradeButton(
  props: Omit<ComponentProps<typeof SharedRegradeButton>, "loadCases">,
) {
  return <SharedRegradeButton {...props} loadCases={reviewCasesAction} />;
}
