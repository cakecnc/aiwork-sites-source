import SearchInfo from "./SearchInfo";
import { pageMetadata } from "./page-metadata";
import type { Metadata } from "next";
import Showcase from "./showcase/Showcase";

const description =
  "AIWORK Browser Free로 웹 탐색과 AI 대화를 한 화면에서. Mac용 무료 다운로드, 설치 방법과 AI 모델 연결 조건을 확인하고 앱·웹사이트 개발과 AI 코드 수정·완성을 상담하세요.";
export const metadata: Metadata = pageMetadata(
  "/",
  "AIWORK Browser Free | 웹 탐색과 AI 대화를 한 화면에서",
  description,
);
export default function Home() {
  return (
    <>
      <SearchInfo kind="application" />
      <Showcase />
    </>
  );
}
