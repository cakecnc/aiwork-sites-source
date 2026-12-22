export const dynamic = "force-static";
import type { MetadataRoute } from "next";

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
  "/lumi-bloom/",
  "/stitch-the-sea/",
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
      route.endsWith("/") ? route : route + "/",
      "https://aiwork.to/",
    ).href,
  }));
}
