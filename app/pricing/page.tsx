import type { Metadata } from "next";
import { pageMetadata } from "../page-metadata";
import PricingPageContent from "../components/PricingPageContent";
export const metadata: Metadata = pageMetadata(
  "/pricing",
  "AIWORK Free · Pro 요금 | 월 USD 18",
  "AIWORK Free와 Pro 비교. Pro 월 USD 18, 6개월 USD 108, 1년 USD 216. Mac용 무료판과 Pro 이용 조건을 안내합니다.",
);
export default function PricingPage() { return <PricingPageContent />; }
