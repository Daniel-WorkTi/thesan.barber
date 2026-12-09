// Todo o conteúdo do site num só lugar, em português (pt) e inglês (en).
// Troque textos, preços, fotos e links aqui. Links e imagens ficam em `site` e valem para os dois idiomas.

export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

// Atributo <html lang> e hreflang de cada idioma.
// "pt" (sem país) vale para Portugal e Brasil: quem pesquisa em português nos dois países cai em /pt.
export const htmlLang: Record<Locale, string> = { pt: "pt", en: "en" };
// Formato do Open Graph (Instagram, WhatsApp, Facebook)
export const ogLocale: Record<Locale, string> = { pt: "pt_PT", en: "en_GB" };

// Mensagem que já vem escrita quando o cliente abre o WhatsApp
const whatsapp = (text: string) => `https://wa.me/351933362928?text=${encodeURIComponent(text)}`;

export const site = {
  // Domínio do site, usado no SEO (canonical, sitemap, robots, Open Graph). Ordem:
  // 1) NEXT_PUBLIC_SITE_URL (seu domínio próprio, ex.: https://thesanbarber.pt);
  // 2) domínio de produção que a Vercel cria sozinha (projeto.vercel.app);
  // 3) localhost, no computador.
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3100")
  ).replace(/\/$/, ""),
  name: "The San Barber",
  brand: "THE SAN",
  logoAlt: "The San Barber — barbearia brasileira em Lisboa",
  barber: "San",
  bookingUrl: "https://buk.pt/the-san-barber",
  // Página de marcação do buk.pt aberta dentro do site (janela sobre a página). O buk.pt não aceita
  // pré-selecionar serviço pelo link, então o cliente escolhe o serviço no 1º passo do calendário.
  bookingEmbedUrl: "https://buk.pt/the-san-barber",
  // Dados reais do Google Maps (The San barber, Lisboa)
  phone: "+351 933 362 928",
  phoneUrl: "tel:+351933362928",
  instagramUrl: "https://www.instagram.com/thesanbarber/",
  tiktokUrl: "https://www.tiktok.com/@thesanbarber",
  mapsUrl: "https://maps.google.com/?cid=2542384317232191355",
  // Abre direto a aba de avaliações no Google Maps (onde fica o botão "Escrever uma crítica")
  reviewsUrl:
    "https://www.google.com/maps/place/The+San+barber/@39.1942816,-9.7519391,9z/data=!4m12!1m2!2m1!1sthe+sam+barber!3m8!1s0xd193350ae112675:0x23485d10ff26177b!8m2!3d38.7541246!4d-9.1781124!9m1!1b1!15sCg50aGUgc2FtIGJhcmJlcloQIg50aGUgc2FtIGJhcmJlcpIBC2JhcmJlcl9zaG9wmgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDI1S01WTkdjRkJTTURGUllrWkNURTVHU210WFJsWkdZVWRLYTA1SFl4QULgAQD6AQQIABAr!16s%2Fg%2F11zfmyz2dz?entry=ttu",
  // Dados do negócio para o Google (dados estruturados / SEO local)
  address: {
    street: "Rua Francisco Baía 14C",
    postalCode: "1500-279",
    city: "Lisboa",
    area: "São Domingos de Benfica",
    country: "PT",
  },
  geo: { lat: 38.7541246, lng: -9.1781124 },
  priceRange: "€3 – €25",
  // Horários no formato do schema.org (iguais aos do rodapé)
  openingHours: [
    { days: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "20:00" },
    { days: ["Sunday"], opens: "10:00", closes: "15:00" },
  ],
  year: 2026,
  // Perfil real do Instagram (dados de dezembro/2026). Fotos baixadas do perfil para /images/instagram.
  instagram: {
    handle: "thesanbarber",
    name: "THE SAN BARBEARIA 💈",
    avatar: "/images/instagram/avatar.webp",
    posts: 77,
    followers: 2245,
    following: 506,
    // Posts escolhidos pelo cliente (recortados em quadrado, 1200×1200)
    feed: [
      { href: "https://www.instagram.com/p/DDk6ltgOZU5/", image: "/images/instagram/feed-1.webp", video: false },
      { href: "https://www.instagram.com/p/DezZ80EjQzI/?img_index=2", image: "/images/instagram/feed-2.webp", video: false },
      { href: "https://www.instagram.com/p/DDiZlhSO6KX/?img_index=2", image: "/images/instagram/feed-3.webp", video: false },
      { href: "https://www.instagram.com/p/DHmQQQLyrQn/", image: "/images/instagram/feed-4.webp", video: false },
      { href: "https://www.instagram.com/p/DdbhEMOtHlH/", image: "/images/instagram/feed-5.webp", video: false },
      { href: "https://www.instagram.com/p/DcgnogcjWY8/", image: "/images/instagram/feed-6.webp", video: false },
    ],
  },
};

