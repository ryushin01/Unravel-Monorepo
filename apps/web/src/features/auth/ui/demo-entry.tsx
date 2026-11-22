import { buttonClass } from "@unravel/ui";
import { demoLoginAction } from "../api/actions";
import styles from "./auth.module.scss";

/** 공개 데모의 둘러보기 버튼. 데모 모드에서만 화면에 둔다. */
export function DemoEntry({ adminUrl, next }: { adminUrl: string; next?: string }) {
  return (
    <div className={styles.demo}>
      <form action={demoLoginAction}>
        <input type="hidden" name="role" value="learner" />
        {next ? <input type="hidden" name="next" value={next} /> : null}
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
      <a className={buttonClass({ block: true })} href={`${adminUrl}/login`}>
        운영자로 둘러보기 (백오피스)
      </a>
    </div>
  );
}
