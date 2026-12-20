export const dynamic = "force-static";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/lumi-bloom/admin/", "/lumi-bloom/api/"],
    },
    sitemap: "https://aiwork.to/sitemap.xml",
    host: "https://aiwork.to",
  };
}
