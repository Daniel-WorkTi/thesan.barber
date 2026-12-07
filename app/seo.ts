// Dados estruturados (schema.org / JSON-LD) para o Google entender que o site é de uma barbearia
// local: nome, endereço, mapa, horários, telefone, preços, serviços, redes sociais e o barbeiro.
// Isso alimenta o painel do Google Maps / pesquisa local e assistentes de IA.
import { getContent, htmlLang, site, type Locale } from "./content";

const dayMap = (days: string[]) => days.map((d) => `https://schema.org/${d}`);

export function businessJsonLd(lang: Locale) {
  const { meta, services } = getContent(lang);
  const pageUrl = `${site.url}/${lang}`;

  return {
    "@context": "https://schema.org",
    "@type": ["HairSalon", "LocalBusiness"],
    "@id": `${site.url}/#barbershop`,
    name: site.name,
    alternateName: ["The San Barbearia", "The San Barberstyle", "The SAW Barber"],
    description: meta.description,
    url: pageUrl,
    inLanguage: htmlLang[lang],
    image: [`${site.url}/images/hero/shop.webp`, `${site.url}/images/gallery/skin-fade.webp`],
    logo: `${site.url}/images/brand/logo-black.webp`,
    telephone: site.phone,
    priceRange: site.priceRange,
    currenciesAccepted: "EUR",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressRegion: site.address.area,
      addressCountry: site.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: site.mapsUrl,
    areaServed: ["Lisboa", site.address.area, "Benfica", "Sete Rios", "Laranjeiras"],
    openingHoursSpecification: site.openingHours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: dayMap(h.days),
      opens: h.opens,
      closes: h.closes,
    })),
    sameAs: [site.instagramUrl, site.tiktokUrl, site.mapsUrl],
    potentialAction: {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: site.bookingUrl, actionPlatform: "https://schema.org/DesktopWebPlatform" },
      result: { "@type": "Reservation", name: lang === "pt" ? "Marcação" : "Booking" },
    },
    employee: {
      "@type": "Person",
      name: site.barber,
      jobTitle: lang === "pt" ? "Barbeiro" : "Barber",
      worksFor: { "@id": `${site.url}/#barbershop` },
    },
    knowsLanguage: ["pt", "en"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: lang === "pt" ? "Serviços de barbearia" : "Barbershop services",
      itemListElement: services.items.map((s) => {
        const price = s.price.match(/\d+/)?.[0];
        return {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.description },
          ...(price ? { price, priceCurrency: "EUR" } : {}),
          ...(/grátis|free/i.test(s.price) ? { price: "0", priceCurrency: "EUR" } : {}),
        };
      }),
    },
  };
}

// <script type="application/ld+json"> seguro (escapa "<" como recomenda a doc do Next)
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
