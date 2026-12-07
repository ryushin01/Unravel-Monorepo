"use client";

import { EditorialReveal, type EditorialView } from "@unravel/ui";
import { useStoredNumber, writeNumber } from "@/shared/lib";

/** 모범 답안 해설을 펼쳤는지 이 브라우저에 기억한다(한 번 확인했으면 다시 묻지 않음). */
export function EditorialPanel({
  slug,
  editorial,
  solved,
}: {
  slug: string;
  editorial: EditorialView;
  solved: boolean;
}) {
  const stored = useStoredNumber(`editorial:${slug}`);
  const initial = stored === null ? null : stored === 1;
  return (
    <EditorialReveal
      key={initial === null ? "loading" : String(initial)}
      editorial={editorial}
      solved={solved}
      initialOpen={initial ?? false}
      onOpenChange={(open) => writeNumber(`editorial:${slug}`, open ? 1 : 0)}
    />
  );
}
