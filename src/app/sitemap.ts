import type { MetadataRoute } from "next";
import { SITE_ADDRESS } from "@/shared/site/site-address";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_ADDRESS, changeFrequency: "monthly", priority: 1 }];
}
