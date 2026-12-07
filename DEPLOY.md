# Publicar na Vercel

A pasta `the-san-barber-vercel` já está limpa (sem `node_modules` e sem `.next`) e pronta para subir.
A Vercel instala tudo e faz o build sozinha (Next.js é detectado automaticamente — não precisa mudar nenhuma configuração).

## Opção A — GitHub + Vercel (mais simples pelo navegador)

1. Em github.com, crie um repositório novo (ex.: `the-san-barber`).
2. Na página do repositório, clique em **uploading an existing file** e arraste **o conteúdo** da pasta
   `the-san-barber-vercel` (as pastas `app`, `components`, `public` e os arquivos soltos). Clique em **Commit changes**.
3. Em vercel.com → **Add New… → Project** → escolha o repositório → **Deploy**.
4. Pronto: o site fica em `https://the-san-barber.vercel.app` (ou o nome que a Vercel der).
   Cada vez que você subir arquivos novos no GitHub, a Vercel publica de novo sozinha.

## Opção B — Vercel CLI (pelo terminal, sem GitHub)

Dentro da pasta `the-san-barber-vercel`:

```powershell
npx vercel
```

Responda às perguntas (login, nome do projeto). Para publicar em produção:

```powershell
npx vercel --prod
```

## Domínio próprio (quando tiver)

1. Vercel → projeto → **Settings → Domains** → adicione o domínio (ex.: `thesanbarber.pt`) e siga as instruções de DNS.
2. Vercel → **Settings → Environment Variables** → crie `NEXT_PUBLIC_SITE_URL` = `https://thesanbarber.pt`
   e faça **Redeploy**. Sem essa variável o site usa o endereço `.vercel.app` no SEO (já funciona).

## Depois de publicar (SEO)

- Google Search Console → adicione o site → envie `https://SEU-DOMINIO/sitemap.xml`.
- Perfil da Empresa no Google (Maps) → campo **Site** → cole o link.
- Instagram @thesanbarber → **Editar perfil → Links** → cole o link.
- Teste os dados da barbearia em https://search.google.com/test/rich-results
