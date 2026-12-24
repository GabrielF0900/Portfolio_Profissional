import type { MetadataRoute } from "next";
import { SITE_ADDRESS } from "@/shared/site/site-address";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_ADDRESS}/sitemap.xml`,
  };
}
