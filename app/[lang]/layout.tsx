import type { Metadata } from "next";
import { Archivo, Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import Preloader from "@/components/Preloader";
import { defaultLocale, getContent, hasLocale, htmlLang, locales, ogLocale, site } from "../content";
import "../globals.css";

// General Sans (títulos) e Satoshi (textos), servidas pelo próprio site: sem esperar servidor externo
const display = localFont({
  variable: "--font-general",
  display: "swap",
  src: [
    { path: "../fonts/general-sans-500.woff2", weight: "500" },
    { path: "../fonts/general-sans-600.woff2", weight: "600" },
  ],
});
const body = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "../fonts/satoshi-400.woff2", weight: "400" },
    { path: "../fonts/satoshi-500.woff2", weight: "500" },
    { path: "../fonts/satoshi-700.woff2", weight: "700" },
  ],
});
// Serifada fina e elegante (itálico de alto contraste), usada nos destaques
const script = Cormorant_Garamond({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
});

// Letra larga e bem grossa (estilo "Druk Wide", que é paga): só no texto gigante do topo
const wide = Archivo({
  variable: "--font-wide",
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  display: "swap",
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
    <html lang={htmlLang[hasLocale(lang) ? lang : defaultLocale]} className={`${display.variable} ${body.variable} ${script.variable} ${wide.variable}`}
      suppressHydrationWarning // a classe "intro-seen" é adicionada pelo script abaixo, antes do React
    >
      <body>
        {/* 1) Já viu a abertura nesta sessão (troca de idioma, voltar à página)? Esconde a tela
               de abertura antes da 1ª pintura: os arquivos já estão no cache do navegador. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('tsb-intro'))document.documentElement.classList.add('intro-seen')}catch(e){}",
          }}
        />
        <Preloader label={lang === "en" ? "Loading the site" : "A carregar o site"} />
        {children}
      </body>
    </html>
  );
}
