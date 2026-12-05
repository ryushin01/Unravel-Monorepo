import { roleLabel } from "@unravel/domain";
import { Badge, ScrollRegion } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Card, Container, Loading, PageHeader, Section } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./users.module.scss";

export const usersMetadata: Metadata = { title: "사용자" };

export async function UsersBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  await requireAdmin();
  const users = await api().adminListUsers(await sessionToken());
  return (
    <Section id="people" title={`모든 계정 · ${users.length}`}>
      <Card className={styles.tableCard}>
        <ScrollRegion label="사용자 표" className={styles.scroll}>
          <table className={styles.table}>
            <caption className={styles.srOnly}>사용자 {users.length}명</caption>
            <thead>
              <tr>
                <th scope="col">이름</th>
                <th scope="col">이메일</th>
                <th scope="col">역할</th>
                <th scope="col">회사</th>
                <th scope="col">제출</th>
                <th scope="col">가입</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <th scope="row">{u.name}</th>
                  <td>{u.email}</td>
                  <td>
                    <Badge
                      tone={
                        u.role === "admin" ? "ember" : u.role === "company" ? "warn" : "neutral"
                      }
                    >
                      {roleLabel[u.role]}
                    </Badge>
                  </td>
                  <td>{u.companyName ?? "—"}</td>
                  <td>{u.submissionCount}</td>
                  <td>{formatDateTime(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </Card>
      <DataNotice />
    </Section>
  );
}

export function UsersPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · People"
        title="사용자"
        lead="학습자·기업 담당자·운영자 계정입니다."
      />
      <Suspense fallback={<Loading />}>
        <UsersBody />
      </Suspense>
    </Container>
  );
}
