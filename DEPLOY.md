# 🚀 Deploy gratuito — Comanda Fácil

Como publicar o app na internet de graça. Por ser um PWA estático (só arquivos
gerados pelo `npm run build`), ele roda em qualquer hospedagem de site estático.

> Antes de tudo: suba o projeto para um repositório no GitHub chamado `comanda-facil`.
> Veja o passo a passo no fim deste arquivo.

---

## Opção 1 — Vercel (recomendada, mais simples)

1. Crie uma conta em https://vercel.com (entre com o GitHub).
2. Clique em **Add New → Project** e selecione o repositório `comanda-facil`.
3. A Vercel detecta o Vite sozinha. Confirme os campos:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Clique em **Deploy**. Em ~1 minuto sai uma URL pública (ex.: `comanda-facil.vercel.app`).
5. Cada `git push` na branch principal publica a nova versão automaticamente.

## Opção 2 — Netlify

1. Conta em https://netlify.com (entre com o GitHub).
2. **Add new site → Import an existing project → GitHub → comanda-facil**.
3. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. **Deploy site**. A URL sai em seguida (ex.: `comanda-facil.netlify.app`).

Como o app usa rotas internas (React Router), crie o arquivo
`public/_redirects` com o conteúdo abaixo para o Netlify não dar 404 ao
recarregar uma rota:

```
/*  /index.html  200
```

(Esse arquivo já vai junto se você copiar do passo abaixo.)

## Opção 3 — GitHub Pages

1. Instale o helper: `npm install --save-dev gh-pages`.
2. No `vite.config.js`, defina a base com o nome do repositório:
   ```js
   export default defineConfig({ base: '/comanda-facil/', /* ...resto */ })
   ```
3. Adicione ao `package.json`:
   ```json
   "scripts": { "deploy": "npm run build && gh-pages -d dist" }
   ```
4. Rode `npm run deploy`. O site fica em
   `https://SEU-USUARIO.github.io/comanda-facil/`.

---

## Subindo para o GitHub (uma vez)

Dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "Comanda Fácil — Fase 2 (autenticação e impressão)"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/comanda-facil.git
git push -u origin main
```

(Crie o repositório vazio `comanda-facil` no GitHub antes do `git push`.)

---

## Depois de publicar

- Abra a URL no celular e use **"Adicionar à tela inicial"** — o app instala como
  aplicativo, com ícone próprio e tela cheia.
- O PWA funciona offline depois do primeiro acesso.
- ⚠️ Lembre-se: nesta fase os dados (comandas, cardápio, PINs) ficam **no aparelho**.
  Publicar na web só facilita a instalação; não sincroniza entre celulares. A
  sincronização em nuvem é a **Fase 3** do roadmap.
