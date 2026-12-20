import type { Metadata } from "next";
import { pageMetadata } from "../page-metadata";

export const metadata: Metadata = pageMetadata(
  "/hashcat",
  "Hashcat 안전 사용 가이드",
  "본인 소유 또는 승인된 자료를 로컬에서 복구하고 점검하기 위한 Hashcat 초보자 안내입니다.",
);

export default function HashcatLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
