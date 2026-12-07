// 사용자 화면(/users)입니다. 학습자·기업 담당자·운영자 계정을 표로 보여 줍니다.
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

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function UsersBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 운영자가 아니면 로그인 화면으로 보냅니다.
  await requireAdmin();
  const users = await api().adminListUsers(await sessionToken());
  return (
    <Section id="people" title={`모든 계정 · ${users.length}`}>
      <Card className={styles.tableCard}>
        {/* 열이 많은 표는 좁은 화면에서 넘칩니다. 표만 가로로 스크롤되게 감쌉니다(페이지 전체가 밀리지 않습니다). */}
        <ScrollRegion label="사용자 표" className={styles.scroll}>
          <table className={styles.table}>
            {/* caption은 표의 이름입니다. 위에 같은 제목이 보이므로 눈에는 숨기고 화면 읽기 프로그램에만 읽어 줍니다. */}
            <caption className={styles.srOnly}>사용자 {users.length}명</caption>
            <thead>
              <tr>
                {/* 열 제목에는 scope="col"을 붙입니다. */}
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
                  {/* 줄의 제목(이름) 칸에는 <th scope="row">를 씁니다. 화면 읽기 프로그램이 칸을 읽을 때 "누구의 값인지"를 함께 읽어 줍니다. */}
                  <th scope="row">{u.name}</th>
                  <td>{u.email}</td>
                  <td>
                    <Badge
                      // 역할마다 배지 색을 달리하지만, 글자(운영자·기업·학습자)도 함께 보여 줍니다.
                      tone={
                        u.role === "admin" ? "ember" : u.role === "company" ? "warn" : "neutral"
                      }
                    >
                      {roleLabel[u.role]}
                    </Badge>
                  </td>
                  {/* 회사가 없는 계정은 "—"로 표시합니다. */}
                  <td>{u.companyName ?? "—"}</td>
                  <td>{u.submissionCount}</td>
                  <td>{formatDateTime(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </Card>
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </Section>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function UsersPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · People"
        title="사용자"
        lead="학습자·기업 담당자·운영자 계정입니다."
      />
      {/* 목록이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <UsersBody />
      </Suspense>
    </Container>
  );
}
