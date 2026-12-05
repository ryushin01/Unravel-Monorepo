import { getSession } from "@/shared/api/index.server";
import { AccountItem } from "./account-item";

export async function Account() {
  return <AccountItem user={await getSession()} />;
}
