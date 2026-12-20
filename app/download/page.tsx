import type { Metadata } from "next";
import DetailPage from "../components/DetailPage";

const title = "AIWORK Browser Free | Mac용 무료 다운로드";
const description = "Intel과 Apple Silicon을 모두 지원하는 macOS용 AIWORK Browser Free를 설치하세요. 웹 탐색과 선택형 AI 대화를 한 화면에서 사용할 수 있습니다.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/download" },
  openGraph: { title, description, url: "/download", images: ["/images/aiwork-wink-assistant-512.png"] },
  twitter: { card: "summary", title, description },
};

export default function Page() {
  return <DetailPage productTopic="download" active="download" eyebrow="macOS" title={title} description={description}>{null}</DetailPage>;
}
