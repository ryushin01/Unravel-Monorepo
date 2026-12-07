// 모범 답안 해설을 펼쳤는지를 이 브라우저에 기억하는 컴포넌트입니다. 한 번 확인하고 펼쳤으면 다음에는 다시 묻지 않습니다.
"use client";

import { EditorialReveal, type EditorialView } from "@unravel/ui";
import { writeNumber } from "@/shared/lib";
import { useStoredNumber } from "@/shared/lib/use-stored-number";

// solved는 이 문제를 이미 풀었는지입니다. 풀기 전에 펼치려 하면 한 번 더 확인합니다.
export function EditorialPanel({
  slug,
  editorial,
  solved,
}: {
  slug: string;
  editorial: EditorialView;
  solved: boolean;
}) {
  // 저장된 값을 읽습니다. 읽기 전에는 null, 그 뒤에는 0(접힘) 또는 1(펼침)입니다.
  const stored = useStoredNumber(`editorial:${slug}`);
  // 숫자를 "아직 모름(null) / 펼침(true) / 접힘(false)"으로 바꿉니다.
  const initial = stored === null ? null : stored === 1;
  return (
    <EditorialReveal
      // key가 바뀌면 React는 컴포넌트를 새로 만듭니다. 저장된 값을 읽은 뒤 그 값으로 처음 상태를 다시 잡으려고 씁니다.
      key={initial === null ? "loading" : String(initial)}
      editorial={editorial}
      solved={solved}
      // 아직 모를 때는 접힌 상태로 그립니다.
      initialOpen={initial ?? false}
      // 펼치거나 접을 때마다 브라우저에 적어 둡니다.
      onOpenChange={(open) => writeNumber(`editorial:${slug}`, open ? 1 : 0)}
    />
  );
}
