# The San Barber — site

Site da The San Barber, barbearia brasileira em Lisboa (Next.js 16, PT/EN).

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # versão de produção
```

## Onde mexer

| O quê | Onde |
|---|---|
| Textos (PT e EN), preços, links, horários, fotos | `app/content.ts` |
| SEO: título, descrição, palavras-chave | `meta` em `app/content.ts` |
| SEO local (dados da barbearia para o Google) | `app/seo.ts` |
| Página | `app/[lang]/page.tsx` |
| Estilos | `app/globals.css` |
| Componentes (menu, vídeo, serviços, marcação…) | `components/` |

## Imagens (`public/`)

- `images/brand` — logos e cristal
- `images/hero` — foto da barbearia (topo)
- `images/services` — uma foto por serviço
- `images/gallery` — cortes (fotos do Google)
- `images/instagram` — posts e avatar do Instagram
- `images/cta` — foto da seção final
- `videos` — vídeo do topo (scroll)

## Publicar

Defina a variável `NEXT_PUBLIC_SITE_URL` com o domínio final (ex.: `https://seudominio.pt`).
Ela é usada no canonical, no `sitemap.xml`, no `robots.txt` e nas imagens de partilha (Instagram/WhatsApp).
