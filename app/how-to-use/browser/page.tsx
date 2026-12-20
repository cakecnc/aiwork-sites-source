import type { Metadata } from "next";
import { pageMetadata } from "../../page-metadata";
import DetailPage from "../../components/DetailPage";

export const metadata: Metadata = pageMetadata(
  "/how-to-use/browser",
  "AIWORK Browser | 브라우저 사용법",
  "독립 브라우저와 프로필을 선택하고 동의한 모델에 질문하는 Mac용 무료판 안내입니다.",
);

export default function Page() {
  return <DetailPage productTopic="browser" active="guide" eyebrow="AIWORK BROWSER" title="브라우저 사용법" description="독립 브라우저와 프로필을 선택하고 동의한 모델에 질문하는 Mac용 무료판 안내입니다.">{null}</DetailPage>;
}
