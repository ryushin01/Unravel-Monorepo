import { getSession } from "@/shared/api/index.server";
import { UserMenu } from "./user-menu";

export async function UserArea() {
  return <UserMenu user={await getSession()} />;
}
