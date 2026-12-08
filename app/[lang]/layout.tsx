import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import Preloader from "@/components/Preloader";
import { defaultLocale, getContent, hasLocale, htmlLang, locales, ogLocale, site } from "../content";
import "../globals.css";

// quadros da animação do topo baixados logo no início (= a parte que a tela de abertura espera)
const HERO_PREFETCH = 48;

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
    <html lang={htmlLang[hasLocale(lang) ? lang : defaultLocale]} className={`${display.variable} ${body.variable} ${script.variable}`}
      suppressHydrationWarning // a classe "intro-seen" é adicionada pelo script abaixo, antes do React
    >
      <body>
        {/* 1) Já viu a abertura nesta sessão (troca de idioma, voltar à página)? Esconde a tela
               de abertura antes da 1ª pintura: os arquivos já estão no cache do navegador.
            2) Começa JÁ a baixar o início da animação do topo (no celular lento o React demora
               segundos a "ligar"; sem isto os quadros só começavam a ser pedidos depois disso).
               Prioridade baixa: não disputa com CSS, JS e fontes. O motor (ScrollVideoHero)
               aproveita estes downloads em vez de pedir de novo. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('tsb-intro'))document.documentElement.classList.add('intro-seen')}catch(e){}" +
              "try{var s=matchMedia('(max-aspect-ratio: 1/1)').matches?'mobile':'desktop',b={};" +
              "for(var i=1;i<" + HERO_PREFETCH + ";i++)b[i]=fetch('/hero-frames/v2/'+s+'/'+String(i+1).padStart(3,'0')+'.webp',{priority:'low'})" +
              ".then(function(r){if(!r.ok)throw 0;return r.blob()});b[0]=null;window.__heroPrefetch={set:s,blobs:b}}catch(e){}",
          }}
        />
        <Preloader label={lang === "en" ? "Loading the site" : "A carregar o site"} />
        {children}
      </body>
    </html>
  );
}