const en = {
  meta: {
    title: "The San Barber · Brazilian Barbershop in Lisbon",
    description:
      "Brazilian barbershop in Lisbon, 10 years behind the chair. Sharp fades, hot towel beards and kids' cuts in São Domingos de Benfica. 5.0 on Google.",
    keywords: [
      "barbershop Lisbon",
      "Brazilian barber Lisbon",
      "barber near me Lisbon",
      "fade haircut Lisbon",
      "skin fade Lisbon",
      "beard trim Lisbon",
      "hot towel shave Lisbon",
      "kids haircut Lisbon",
      "hair system Lisbon",
      "barber Benfica Lisbon",
      "The San Barber",
    ],
    ogAlt: "Inside The San Barber, a Brazilian barbershop in Lisbon",
  },

  // Textos de botões, rótulos e acessibilidade usados em várias partes do site
  ui: {
    mainNav: "Main",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
    bookNow: "Book now",
    booking: {
      title: "Book online",
      hint: "Pick “{service}” in the list to see the available times.",
      newTab: "Open in a new tab",
      close: "Close",
      loading: "Loading the calendar…",
    },
    bookChair: "Book your chair",
    seeServices: "See prices",
    allServices: "Book your time",
    viewGallery: "See the cuts",
    moreOnInstagram: "More on Instagram",
    whatsapp: "Message us on WhatsApp",
    whatsappUrl: whatsapp("Hi San! I'd like to book a haircut at The San Barber."),
    fiveStars: "5 stars",
    visit: "Visit",
    hours: "Hours",
    explore: "Explore",
    directions: "Get directions",
    rights: "All rights reserved.",
  },

  // Mesma ordem das seções na página
  nav: [
    { label: "Our story", href: "#about" },
    { label: "Prices", href: "#services" },
    { label: "Cuts", href: "#gallery" },
    { label: "Reviews", href: "#reviews" },
  ],

  hero: {
    eyebrow: "Brazilian barbershop · Lisbon",
    title: "Your style. Your identity.",
    titleItalic: "Feel at home.",
    intro:
      "More than a barbershop: a place where style, personality and experience meet. Precise cuts, attention to detail, good music and a space designed for everyone. Your next cut starts here.",
    image: "/images/hero/shop.webp",
    imageMobile: "/images/hero/shop-mobile.webp",
    imageAlt: "Inside The San Barber, a Brazilian barbershop in Lisbon: black barber chairs, round mirrors and green walls",
    meta: ["5.0 on Google · 83 reviews", "R. Francisco Baía 14C · Lisbon", "Tue–Sat 09:00–20:00 · Sun 10:00–15:00"],
  },


  // Boas-vindas grandes no topo (letras entram uma a uma, com cristais subindo)
  welcome: { kicker: "Welcome to", lines: ["The San", "Barber"] },

  // Secção "FADE." (avatar com o cristal, entre a galeria e o Instagram)
  fade: {
    kicker: "The art of barbering — 01",
    brand: "The San",
    title: "Fade",
    tagline: "Precision is everything.",
    points: ["Natural\ntexture", "Precise\nfade", "Sharp\nline-up"],
    imageAlt: "Young man in profile with a short textured cut and a skin fade on the sides",
    image: "/images/fade/avatar.webp",
    imageMobile: "/images/fade/avatar-mobile.webp",
  },

  // Secção "PRÓTESE." (mesmo cartão da FADE, logo depois dela)
  hair: {
    kicker: "The art of barbering — 02",
    brand: "The San",
    title: "Hair",
    tagline: "Hair systems that look natural.",
    copy: "Receding hairline, thinning crown, a cap that never comes off. We know how much hair loss gets to you — in photos, at work, in the mirror every morning. At The San, your hair system is matched to your face, cut and blended into your own hair so no one can tell. No surgery, no waiting: you leave the chair with your hair back and your head held high.",
    cta: "Book a free consultation",
    points: ["Natural\nlook", "Truly\nundetectable", "Made\nfor you"],
    imageAlt: "Man with a natural-looking hair system brushing his hair",
    image: "/images/protese/escova.webp",
    imageMobile: "/images/protese/escova.webp",
  },

  ticker: ["Fades", "Haircuts", "Beard therapy", "Kids' cuts", "Eyebrows", "Highlights & platinum", "Hair systems", "Brazilian vibe"],

  intro: {
    eyebrow: "Our story",
    titleStart: "More than a haircut.",
    titleItalic: "An experience",
    titleEnd: "with identity.",
    copy: [
      "The San Barber was born in 2020 from a passion for barbering, with the purpose of offering much more than a service: an experience of care, identity and self-esteem.",
      "We are a space for men and boys, 100% inclusive, where every appointment is thought through individually, respecting each client’s style, personality and needs.",
      "Our work goes beyond traditional cuts. We also work with hair systems, offering personalised solutions for anyone looking to regain confidence, value their image and feel good about themselves.",
      "We believe every person has their own identity, and that taking care of your appearance is also a form of expression.",
      "We bring together technique, creativity, professionalism and warmth in a space ready to welcome everyone with attention and excellence.",
    ],
    signature: "The San Barber. Your style, your identity, our essence.",
    stats: [
      { value: "10", label: "Years behind the chair" },
      { value: "5.0", label: "Google rating" },
      { value: "83", label: "Google reviews" },
    ],
  },

  // Serviços e preços reais (página de marcações da barbearia).
  // tag: selo opcional na foto ("" = sem selo).
  services: {
    eyebrow: "Services & prices",
    title: "You know the price before you sit down.",
    photosLabel: "Cuts at The San Barber",
    photos: [
      { image: "/images/servicos/01.webp", alt: "Young man with a textured fringe cut at The San Barber, Lisbon" },
      { image: "/images/servicos/02.webp", alt: "Afro fade on a young client at The San Barber, Lisbon" },
      { image: "/images/servicos/03.webp", alt: "Smiling kid with a curly fade at The San Barber, Lisbon" },
      { image: "/images/servicos/04.webp", alt: "Therapeutic beard with a hot towel at The San Barber, Lisbon" },
      { image: "/images/servicos/05.webp", alt: "Platinum curls with a fade at The San Barber, Lisbon" },
      { image: "/images/servicos/06.webp", alt: "Kid with the barber after the cut at The San Barber, Lisbon" },
      { image: "/images/servicos/07.webp", alt: "Curly top with a trimmed beard at The San Barber, Lisbon" },
      { image: "/images/servicos/08.webp", alt: "Kid with a fade in the car-shaped chair at The San Barber, Lisbon" },
      { image: "/images/servicos/09.webp", alt: "Teen with a curly cut at The San Barber, Lisbon" },
      { image: "/images/servicos/10.webp", alt: "Happy kid giving a thumbs up at The San Barber, Lisbon" },
      { image: "/images/servicos/11.webp", alt: "Low fade with a sharp line-up at The San Barber, Lisbon" },
      { image: "/images/servicos/12.webp", alt: "Kid holding his first-cut certificate at The San Barber, Lisbon" },
      { image: "/images/servicos/13.webp", alt: "Teen with a swept-back cut at The San Barber, Lisbon" },
      { image: "/images/servicos/14.webp", alt: "Kid with popcorn after the cut at The San Barber, Lisbon" },
      { image: "/images/servicos/15.webp", alt: "Kid with a long, layered cut at The San Barber, Lisbon" },
      { image: "/images/servicos/16.webp", alt: "Smiling kid after his cut at The San Barber, Lisbon" },
      { image: "/images/servicos/17.webp", alt: "Barber and kid giving thumbs up at The San Barber, Lisbon" },
      { image: "/images/servicos/18.webp", alt: "Kid with a classic short cut at The San Barber, Lisbon" },
    ],
    items: [
      {
        name: "Cut + Therapeutic Beard",
        bookingId: "322571", // serviço no buk.pt
        description: "The full combo: a cut in your style and a beard lined up with a hot towel. Walk out ready for anything.",
        price: "€25",
        tag: "",
      },
      {
        name: "Haircut",
        bookingId: "322572", // serviço no buk.pt
        description: "Clipper fade or scissor cut, shaped around your face and the way you wear your hair.",
        price: "€15",
        tag: "",
      },
      {
        name: "Therapeutic Beard",
        bookingId: "322570", // serviço no buk.pt
        description: "Hot towel, a relaxing massage and a razor-sharp line. A proper break in the middle of your week.",
        price: "€12",
        tag: "",
      },
      {
        name: "Eyebrows",
        bookingId: "324888", // serviço no buk.pt
        description: "Tidied with scissors and blade for a cleaner look that still feels natural.",
        price: "€3",
        tag: "",
      },
      {
        name: "Kids' Cut",
        bookingId: "322573", // serviço no buk.pt
        description: "Patience, a car-shaped chair and cartoons on the TV. Scissors or clippers, with a light finish for little ones.",
        price: "€15",
        tag: "Kids",
      },
      {
        name: "Simple Cut",
        bookingId: "324895", // serviço no buk.pt
        description: "All clipper, one guard. Quick, clean and easy for everyday life.",
        price: "€12",
        tag: "",
      },
      {
        name: "Hair System Consultation",
        bookingId: "323492", // serviço no buk.pt
        description: "A free, no-strings chat to see whether a hair system is right for you.",
        price: "Free",
        tag: "Free",
      },
      {
        name: "Highlights or Platinum",
        bookingId: "331090", // serviço no buk.pt
        description: "Priced after an assessment: every head of hair needs its own technique, time and products.",
        price: "On assessment",
        tag: "",
      },
    ],
  },

  gallery: {
    eyebrow: "The work",
    title: "Every cut leaves with our signature.",
    items: [
      { tag: "Fade", name: "Skin Fade", alt: "Skin fade with a textured top at The San Barber, Lisbon", image: "/images/gallery/skin-fade.webp" },
      { tag: "Texture", name: "Curls & Beard", alt: "Curly textured haircut with beard at The San Barber, Lisbon", image: "/images/gallery/cacheado-barba.webp" },
      { tag: "Kids", name: "Curly Fade", alt: "Kid with a curly fade at The San Barber, Lisbon", image: "/images/gallery/infantil-cacheado.webp" },
      { tag: "Kids", name: "Kids' Cut", alt: "Kid getting a haircut in the car-shaped chair at The San Barber, Lisbon", image: "/images/gallery/infantil-cadeira-carro.webp" },
    ],
  },

  reviews: {
    eyebrow: "What people say on Google",
    title: "In the words of those",
    titleItalic: "who feel at home here.",
    score: "5.0",
    countLabel: "83 reviews on Google",
    rateCta: "Review us on Google",
    allCta: "See all reviews",
    // Trechos em destaque do resumo de críticas do Google
    highlights: [
      "An incredible experience. I’ll definitely be back!",
      "Great experience, flawless service, nice vibe and good music. Top!",
      "Excellent professional, pleasant place. Everything a 10.",
    ],
    items: [
      {
        author: "Angello Tavares",
        meta: "Local Guide · 52 reviews",
        date: "July 2026",
        quote:
          "I recently had my hair cut at The San Barber and left extremely happy with the whole experience. From the moment I walked in I was warmly welcomed by the team, who were friendly, polite and very professional.",
        note: "Translated from Portuguese",
      },
      {
        author: "Duarte Cruz",
        meta: "2 reviews",
        date: "November 2026",
        quote: "Very good service, great atmosphere and excellent value for money. Highly recommended.",
        note: "Translated from Portuguese",
      },
      {
        author: "J.",
        meta: "4 reviews",
        date: "December 2026",
        quote: "If I lived in Lisbon, this would be my favourite barbershop!!! San did a great job and left me with a flawless cut. 100% recommend!",
        note: "",
      },
    ],
  },

  instagram: {
    eyebrow: "Instagram",
    title: "Fresh cuts, backstage",
    titleItalic: "and good vibes.",
    copy: "Follow @thesanbarber for this week’s before and afters, kids’ days and everyday life at the shop.",
    postsLabel: "posts",
    followersLabel: "followers",
    followingLabel: "following",
    bio: ["Your style starts here.", "Cuts · Beard · Kids · Hair prosthesis", "📍 Rua Francisco Baía 14C, Lisbon"],
    follow: "Follow",
    viewProfile: "View profile",
    postAlt: "Haircut posted on Instagram by The San Barber, Lisbon",
    openPost: "Open on Instagram",
  },

  cta: {
    eyebrow: "The SAN signature",
    title: "Your cut",
    titleAccent: "speaks for you.",
    tagline: "Precision in every detail.",
    copy: "Your next cut is one click away. Pick a time, take a seat and leave the rest to San — from the fade to the final finish, made for your face, your style and your presence.",
    features: ["Precise fade", "Premium finish", "Style made for you"],
    sign: "Clean look. Strong impact.",
    image: "/images/cta/fade.webp",
    imageAlt: "Client with a short blond fade done at The San Barber, Lisbon",
  },

  footer: {
    blurb: "Brazilian barbershop in Lisbon. Sharp cuts, hot towel beards and an hour that’s truly yours.",
    address: ["R. Francisco Baía 14, Loja C", "1500-279 Lisboa, Portugal"],
    hours: [
      { day: "Monday", time: "Closed" },
      { day: "Tue – Sat", time: "09:00 — 20:00" },
      { day: "Sunday", time: "10:00 — 15:00" },
    ],
    home: "Home",
  },
};

