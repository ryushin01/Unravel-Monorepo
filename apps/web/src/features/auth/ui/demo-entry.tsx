// 공개 데모의 둘러보기 버튼 묶음입니다. 데모 모드에서만 화면에 둡니다.
import { buttonClass } from "@unravel/ui";
import { demoLoginAction } from "../api/actions";
import styles from "./auth.module.scss";

// next는 로그인 뒤 돌아갈 주소입니다(없을 수 있습니다).
export function DemoEntry({ adminUrl, next }: { adminUrl: string; next?: string }) {
  return (
    <div className={styles.demo}>
      {/* <form action={서버 액션}>은 자바스크립트가 아직 준비되지 않아도 동작합니다. 버튼을 누르면 폼이 서버 액션을 부릅니다. */}
      <form action={demoLoginAction}>
        {/* 눈에 보이지 않는 입력칸으로 "어떤 역할로 들어갈지"를 함께 보냅니다. */}
        <input type="hidden" name="role" value="learner" />
        {next ? <input type="hidden" name="next" value={next} /> : null}
        {/* 여기서는 Button 컴포넌트 대신 <button>에 같은 모양의 클래스(buttonClass)를 씁니다. 서버 컴포넌트에서도 쓸 수 있습니다. */}
        <button type="submit" className={buttonClass({ variant: "primary", block: true })}>
          학습자로 둘러보기
        </button>
      </form>
      <form action={demoLoginAction}>
        <input type="hidden" name="role" value="company" />
        <button type="submit" className={buttonClass({ variant: "primary", block: true })}>
          기업 담당자로 둘러보기
        </button>
      </form>
      {/* 백오피스는 다른 사이트(다른 출처)라서 폼이 아니라 링크로 보냅니다. */}
      <a className={buttonClass({ block: true })} href={`${adminUrl}/login`}>
        운영자로 둘러보기 (백오피스)
      </a>
    </div>
  );
}
