import { SUPPORT_EMAIL } from "./site-config";

const publisher = { "@id": "https://aiwork.to/#organization" };
const software = {
  "@type": "SoftwareApplication",
  "@id": "https://aiwork.to/#browser-free",
  name: "AIWORK Browser Free",
  applicationCategory: "BrowserApplication",
  operatingSystem: "macOS 12+",
  softwareVersion: "0.4.4",
  publisher,
  url: "https://aiwork.to/",
  downloadUrl:
    "https://aiwork.to/download/AIWORK-Browser-Free-0.4.4-b20-macOS-universal.dmg",
  screenshot: "https://aiwork.to/images/product/free-mac-b20.webp",
  image: "https://aiwork.to/images/aiwork-b20-512.png",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    url: "https://aiwork.to/download",
  },
};
const services = {
  "@type": "Service",
  "@id": "https://aiwork.to/contact/#development",
  url: "https://aiwork.to/contact/#development",
  name: "맞춤 개발 의뢰 및 AI 코드 수정·완성",
  serviceType: [
    "업무 프로그램 개발",
    "모바일 앱 개발",
    "웹페이지 제작",
    "AI 코드 수정·완성",
    "기능 개선·유지보수",
    "출시·배포 지원",
  ],
  provider: publisher,
  availableChannel: {
    "@type": "ServiceChannel",
    serviceUrl: "https://aiwork.to/contact/#development",
    servicePhone: {
      "@type": "ContactPoint",
      telephone: "+82-80-664-7077",
      email: SUPPORT_EMAIL,
    },
  },
};

export default function SearchInfo({
  kind,
}: {
  kind: "application" | "development";
}) {
  const data = {
    "@context": "https://schema.org",
    ...(kind === "application" ? software : services),
  };
  return (
    <script type="application/ld+json">
      {JSON.stringify(data).replace(/</g, "\\u003c")}
    </script>
  );
}
