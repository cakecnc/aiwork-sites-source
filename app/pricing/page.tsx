import type { Metadata } from "next";
import PricingPageContent from "../components/PricingPageContent";
export const metadata: Metadata = {
  title: "AIWORK Free · Pro 요금 | 월 USD 18",
  description: "AIWORK Free와 Pro 비교. Pro 월 USD 18, 6개월 USD 108, 1년 USD 216. Mac용 무료판과 Pro 이용 조건를 안내합니다.",
  alternates: { canonical: "/pricing" },
};
export default function PricingPage() { return <PricingPageContent />; }
