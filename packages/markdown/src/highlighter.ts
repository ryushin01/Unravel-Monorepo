import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";
import bash from "@shikijs/langs/bash";
import cpp from "@shikijs/langs/cpp";
import java from "@shikijs/langs/java";
import javascript from "@shikijs/langs/javascript";
import json from "@shikijs/langs/json";
import python from "@shikijs/langs/python";
import typescript from "@shikijs/langs/typescript";
import githubDarkDefault from "@shikijs/themes/github-dark-default";
import githubLightDefault from "@shikijs/themes/github-light-default";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";

// Shiki는 서버에서만 돈다. 필요한 문법·테마만 가져오고 WASM 대신 JavaScript 정규식 엔진을 써서
// 서버 번들이 작고, 네트워크·파일 내려받기 없이(오프라인) 같은 결과를 낸다.

/** 코드 블록에 붙일 수 있는 언어와 화면에 보일 이름. 목록 밖 언어는 강조 없이 '코드'로 보인다. */
export const LANGUAGE_LABELS: Record<string, string> = {
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  python: "Python",
  py: "Python",
  java: "Java",
  cpp: "C++",
  "c++": "C++",
  json: "JSON",
  bash: "Bash",
  sh: "Bash",
  shell: "Bash",
  plaintext: "텍스트",
  text: "텍스트",
  txt: "텍스트",
};

/** 다크(유저 웹)·라이트(백오피스) 두 테마 색을 CSS 변수(--shiki-dark·--shiki-light)로 함께 낸다. */
export const SHIKI_THEMES = { dark: "github-dark-default", light: "github-light-default" } as const;

let highlighter: Promise<HighlighterCore> | null = null;

export function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [githubDarkDefault, githubLightDefault],
    langs: [javascript, typescript, python, java, cpp, json, bash],
    // target을 고정한다. 'auto'면 Node 버전(24·26)에 따라 정규식 기능이 달라져 강조 결과가 바뀐다.
    engine: createJavaScriptRegexEngine({ target: "ES2024" }),
  });
  return highlighter;
}
