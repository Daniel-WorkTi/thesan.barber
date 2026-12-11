import Image, { getImageProps } from "next/image";
import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import Logo from "@/components/Logo";
import CrystalDivider from "@/components/CrystalDivider";
import Crystal3D from "@/components/Crystal3D";
import CtaSign from "@/components/CtaSign";
import WelcomeHero from "@/components/WelcomeHero";
import PauseOffscreen from "@/components/PauseOffscreen";
import ServicesList from "@/components/ServicesList";
import Carousel from "@/components/Carousel";
import { Arrow, Clipper, Crown, Diamond, GoogleG, ImageIcon, Instagram, ReelIcon, Star, Tiktok, Whatsapp } from "@/components/Icons";
import { notFound } from "next/navigation";
import { getContent, hasLocale, site } from "../content";
import { businessJsonLd, jsonLdHtml } from "../seo";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

function Stars({ label, google = false }: { label: string; google?: boolean }) {
  return (
    <span className={google ? "stars stars--google" : "stars"} aria-label={label}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={11} />
      ))}
    </span>
  );
}

// No celular a foto cobre a altura da tela; a largura renderizada fica ~1,5× a da tela
const HERO_MOBILE_SIZES = "150vw";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { ui, nav, hero, welcome, protese, ticker, intro, services, gallery, reviews, instagram, cta, footer } = getContent(lang);
  const ig = site.instagram;

  // Foto do hero com versões diferentes (art direction): no celular, um recorte vertical
  // do lado direito (balcão com o logo) em alta resolução; no desktop, a foto inteira em 2x.
  // lazy: não é essencial na abertura (só aparece depois da animação do topo); o navegador
  // começa a baixar quando a pessoa se aproxima, bem antes de a seção chegar.
  const {
    props: { srcSet: heroMobile },
  } = getImageProps({ src: hero.imageMobile, alt: "", width: 1440, height: 2258, sizes: HERO_MOBILE_SIZES, quality: 85 });
  // o alt vem logo depois do spread, no <img> (o de getImageProps é ignorado)
  const { props: heroImg } = getImageProps({ src: hero.image, alt: "", width: 3200, height: 1801, sizes: "100vw", quality: 85, loading: "lazy" });
  // 2245 → "2.245" (pt) / "2,245" (en)
  const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "pt" ? "." : ",");

  return (
    <>
      {/* SEO local: dados da barbearia para o Google (endereço, horários, preços, redes) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(businessJsonLd(lang)) }} />
      <Nav lang={lang} nav={nav} ui={ui} />
      <PauseOffscreen />
      <main id="top">
        {/* ABERTURA: "Bem-vindo à The San Barber" com cristais subindo */}
        <WelcomeHero welcome={welcome} />

        {/* HERO (texto, logo depois do vídeo) */}
        <section className="hero">
          <picture>
            <source media="(max-width: 809px)" srcSet={heroMobile} sizes={HERO_MOBILE_SIZES} />
            <img {...heroImg} alt={hero.imageAlt} className="hero__image" />
          </picture>
          <div className="hero__shade" />
          <div className="hero__content">
            {/* Gancho para a prótese capilar: um único cartão discreto que leva à secção */}
            <Reveal className="hero__promo-wrap">
              <a href="#protese" className="hero__promo">
                <span className="hero__promo-pics" aria-hidden>
                  {hero.promo.pics.map((src) => (
                    <Image key={src} src={src} alt="" width={44} height={44} sizes="44px" />
                  ))}
                </span>
                <span className="hero__promo-text">
                  <span className="hero__promo-label">{hero.promo.label}</span>
                  <strong>{hero.promo.title}</strong>
                  <span className="hero__promo-cta">{hero.promo.cta}</span>
                </span>
                <span className="hero__promo-arrow" aria-hidden>
                  <Arrow />
                </span>
              </a>
            </Reveal>
            <Reveal>
              <Eyebrow>{hero.eyebrow}</Eyebrow>
            </Reveal>
            <Reveal as="h1" delay={80} className="display">
              {/* cada frase começa numa linha nova (não fica "A" sozinho no fim da linha) */}
              {hero.title.split(/(?<=\.)\s+/).map((t) => (
                <span key={t}>
                  {t}
                  <br />
                </span>
              ))}
              <em>{hero.titleItalic}</em>
            </Reveal>
            <div className="hero__row">
              <Reveal as="p" delay={160} className="hero__intro">
                {hero.intro}
              </Reveal>
              <Reveal delay={220} className="btn-row hero__btns">
                <a href={site.bookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
                  {ui.bookChair} <Arrow />
                </a>
                <a href="#services" className="btn btn--secondary">
                  {ui.seeServices} <Arrow />
                </a>
              </Reveal>
            </div>
            <Reveal delay={280} className="hero__meta">
              <span>
                <Star size={11} /> {hero.meta[0]}
              </span>
              <span>{hero.meta[1]}</span>
              <span>{hero.meta[2]}</span>
            </Reveal>
          </div>
        </section>

        {/* TICKER */}
        <div className="ticker" aria-hidden>
          <div className="ticker__track">
            {[0, 1].map((k) => (
              <div className="ticker__group" key={k}>
                {ticker.map((t) => (
                  <span key={t}>
                    {t}
                    <Image src="/images/brand/crystal.webp" alt="" width={11} height={21} className="ticker__mark" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* INTRO */}
        <section className="section" id="about">
          {/* PC: título e o fim do texto à esquerda; começo do texto e números à direita.
              Celular: tudo numa coluna, na ordem de leitura. */}
          <div className="container split story">
            <Reveal className="story__head">
              <Eyebrow>{intro.eyebrow}</Eyebrow>
              <h2 className="heading">
                {intro.titleStart} <em>{intro.titleItalic}</em> {intro.titleEnd}
              </h2>
            </Reveal>
            <Reveal delay={120} className="story__a">
              {intro.copy.slice(0, 2).map((t) => (
                <p key={t} className="copy">
                  {t}
                </p>
              ))}
            </Reveal>
            <Reveal delay={180} className="story__b">
              {intro.copy.slice(2).map((t) => (
                <p key={t} className="copy">
                  {t}
                </p>
              ))}
              <p className="copy copy--signature">{intro.signature}</p>
            </Reveal>
            <Reveal delay={240} className="story__stats">
              <div className="stats">
                {intro.stats.map((s) => (
                  <div key={s.label}>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <CrystalDivider />

        {/* SERVICES */}
        <section className="section section--alt" id="services">
          <div className="container">
            <Reveal className="section__header">
              <div>
                <Eyebrow>{services.eyebrow}</Eyebrow>
                <h2 className="heading heading--narrow">{services.title}</h2>
              </div>
              <a href={site.bookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
                {ui.allServices} <Arrow />
              </a>
            </Reveal>
            <ServicesList items={services.items} booking={ui.booking} cta={ui.bookNow} />
          </div>
        </section>

        {/* GALLERY */}
        <section className="section" id="gallery">
          <div className="container">
            <Reveal className="section__header">
              <div>
                <Eyebrow>{gallery.eyebrow}</Eyebrow>
                <h2 className="heading heading--narrow">{gallery.title}</h2>
              </div>
              <a href={site.instagramUrl} className="btn btn--secondary" target="_blank" rel="noreferrer">
                {ui.moreOnInstagram} <Arrow />
              </a>
            </Reveal>
            {/* carrossel com as fotos de cortes reais (botão leva ao Instagram) */}
            <Reveal>
            <Carousel label={services.photosLabel}>
              {/* todos os cards iguais: foto + o mesmo botão do Instagram no canto */}
              {[...gallery.items.map((g) => ({ image: g.image, alt: g.alt })), ...services.photos].map((p) => (
                <article key={p.image} className="cut cut--photo">
                  <div className="cut__media">
                    <Image src={p.image} alt={p.alt} fill sizes="(max-width: 809px) 80vw, (max-width: 1199px) 44vw, 25vw" className="cut__image" />
                  </div>
                  {/* recorte no canto com cantos invertidos (CSS) e botão para o Instagram */}
                  <span className="cut__notch">
                    <a href={site.instagramUrl} className="cut__ig" target="_blank" rel="noreferrer" aria-label={instagram.openPost}>
                      <Instagram size={20} />
                    </a>
                  </span>
                </article>
              ))}
            </Carousel>
            </Reveal>
          </div>
        </section>

        <CrystalDivider />

        {/* PRÓTESE CAPILAR: antes/depois real, como funciona e manutenção */}
        <section className="section section--alt prot" id="protese" aria-labelledby="protese-title">
          <div className="container">
            {/* PC: título à esquerda, texto e botão à direita. Celular: uma coluna */}
            <div className="prot__top">
              <Reveal className="prot__head">
                <Eyebrow>{protese.eyebrow}</Eyebrow>
                <h2 id="protese-title" className="heading prot__title">
                  {protese.titleStart} <em>{protese.titleItalic}</em>
                </h2>
                <p className="prot__tagline">{protese.tagline}</p>
              </Reveal>
              <Reveal delay={120} className="prot__intro">
                <p className="copy">{protese.copy}</p>
                <a href={site.protesBookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
                  {protese.cta} <Arrow />
                </a>
              </Reveal>
            </div>

            {/* antes/depois: o "depois" grande e o "antes" no recorte do canto (cantos invertidos),
                no mesmo estilo dos cards da galeria */}
            <Reveal className="prot__cases">
              <Carousel label={protese.casesLabel}>
                {protese.cases.map((c) => (
                  <article key={c.after} className="cut prot-case">
                    <div className="cut__media">
                      <Image src={c.after} alt={c.afterAlt} fill sizes="(max-width: 809px) 80vw, (max-width: 1199px) 34vw, 380px" quality={85} className="cut__image" />
                    </div>
                    <span className="prot-case__tag prot-case__tag--after">{protese.after}</span>
                    <span className="cut__notch prot-case__notch">
                      <span className="prot-case__before">
                        <Image src={c.before} alt={c.beforeAlt} fill sizes="(max-width: 809px) 32vw, 150px" quality={85} />
                        <span className="prot-case__tag">{protese.before}</span>
                      </span>
                    </span>
                  </article>
                ))}
              </Carousel>
            </Reveal>

            {/* vídeos reais do Instagram da The San (player oficial do Instagram, recortado
                só no vídeo; o vídeo só carrega quando a pessoa chega perto) */}
            <div className="prot__videos">
              <Reveal className="prot__videos-head">
                <h3 className="prot__h3">{protese.videosTitle}</h3>
                <p className="copy">{protese.videosCopy}</p>
                <a href={site.instagramUrl} className="btn btn--secondary" target="_blank" rel="noreferrer">
                  <Instagram size={16} /> {protese.videosCta}
                </a>
              </Reveal>
              <div className="prot__reels">
                {protese.videos.map((v, i) => (
                  <Reveal key={v.id} delay={i * 100} className="prot__reel">
                    <iframe
                      src={`https://www.instagram.com/reel/${v.id}/embed/`}
                      title={v.title}
                      loading="lazy"
                      scrolling="no"
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    />
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="prot__how">
              <Reveal className="prot__how-head">
                <h3 className="prot__h3">{protese.howTitle}</h3>
                <p className="copy">{protese.howCopy}</p>
              </Reveal>
              <ol className="prot__steps">
                {protese.steps.map((st, i) => (
                  <Reveal as="li" key={st.title} delay={i * 80} className="prot__step">
                    <span className="prot__thumb">
                      <Image src={st.image} alt={st.alt} fill sizes="96px" />
                    </span>
                    <div>
                      <span className="prot__num">0{i + 1}.</span>
                      <h4>{st.title}</h4>
                      <p>{st.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* cartão escuro: manutenção, durabilidade e o convite final */}
            <Reveal className="prot__care">
              <div className="prot__kit">
                <Image src="/images/protese/kit.webp" alt={protese.kitAlt} fill sizes="(max-width: 809px) 100vw, 520px" quality={85} />
              </div>
              <div className="prot__care-body">
                <h3 className="prot__h3">{protese.careTitle}</h3>
                <p className="prot__care-copy">{protese.careCopy}</p>
                <dl className="prot__facts">
                  {protese.care.map((c) => (
                    <div key={c.label}>
                      <dt>{c.label}</dt>
                      <dd>
                        <strong>{c.value}</strong> {c.unit}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="prot__result">
                  <span>{protese.resultLead}</span> {protese.result}
                </p>
                <a href={site.protesBookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
                  {protese.cta} <Arrow />
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <CrystalDivider />

        {/* INSTAGRAM (perfil real @thesanbarber) */}
        <section className="section" id="instagram">
          <div className="container">
            <Reveal className="section__header section__header--center">
              <div>
                <Eyebrow>{instagram.eyebrow}</Eyebrow>
                <h2 className="heading">
                  {instagram.title} <em>{instagram.titleItalic}</em>
                </h2>
              </div>
              <p className="copy ig__copy">{instagram.copy}</p>
            </Reveal>

            <Reveal className="ig">
              {/* Cabeçalho do perfil em linha: foto | nome + seguir | números | bio */}
              <header className="ig__header">
                <a href={site.instagramUrl} className="ig__avatar" target="_blank" rel="noreferrer" aria-label={`@${ig.handle}`}>
                  <Image src={ig.avatar} alt={ig.name} width={320} height={320} sizes="160px" />
                </a>
                <div className="ig__meta">
                  <div className="ig__top">
                    <a href={site.instagramUrl} className="ig__handle" target="_blank" rel="noreferrer">
                      {ig.handle}
                    </a>
                    <a href={site.instagramUrl} className="ig__follow" target="_blank" rel="noreferrer">
                      <Instagram size={16} />
                      {instagram.follow}
                    </a>
                  </div>
                  <ul className="ig__stats">
                    <li>
                      <strong>{fmt(ig.posts)}</strong> {instagram.postsLabel}
                    </li>
                    <li>
                      <strong>{fmt(ig.followers)}</strong> {instagram.followersLabel}
                    </li>
                    <li>
                      <strong>{fmt(ig.following)}</strong> {instagram.followingLabel}
                    </li>
                  </ul>
                  <div className="ig__bio">
                    <strong>{ig.name}</strong>
                    {instagram.bio.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </div>
                </div>
              </header>

              {/* Grade 3 × 2: cada foto abre o post no Instagram */}
              <ul className="ig__grid">
                {ig.feed.map((post, i) => (
                  <li key={post.href}>
                    <a href={post.href} target="_blank" rel="noreferrer" aria-label={`${instagram.openPost} (${i + 1})`}>
                      <Image
                        src={post.image}
                        alt={instagram.postAlt}
                        fill
                        quality={85}
                        sizes="(max-width: 809px) 34vw, 340px"
                      />
                      {post.video && <ReelIcon className="ig__reel" />}
                      <span className="ig__hover" aria-hidden>
                        <Instagram size={18} />
                        {instagram.openPost}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <a href={site.instagramUrl} className="btn btn--secondary ig__more" target="_blank" rel="noreferrer">
                {instagram.viewProfile} @{ig.handle} <Arrow />
              </a>
            </Reveal>
          </div>
        </section>

        {/* REVIEWS (avaliações reais do Google Maps) */}
        <section className="section section--alt" id="reviews">
          <div className="container">
            <div className="reviews__top">
              <Reveal>
                <Eyebrow>{reviews.eyebrow}</Eyebrow>
                <h2 className="heading">
                  {reviews.title} <em>{reviews.titleItalic}</em>
                </h2>
              </Reveal>

              {/* Selo do Google: nota, estrelas e botões */}
              <Reveal delay={120} className="gcard">
                <div className="gcard__brand">
                  <GoogleG size={26} />
                  <span>Google</span>
                </div>
                <div className="gcard__score">
                  <strong>{reviews.score}</strong>
                  <div>
                    <Stars label={ui.fiveStars} google />
                    <span>{reviews.countLabel}</span>
                  </div>
                </div>
                <div className="gcard__actions">
                  <a href={site.reviewsUrl} className="gbtn" target="_blank" rel="noreferrer">
                    <GoogleG size={18} />
                    {reviews.rateCta}
                  </a>
                  <a href={site.reviewsUrl} className="underline gcard__all" target="_blank" rel="noreferrer">
                    {reviews.allCta} <Arrow />
                  </a>
                </div>
              </Reveal>
            </div>

            {/* Trechos em destaque do resumo do Google */}
            <Reveal as="ul" className="highlights">
              {reviews.highlights.map((h) => (
                <li key={h}>
                  <span aria-hidden>“</span>
                  {h}
                </li>
              ))}
            </Reveal>

            <div className="grid-3">
              {reviews.items.map((r, i) => (
                <Reveal key={r.author} delay={i * 80} className="review">
                  <div className="review__head">
                    <span className={`review__avatar review__avatar--${i % 3}`} aria-hidden>
                      {r.author.charAt(0)}
                    </span>
                    <div className="review__who">
                      <strong>{r.author}</strong>
                      <span>{r.meta}</span>
                    </div>
                    <GoogleG size={18} className="review__g" />
                  </div>
                  <div className="review__rating">
                    <Stars label={ui.fiveStars} google />
                    <span>{r.date}</span>
                  </div>
                  <p>{r.quote}</p>
                  {r.note && <span className="review__note">{r.note}</span>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <CrystalDivider />

        {/* CTA: texto à esquerda, foto num painel escuro inclinado à direita */}
        <section className="cta-wrap">
          <Reveal className="cta">
            <div className="cta__content">
              <p className="cta__eyebrow">{cta.eyebrow}</p>
              <h2 className="cta__title">
                {cta.title}
                <span>{cta.titleAccent}</span>
              </h2>
              <p className="cta__tagline">{cta.tagline}</p>
              <p className="copy">{cta.copy}</p>
              <div className="btn-row">
                <a href={site.bookingUrl} className="btn btn--primary" target="_blank" rel="noreferrer">
                  {ui.bookChair} <Arrow />
                </a>
                <a href="#gallery" className="btn btn--outline">
                  {ui.viewGallery} <ImageIcon />
                </a>
              </div>
            </div>

            <div className="cta__media">
              {/* foto original da referência: painel escuro inclinado, faixa verde
                  e a cabeça do rapaz saindo por cima do painel (o fundo branco é o da página) */}
              <div className="cta__visual">
                <Image src={cta.image} alt={cta.imageAlt} fill sizes="(max-width: 1199px) 100vw, 56vw" quality={85} />
              </div>
              <ul className="cta__features">
                {cta.features.map((f, i) => {
                  const Icon = [Clipper, Diamond, Crown][i] ?? Diamond;
                  return (
                    <li key={f}>
                      <Icon size={30} />
                      <span>{f}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <CtaSign text={cta.sign} booking={ui.booking} />
          </Reveal>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer__cols">
          <div className="footer__brand">
            <a href="#top" className="logo logo--footer">
              <Logo />
            </a>
            <p>{footer.blurb}</p>
            <div className="socials">
              <a href={site.instagramUrl} aria-label="Instagram @thesanbarber" target="_blank" rel="noreferrer">
                <Instagram />
              </a>
              <a href={site.tiktokUrl} aria-label="TikTok @thesanbarber" target="_blank" rel="noreferrer">
                <Tiktok />
              </a>
              <a href={ui.whatsappUrl} aria-label={ui.whatsapp} target="_blank" rel="noreferrer">
                <Whatsapp />
              </a>
            </div>
          </div>
          <div>
            <Eyebrow>{ui.visit}</Eyebrow>
            <address>
              {footer.address.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
            <a href={site.phoneUrl} className="footer__phone">
              {site.phone}
            </a>
            <a href={ui.whatsappUrl} className="footer__phone footer__whatsapp" target="_blank" rel="noreferrer">
              <Whatsapp size={16} /> {ui.whatsapp}
            </a>
            <a href={site.mapsUrl} className="underline" target="_blank" rel="noreferrer">
              {ui.directions}
            </a>
          </div>
          <div>
            <Eyebrow>{ui.hours}</Eyebrow>
            <dl className="hours">
              {footer.hours.map((h) => (
                <div key={h.day}>
                  <dt>{h.day}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <Eyebrow>{ui.explore}</Eyebrow>
            <ul className="explore">
              {[{ label: footer.home, href: "#top" }, ...nav].map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer__mark" aria-hidden>
          <div className="footer__wordmark">
            {site.brand.split(" ").map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          {/* prisma: faixa de arco-íris que só aparece em cima das letras pretas (modo "screen") */}
          <div className="footer__prism">
            <span />
          </div>
          {/* fumaça: névoa branca que passa devagar por cima das letras */}
          <div className="footer__smoke">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`smoke smoke--${i}`} />
            ))}
          </div>
          <div className="footer__diamond">
            <Crystal3D className="footer__diamond-canvas" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={`sparkle sparkle--${i}`} />
            ))}
          </div>
        </div>
        <div className="container footer__bottom">
          <span>
            © {site.year} {site.name}. {ui.rights}
          </span>
        </div>
      </footer>
    </>
  );
}
