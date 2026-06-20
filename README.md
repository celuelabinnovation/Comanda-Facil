# 🍔 Comanda Fácil

> Comandas digitais para restaurantes de beira de estrada, lanchonetes, trailers e bares pequenos.

O **Comanda Fácil** substitui a comanda de papel. O atendente registra os pedidos pelo celular, a cozinha vê a fila em tempo real e o caixa fecha a conta de cada mesa — tudo sem impressora fiscal, sem login e sem estrutura complexa. Funciona offline, direto no navegador, e pode ser instalado como aplicativo (PWA).

![status](https://img.shields.io/badge/versão-1.0-1f6f3d) ![licença](https://img.shields.io/badge/licença-MIT-blue) ![PWA](https://img.shields.io/badge/PWA-instalável-e0a02b)

---

## ✨ Funcionalidades

- **Login por perfil (PIN)** — três perfis com permissões: Atendente, Cozinha e Caixa/Dono.
- **Cardápio** — cadastre pratos, bebidas, porções, sobremesas e adicionais com preço e categoria.
- **Mesas** — grade visual mostrando quais mesas estão livres ou ocupadas e o valor em aberto.
- **Comanda** — selecione a mesa, lance itens, agrupe por quantidade e adicione observações (ex.: "sem cebola").
- **Cozinha** — fila de pedidos por ordem de chegada, com avanço de status (Recebido → Em preparo → Pronto).
- **Fechamento de conta** — desconto opcional e escolha da forma de pagamento (Dinheiro, Pix, Cartão). Restrito ao caixa.
- **Impressão de cupom** — cupom não-fiscal para impressora térmica (58/80mm) ou PDF, via navegador.
- **Painel do dia** — total recebido, contas fechadas, mesas ocupadas e itens em aberto.
- **Exportação CSV** — baixe as vendas do dia para abrir no Excel.
- **Funciona offline** — dados guardados no próprio aparelho; instalável como app.

### Perfis e acessos (PINs padrão)

| Perfil | Acessa | PIN inicial |
|---|---|---|
| 🧑‍🍳 Atendente | Mesas, lançar itens, imprimir cupom | `1111` |
| 🔥 Cozinha | Apenas a tela da cozinha | `2222` |
| 💵 Caixa / Dono | Tudo: fechar conta, descontos, cardápio, relatórios, acessos | `0000` |

O caixa pode trocar os PINs em **Config → Acessos**. Nesta fase o PIN é um controle
operacional local (guardado no aparelho), não uma barreira de segurança — proteção
real com servidor chega na Fase 3.

## 🛠️ Tecnologias

| Camada | Escolha |
|---|---|
| Frontend | React 18 + Vite |
| Rotas | React Router |
| Estilo | CSS puro (tema "beira de estrada") |
| Dados | localStorage (camada isolada, trocável) |
| App instalável | vite-plugin-pwa (Service Worker + manifest) |
| Nuvem (opcional) | Supabase (Postgres + Auth + Realtime) |
| Pagamento (opcional) | Stripe via Edge Functions |

O app tem **dois modos**: roda 100% local por padrão (localStorage, login por
PIN) e vira nuvem automaticamente quando você preenche o `.env` do Supabase
(login por e-mail, sincronização entre aparelhos, assinatura). Ver
[`DOCUMENTACAO-NUVEM.md`](./DOCUMENTACAO-NUVEM.md).

## 🚀 Como instalar e rodar

Pré-requisito: **Node.js 18+**.

```bash
# 1. instalar dependências
npm install

# 2. rodar em desenvolvimento
npm run dev
# abra o endereço mostrado (ex.: http://localhost:5173)

# 3. gerar versão de produção
npm run build

# 4. testar a versão de produção localmente
npm run preview
```

No primeiro acesso, o sistema carrega um cardápio e mesas de exemplo automaticamente.

## 📂 Estrutura do projeto

```
comanda-facil/
├── public/
│   ├── favicon.svg
│   ├── icon-192.png
│   └── icon-512.png
├── src/
│   ├── components/        # Toast, Modal, NavBar, StatusTag, RotaProtegida
│   ├── pages/             # Login, Painel, Mesas, Comanda, Cozinha, Config
│   ├── services/          # storage, exportar (CSV), imprimir (cupom), auth (PIN)
│   ├── hooks/             # useComanda (dados), useAuth (sessão/permissões)
│   ├── data/              # seed.js (dados), perfis.js (permissões)
│   ├── utils/             # format.js
│   ├── styles/            # global.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── DEPLOY.md              # guia de publicação gratuita
└── package.json
```

## 📸 Screenshots sugeridos

Recomenda-se incluir prints de: Painel do dia, grade de Mesas, tela de Comanda com itens, e a tela da Cozinha. (Capture pelo navegador em modo celular.)

## 🗺️ Roadmap

1. **MVP local** ✅ — comandas, cozinha, caixa e relatório do dia.
2. **Com autenticação** ✅ — perfis por PIN, impressão de cupom e deploy gratuito.
3. **Banco em nuvem** ✅ — Supabase com login real, sincronização e tempo real entre aparelhos.
4. **Micro-SaaS** ✅ — multi-estabelecimento (RLS), planos e assinatura via Stripe.

O app roda **local por padrão** (sem configuração). Para ligar a nuvem e a
assinatura, siga o [`DOCUMENTACAO-NUVEM.md`](./DOCUMENTACAO-NUVEM.md).

## 🤝 Como contribuir

1. Faça um fork e crie uma branch (`git checkout -b minha-melhoria`).
2. A persistência é isolada em `src/services/storage.js` — comece por aí para mudar o armazenamento.
3. Regras de negócio ficam em `src/hooks/useComanda.jsx`.
4. Abra um Pull Request descrevendo a mudança.

## 📄 Licença

MIT — use, modifique e distribua livremente.
