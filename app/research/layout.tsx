import type { Metadata } from "next";
import { pageMetadata } from "../page-metadata";

export const metadata: Metadata = pageMetadata(
  "/research",
  "AIWORK Research | 국내 시장과 검색 트렌드 조사",
  "제품 설명을 바탕으로 네이버 웹, 블로그, 이미지, 검색어 트렌드와 쇼핑 인사이트 근거를 확인합니다.",
);

export default function ResearchLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
