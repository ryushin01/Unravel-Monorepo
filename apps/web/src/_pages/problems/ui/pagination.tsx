// 문제 목록의 쪽 이동 링크입니다. 링크(주소의 ?page=)로 만들어 자바스크립트 없이도 움직이고, 주소를 공유할 수 있습니다.
import Link from "next/link";
import styles from "./problems.module.scss";

export function Pagination({
  page,
  pageCount,
  params,
}: {
  // 지금 쪽(1부터)과 전체 쪽 수입니다.
  page: number;
  pageCount: number;
  // 지금 주소의 ? 뒤 값입니다. 검색·정렬 조건을 그대로 두고 page만 바꾼 주소를 만듭니다.
  params: Record<string, string>;
}) {
  // 한 쪽뿐이면 그리지 않습니다.
  if (pageCount <= 1) return null;
  // n쪽으로 가는 주소입니다. 1쪽은 page를 빼서 기본 주소와 같게 둡니다.
  const href = (n: number) => {
    const next = new URLSearchParams(params);
    if (n === 1) next.delete("page");
    else next.set("page", String(n));
    const query = next.toString();
    return query ? `/problems?${query}` : "/problems";
  };
  // 1부터 pageCount까지의 쪽 번호입니다(100문제 ÷ 20 = 다섯 쪽이라 모두 보여 줍니다).
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    // <nav>에 이름을 붙여 "쪽 이동" 영역으로 알립니다.
    <nav aria-label="쪽 이동" className={styles.pagination}>
      <ul>
        {/* 처음과 끝에서는 이전·다음 링크를 그리지 않습니다(누를 수 없는 링크를 두지 않습니다). */}
        {page > 1 ? (
          <li>
            <Link href={href(page - 1)} className={styles.pageLink}>
              이전
            </Link>
          </li>
        ) : null}
        {pages.map((n) => (
          <li key={n}>
            {/* 지금 쪽에는 aria-current="page"를 붙여 화면 읽기 프로그램이 "지금 쪽"이라고 읽게 합니다. */}
            <Link
              href={href(n)}
              className={styles.pageLink}
              aria-current={n === page ? "page" : undefined}
            >
              {/* 보이는 숫자 뒤에 화면 읽기용 "쪽"을 붙여 이름이 "2쪽"이 됩니다. 보이는 글자가 이름 안에 있어야 합니다(WCAG 2.5.3). */}
              {n}
              <span className="visuallyHidden">쪽</span>
            </Link>
          </li>
        ))}
        {page < pageCount ? (
          <li>
            <Link href={href(page + 1)} className={styles.pageLink}>
              다음
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
