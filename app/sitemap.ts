import type { MetadataRoute } from "next";
import { locales, site } from "./content";

// sitemap.xml: as duas versões da página, ligadas entre si por idioma (hreflang)
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}`]));
  return locales.map((l) => ({
    url: `${site.url}/${l}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: l === "pt" ? 1 : 0.9,
    alternates: { languages },
    images: [`${site.url}/images/hero/shop.webp`],
  }));
}
