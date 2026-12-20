import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./site-v3.css";
import ThemeBoot from "./theme-boot";
import { SitePreferencesProvider } from "./preferences";
import { SUPPORT_EMAIL } from "./site-config";

const siteUrl = new URL("https://aiwork.to");

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "AIWORK",
  title: "AIWORK Browser | 웹 탐색과 AI 대화를 한 화면에서",
  description:
    "Mac용 AIWORK Browser Free의 웹 탐색, AI 대화, 설치 방법과 이용 조건을 확인하세요.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: "AIWORK",
    title: "AIWORK Browser | 독립 브라우저와 선택형 AI 대화",
    description:
      "Mac용 AIWORK Browser Free의 웹 탐색, AI 대화, 설치 방법과 이용 조건을 확인하세요.",
    images: ["/images/aiwork-b20-512.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIWORK Browser | 웹 탐색과 AI 대화를 한 화면에서",
    description:
      "Mac용 AIWORK Browser Free의 웹 탐색, AI 대화, 설치 방법과 이용 조건을 확인하세요.",
    images: ["/images/aiwork-b20-512.png"],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/aiwork-b20-128.png", shortcut: "/images/aiwork-b20-128.png", apple: "/images/aiwork-b20-192.png",
  },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://aiwork.to/#organization",
    name: "주식회사 씨엔씨코퍼레이션",
    alternateName: "C&C Corporation",
    url: "https://aiwork.to",
    email: SUPPORT_EMAIL,
    logo: "https://aiwork.to/images/aiwork-b20-512.png",
    telephone: "+82-80-664-7077",
    address: {
      "@type": "PostalAddress",
      addressCountry: "KR",
      addressRegion: "경기도",
      addressLocality: "부천시 원미구",
      streetAddress:
        "부천로198번길 36, 춘의테크노파크 102-208",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://aiwork.to/#website",
    url: "https://aiwork.to",
    name: "AIWORK",
    inLanguage: "ko-KR",
    publisher: {
      "@id": "https://aiwork.to/#organization",
    },
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-theme="console" suppressHydrationWarning>
      <head>
        <ThemeBoot />
        <script src="/security-hardening.js" defer />
        <script src="/webmcp.js" defer />
        <script type="application/ld+json">
          {JSON.stringify(structuredData).replace(/</g, "\\u003c")}
        </script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SitePreferencesProvider>
          {children}
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
