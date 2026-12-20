import type { Metadata } from "next";
import Showcase from "./showcase/Showcase";

const description =
  "AIWORK Browser Free로 웹 탐색과 AI 대화를 한 화면에서. Mac용 무료 다운로드, 설치 방법과 AI 모델 연결 조건을 확인하세요.";
export const metadata: Metadata = {
  title: "AIWORK Browser Free | Mac용 무료 다운로드",
  description,
  openGraph: {
    title: "AIWORK Browser Free",
    description,
    url: "/",
    images: ["/images/product/free-mac-b20.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIWORK Browser Free",
    description,
    images: ["/images/product/free-mac-b20.webp"],
  },
};
export default function Home() {
  return <Showcase />;
}