export type Content = typeof en;

const pt: Content = {
  meta: {
    title: "The San Barber · Barbearia Brasileira em Lisboa",
    description:
      "Barbearia brasileira em Lisboa, 10 anos de experiência. Degradê na régua, barba com toalha quente e corte infantil em São Domingos de Benfica. Nota 5,0.",
    keywords: [
      "barbearia em Lisboa",
      "barbearia brasileira Lisboa",
      "barbeiro brasileiro Lisboa",
      "barbearia perto de mim",
      "degradê Lisboa",
      "degradé Lisboa",
      "corte masculino Lisboa",
      "barba toalha quente Lisboa",
      "corte infantil Lisboa",
      "prótese capilar Lisboa",
      "barbearia São Domingos de Benfica",
      "barbearia Benfica",
      "The San Barber",
    ],
    ogAlt: "Interior da The San Barber, barbearia brasileira em Lisboa",
  },

  ui: {
    mainNav: "Principal",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    language: "Idioma",
    bookNow: "Agendar",
    booking: {
      title: "Marcação online",
      hint: "Escolha “{service}” na lista para ver os horários disponíveis.",
      newTab: "Abrir numa nova aba",
      close: "Fechar",
      loading: "A carregar o calendário…",
    },
    bookChair: "Agendar horário",
    seeServices: "Ver preços",
    allServices: "Garantir meu horário",
    viewGallery: "Ver os cortes",
    moreOnInstagram: "Mais no Instagram",
    whatsapp: "Falar no WhatsApp",
    whatsappUrl: whatsapp("Olá, San! Quero agendar um horário na The San Barber."),
    fiveStars: "5 estrelas",
    visit: "Visite",
    hours: "Horários",
    explore: "Navegue",
    directions: "Como chegar",
    rights: "Todos os direitos reservados.",
  },

  nav: [
    { label: "Nossa história", href: "#about" },
    { label: "Preços", href: "#services" },
    { label: "Cortes", href: "#gallery" },
    { label: "Avaliações", href: "#reviews" },
  ],

  hero: {
    eyebrow: "Barbearia brasileira · Lisboa",
    title: "O teu estilo. A tua identidade.",
    titleItalic: "Sente-se em casa.",
    intro:
      "Mais do que uma barbearia, um espaço onde estilo, personalidade e experiência se encontram. Cortes precisos, atenção ao detalhe, boa música e um ambiente pensado para todos. O teu próximo corte começa aqui.",
    image: "/images/hero/shop.webp",
    imageMobile: "/images/hero/shop-mobile.webp",
    imageAlt: "Interior da The San Barber, barbearia brasileira em Lisboa: cadeiras pretas, espelhos redondos e paredes verdes",
    meta: ["Nota 5,0 no Google · 83 avaliações", "R. Francisco Baía 14C · Lisboa", "Ter–Sáb 09:00–20:00 · Dom 10:00–15:00"],
  },


  welcome: { kicker: "Bem-vindo à", lines: ["The San", "Barber"] },

  fade: {
    kicker: "The art of barbering — 01",
    brand: "The San",
    title: "Fade",
    tagline: "Precision is everything.",
    points: ["Textura\nnatural", "Degradê\npreciso", "Contorno\ndefinido"],
    imageAlt: "Jovem de perfil com corte curto texturizado e degradê rente nas laterais",
    image: "/images/fade/avatar.webp",
    imageMobile: "/images/fade/avatar-mobile.webp",
  },

  hair: {
    kicker: "The art of barbering — 02",
    brand: "The San",
    title: "Prótese",
    tagline: "Prótese capilar com aspecto natural.",
    copy: "Entradas a aparecer, a coroa cada vez mais rala, aquele boné que já não sai da cabeça. Sabemos o quanto a queda de cabelo mexe com a confiança — nas fotos, no trabalho, no espelho de todas as manhãs. Na The San, a prótese capilar é escolhida para o seu rosto, cortada e integrada ao seu cabelo para que ninguém perceba. Sem cirurgia e sem espera: você sai da cadeira com o cabelo de volta e a cabeça erguida.",
    cta: "Agendar avaliação gratuita",
    points: ["Aspecto\nnatural", "Totalmente\nindetectável", "Feita\npara você"],
    imageAlt: "Homem com prótese capilar de aspecto natural penteando o cabelo",
    image: "/images/protese/escova.webp",
    imageMobile: "/images/protese/escova.webp",
  },

  ticker: ["Degradê", "Cortes", "Barba terapêutica", "Corte infantil", "Sobrancelha", "Luzes e platinado", "Prótese capilar", "Vibe brasileira"],

  intro: {
    eyebrow: "Nossa história",
    titleStart: "Mais que um corte.",
    titleItalic: "Uma experiência",
    titleEnd: "com identidade.",
    copy: [
      "A The San Barber nasceu da paixão pela barbearia em 2020 e junto com o propósito de oferecer muito mais do que um serviço: uma experiência de cuidado, identidade e autoestima.",
      "Somos um espaço dedicado ao público masculino adulto e infantil, 100% inclusivo, onde cada atendimento é pensado de forma individual, respeitando o estilo, a personalidade e as necessidades de cada cliente.",
      "Nossa atuação vai além dos cortes tradicionais. Trabalhamos também com prótese capilar, oferecendo soluções personalizadas para quem busca recuperar a confiança, valorizar sua imagem e se sentir bem consigo mesmo.",
      "Acreditamos que cada pessoa tem sua própria identidade e que cuidar da aparência é também uma forma de expressão.",
      "Unimos técnica, criatividade, profissionalismo e acolhimento em um ambiente preparado para receber todos com atenção e excelência.",
    ],
    signature: "The San Barber. Seu estilo, sua identidade, nossa essência.",
    stats: [
      { value: "10", label: "Anos de experiência" },
      { value: "5,0", label: "Nota no Google" },
      { value: "83", label: "Avaliações no Google" },
    ],
  },

  services: {
    eyebrow: "Serviços e preços",
    title: "Você sabe o preço antes de sentar.",
    photosLabel: "Cortes na The San Barber",
    photos: [
      { image: "/images/servicos/01.webp", alt: "Jovem com corte de franja texturizada na The San Barber, Lisboa" },
      { image: "/images/servicos/02.webp", alt: "Degradê com cabelo afro na The San Barber, Lisboa" },
      { image: "/images/servicos/03.webp", alt: "Criança sorridente com degradê cacheado na The San Barber, Lisboa" },
      { image: "/images/servicos/04.webp", alt: "Barba terapêutica com toalha quente na The San Barber, Lisboa" },
      { image: "/images/servicos/05.webp", alt: "Cachos platinados com degradê na The San Barber, Lisboa" },
      { image: "/images/servicos/06.webp", alt: "Criança com o barbeiro depois do corte na The San Barber, Lisboa" },
      { image: "/images/servicos/07.webp", alt: "Cachos no topo com barba alinhada na The San Barber, Lisboa" },
      { image: "/images/servicos/08.webp", alt: "Criança com degradê na cadeira-carro na The San Barber, Lisboa" },
      { image: "/images/servicos/09.webp", alt: "Adolescente com corte cacheado na The San Barber, Lisboa" },
      { image: "/images/servicos/10.webp", alt: "Criança feliz fazendo sinal de positivo na The San Barber, Lisboa" },
      { image: "/images/servicos/11.webp", alt: "Degradê baixo com contorno na régua na The San Barber, Lisboa" },
      { image: "/images/servicos/12.webp", alt: "Criança com o certificado do primeiro corte na The San Barber, Lisboa" },
      { image: "/images/servicos/13.webp", alt: "Adolescente com corte penteado para o lado na The San Barber, Lisboa" },
      { image: "/images/servicos/14.webp", alt: "Criança com pipoca depois do corte na The San Barber, Lisboa" },
      { image: "/images/servicos/15.webp", alt: "Criança com corte comprido em camadas na The San Barber, Lisboa" },
      { image: "/images/servicos/16.webp", alt: "Criança sorridente depois do corte na The San Barber, Lisboa" },
      { image: "/images/servicos/17.webp", alt: "Barbeiro e criança fazendo sinal de positivo na The San Barber, Lisboa" },
      { image: "/images/servicos/18.webp", alt: "Criança com corte curto clássico na The San Barber, Lisboa" },
    ],
    items: [
      {
        name: "Corte + Barba Terapêutica",
        bookingId: "322571", // serviço no buk.pt
        description: "O combo completo: corte no seu estilo e barba alinhada com toalha quente. Você sai pronto para tudo.",
        price: "25 €",
        tag: "",
      },
      {
        name: "Corte",
        bookingId: "322572", // serviço no buk.pt
        description: "Degradê na máquina ou corte na tesoura, desenhado para o formato do seu rosto e o seu jeito.",
        price: "15 €",
        tag: "",
      },
      {
        name: "Barba Terapêutica",
        bookingId: "322570", // serviço no buk.pt
        description: "Toalha quente, massagem relaxante e contorno na navalha. Um respiro no meio da semana.",
        price: "12 €",
        tag: "",
      },
      {
        name: "Sobrancelha",
        bookingId: "324888", // serviço no buk.pt
        description: "Limpeza com tesoura e lâmina para um olhar mais definido, sem perder a naturalidade.",
        price: "3 €",
        tag: "",
      },
      {
        name: "Corte Infantil",
        bookingId: "322573", // serviço no buk.pt
        description: "Paciência, cadeira-carro e desenho na TV. Tesoura ou máquina, com acabamento leve para os pequenos.",
        price: "15 €",
        tag: "Crianças",
      },
      {
        name: "Corte Simples",
        bookingId: "324895", // serviço no buk.pt
        description: "Tudo à máquina, com um só pente. Rápido, limpo e prático para o dia a dia.",
        price: "12 €",
        tag: "",
      },
      {
        name: "Avaliação Prótese Capilar",
        bookingId: "323492", // serviço no buk.pt
        description: "Uma conversa 100% gratuita e sem compromisso para ver se a prótese capilar é para você.",
        price: "Grátis",
        tag: "Grátis",
      },
      {
        name: "Luzes ou Platinado",
        bookingId: "331090", // serviço no buk.pt
        description: "Valor definido após avaliação: cada cabelo pede uma técnica, um tempo e produtos diferentes.",
        price: "Sob avaliação",
        tag: "",
      },
    ],
  },

  gallery: {
    eyebrow: "Nosso trabalho",
    title: "Cada corte sai com a nossa assinatura.",
    items: [
      { tag: "Degradê", name: "Skin Fade", alt: "Degradê navalhado com topo texturizado na The San Barber, Lisboa", image: "/images/gallery/skin-fade.webp" },
      { tag: "Textura", name: "Cacheado & Barba", alt: "Corte cacheado texturizado com barba na The San Barber, Lisboa", image: "/images/gallery/cacheado-barba.webp" },
      { tag: "Infantil", name: "Degradê Cacheado", alt: "Criança com degradê cacheado na The San Barber, Lisboa", image: "/images/gallery/infantil-cacheado.webp" },
      { tag: "Infantil", name: "Corte Infantil", alt: "Criança cortando o cabelo na cadeira-carro da The San Barber, Lisboa", image: "/images/gallery/infantil-cadeira-carro.webp" },
    ],
  },

  reviews: {
    eyebrow: "O que dizem no Google",
    title: "A palavra de quem",
    titleItalic: "já é da casa.",
    score: "5,0",
    countLabel: "83 avaliações no Google",
    rateCta: "Avaliar no Google",
    allCta: "Ver todas as avaliações",
    highlights: [
      "No fundo foi uma experiência incrível e de certeza que volto lá outra vez!",
      "Experiência ótima, atendimento impecável, ambiente agradável, música boa. Top!!!",
      "Excelente profissional, ambiente agradável, tudo nota 10.",
    ],
    items: [
      {
        author: "Angello Tavares",
        meta: "Guia local · 52 avaliações",
        date: "julho de 2026",
        quote:
          "Recentemente fui cortar o cabelo na The San Barber e saí extremamente satisfeito com toda a experiência. Desde o momento em que entrei, fui muito bem recebido pela equipe, que foi simpática, educada e bastante profissional.",
        note: "",
      },
      {
        author: "Duarte Cruz",
        meta: "2 avaliações",
        date: "novembro de 2026",
        quote: "Atendimento muito bom, ambiente e uma grande relação qualidade/preço. Recomendo bastante.",
        note: "",
      },
      {
        author: "J.",
        meta: "4 avaliações",
        date: "dezembro de 2026",
        quote: "Se eu morasse em Lisboa, esta seria a minha barbearia preferida!!! O San fez um ótimo trabalho e me deixou com um corte impecável! Recomendo 100%!",
        note: "Traduzido do inglês pelo Google",
      },
    ],
  },

  instagram: {
    eyebrow: "Instagram",
    title: "Cortes novos, bastidores",
    titleItalic: "e muita vibe.",
    copy: "Siga @thesanbarber e acompanhe os antes e depois da semana, o dia dos pequenos e o dia a dia da barbearia.",
    postsLabel: "publicações",
    followersLabel: "seguidores",
    followingLabel: "a seguir",
    bio: ["O teu estilo começa aqui.", "Cortes · Barba · Kids · Prótese capilar", "📍 Rua Francisco Baía 14C, Lisboa"],
    follow: "Seguir",
    viewProfile: "Ver perfil",
    postAlt: "Corte publicado no Instagram da The San Barber, Lisboa",
    openPost: "Abrir no Instagram",
  },

  cta: {
    eyebrow: "Assinatura The SAN",
    title: "O corte",
    titleAccent: "fala por você.",
    tagline: "Precisão no detalhe.",
    copy: "O seu próximo corte está a um clique. Escolha o horário, sente na cadeira e deixe o resto com o San — do degradê ao acabamento final, pensado para o seu rosto, o seu estilo e a sua presença.",
    features: ["Degradê preciso", "Acabamento premium", "Estilo à sua medida"],
    sign: "Visual limpo. Impacto forte.",
    image: "/images/cta/fade.webp",
    imageAlt: "Cliente com degradê curto loiro feito na The San Barber, Lisboa",
  },

  footer: {
    blurb: "Barbearia brasileira em Lisboa. Corte na régua, barba com toalha quente e uma hora que é realmente sua.",
    address: ["R. Francisco Baía 14, Loja C", "1500-279 Lisboa, Portugal"],
    hours: [
      { day: "Segunda", time: "Fechado" },
      { day: "Ter – Sáb", time: "09:00 — 20:00" },
      { day: "Domingo", time: "10:00 — 15:00" },
    ],
    home: "Início",
  },
};

const content: Record<Locale, Content> = { en, pt };

export const getContent = (locale: Locale): Content => content[locale];
