export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { lumiBloomPages } from "./showcase/copy";

const routes = [
  "",
  "/product",
  "/features",
  "/security",
  "/pricing",
  "/download",
  "/contact",
  "/research",
  "/hashcat",
  ...Object.values(lumiBloomPages),
  "/stitch-the-sea/",
  "/gwimunrok/",
  ...["en", "ja", "zh-Hans", "zh-Hant"].map((lang) => `/gwimunrok/${lang}/`),
  ...["en", "ja", "zh-Hans", "zh-Hant"].map((lang) => `/stitch-the-sea/?lang=${lang}`),
  "/lumi-bloom/ios/",
  "/privacy",
  "/how-to-use",
  "/how-to-use/browser",
  "/how-to-use/getting-started",
  "/how-to-use/documents",
  "/how-to-use/web-research",
  "/how-to-use/daum-email",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: new URL(
      route.endsWith("/") || route.includes("?") ? route : route + "/",
      "https://aiwork.to/",
    ).href,
  }));
}
