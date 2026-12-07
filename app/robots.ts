import type { MetadataRoute } from "next";
import { site } from "./content";

// robots.txt: libera todo o site para os buscadores e aponta o sitemap
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
