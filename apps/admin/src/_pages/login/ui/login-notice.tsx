import { NoticeView } from "./notice-view";

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function Notice({ searchParams }: { searchParams: Search }) {
  return <NoticeView params={await searchParams} />;
}
