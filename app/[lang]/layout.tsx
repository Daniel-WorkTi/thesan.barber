import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import { defaultLocale, getContent, hasLocale, htmlLang, locales, ogLocale, site } from "../content";
import "../globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Serifada fina e elegante (itálico de alto contraste), usada nos destaques
const script = Cormorant_Garamond({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
});

// Gera /pt e /en como páginas estáticas
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const { meta } = getContent(locale);
  const ogImage = { url: "/images/hero/shop.webp", width: 3200, height: 1801, alt: meta.ogAlt };

  return {
    metadataBase: new URL(site.url),
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.instagramUrl }],
    category: "Barbershop",
    // canonical + versões em cada idioma (hreflang) + x-default para os outros países
    alternates: {
      canonical: `/${locale}`,
      languages: { pt: "/pt", en: "/en", "x-default": "/en" },
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      siteName: site.name,
      title: meta.title,
      description: meta.description,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [ogImage] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    other: {
      // SEO local (Bing, Apple Maps e outros buscadores ainda leem estas tags)
      "geo.region": "PT-11",
      "geo.placename": "Lisboa",
      "geo.position": `${site.geo.lat};${site.geo.lng}`,
      ICBM: `${site.geo.lat}, ${site.geo.lng}`,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  return (
    <html lang={htmlLang[hasLocale(lang) ? lang : defaultLocale]} className={`${inter.variable} ${script.variable}`}>
      <head>
        {/* General Sans e Satoshi vêm do Fontshare (não estão no Google Fonts) */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600&f[]=satoshi@400,500,700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
