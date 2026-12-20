import type { Metadata } from "next";

export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const images = ["/images/product/free-mac-b20.webp"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "AIWORK",
      locale: "ko_KR",
      title,
      description,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
