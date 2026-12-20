export const dynamic = "force-static";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AIWORK",
    short_name: "AIWORK",
    description:
      "Mac용 AIWORK Browser Free의 제품 안내 및 다운로드",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f9fc",
    theme_color: "#00694f",
    lang: "ko",
    icons: [
      {
        src: "/images/aiwork-b20-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/aiwork-b20-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
