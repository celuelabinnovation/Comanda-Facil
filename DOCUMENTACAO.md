# Comanda Fácil — Documentação Técnica

Documento completo de projeto: visão, escopo, arquitetura, modelo de dados, regras de negócio e operação.

---

## 1. Visão geral do sistema

**Nome:** Comanda Fácil
**Descrição curta:** Sistema de comandas digitais que substitui o papel em restaurantes pequenos.
**Público-alvo:** restaurantes de beira de estrada, lanchonetes, trailers de lanche e bares de pequeno porte — operações com 1 a 4 pessoas, sem retaguarda de TI.
**Problema que resolve:** a comanda de papel gera erros de pedido, letra ilegível, conta perdida e descontrole de caixa. O Comanda Fácil organiza o fluxo salão → cozinha → caixa em um único celular, sem impressora fiscal nem instalação complexa.

## 2. Escopo do MVP

**Entra na v1:**
- Cadastro de produtos (cardápio) e mesas.
- Abertura de comanda por mesa e lançamento de itens com observação.
- Tela de cozinha com fila e status (recebido / em preparo / pronto).
- Fechamento de conta com desconto e forma de pagamento.
- Painel com indicadores do dia e exportação CSV.
- Persistência local (offline) e instalação como PWA.

**Não entra na v1:**
- Login / múltiplos usuários.
- Banco em nuvem e sincronização entre aparelhos.
- Emissão fiscal (NFC-e), controle de estoque, integração com WhatsApp/impressora.
- Múltiplos estabelecimentos e cobrança de assinatura.

## 3. Funcionalidades principais

### 3.1 Cadastro de cardápio
- **Objetivo:** manter a lista de produtos vendáveis.
- **Usuário responsável:** proprietário.
- **Fluxo:** Config → Cardápio → Novo produto → informa nome, categoria, preço → Salvar.
- **Resultado esperado:** produto disponível para lançamento nas comandas.

### 3.2 Cadastro de mesas
- **Objetivo:** definir os pontos de atendimento (mesas, balcão, viagem).
- **Usuário responsável:** proprietário.
- **Fluxo:** Config → Mesas → Nova mesa → nome → Salvar.
- **Resultado esperado:** mesa aparece na grade de atendimento.

### 3.3 Lançar pedido
- **Objetivo:** registrar o consumo de uma mesa.
- **Usuário responsável:** atendente.
- **Fluxo:** Mesas → toca na mesa → Adicionar item → escolhe produto → (observação) → repete → o pedido já fica visível na cozinha.
- **Resultado esperado:** itens somados na comanda e enviados à fila da cozinha.

### 3.4 Acompanhar cozinha
- **Objetivo:** organizar o preparo por ordem de chegada.
- **Usuário responsável:** cozinheiro.
- **Fluxo:** Cozinha → vê os cards → "Iniciar preparo" → "Marcar pronto".
- **Resultado esperado:** status atualizado, evitando esquecimento de pedidos.

### 3.5 Fechar conta
- **Objetivo:** cobrar e encerrar a comanda.
- **Usuário responsável:** caixa.
- **Fluxo:** Mesas → mesa → Fechar conta → (desconto) → forma de pagamento → Confirmar.
- **Resultado esperado:** comanda marcada como fechada e contabilizada no painel.

### 3.6 Relatório do dia
- **Objetivo:** acompanhar o faturamento.
- **Usuário responsável:** proprietário/caixa.
- **Fluxo:** Painel (automático) e Config → Dados → Exportar CSV.
- **Resultado esperado:** total recebido, contas fechadas e arquivo para conferência.

## 4. Fluxo operacional (dia a dia)

1. No início do dia, o proprietário confere o cardápio e as mesas.
2. Cliente senta → atendente abre a mesa no celular e lança os itens.
3. A cozinha recebe o pedido na hora e prepara por ordem de chegada.
4. Novos pedidos da mesma mesa somam na comanda existente.
5. Ao final, o caixa abre a mesa, aplica desconto se houver, escolhe o pagamento e fecha.
6. O painel acumula o total; no fim do dia, exporta-se o CSV.

## 5. Telas do sistema

### Painel
- **Objetivo:** visão do dia. **Campos:** cartões de indicadores, lista de comandas abertas. **Botões:** navegação inferior. **Ações:** somente leitura. **Alertas:** estado vazio quando não há vendas. **Usabilidade:** números grandes, sem rolagem desnecessária.

### Mesas
- **Objetivo:** escolher a mesa. **Campos:** grade de mesas com status. **Botões:** cada mesa é um botão grande. **Ações:** abre/recupera a comanda. **Alertas:** "Nenhuma mesa cadastrada". **Usabilidade:** cor diferente para mesa ocupada.

### Comanda
- **Objetivo:** lançar itens e fechar. **Campos:** lista de itens, observação, desconto. **Botões:** +/− por item, Adicionar item, Fechar conta, Cancelar. **Ações:** adicionar/alterar item, fechar, cancelar. **Alertas:** bloqueio ao fechar sem itens ou sem forma de pagamento. **Usabilidade:** contador grande, total destacado.

### Cozinha
- **Objetivo:** preparar pedidos. **Campos:** cards com itens e horário. **Botões:** avançar status. **Ações:** muda status. **Alertas:** "Tudo em dia" quando vazio. **Usabilidade:** ordem cronológica, observações em destaque.

### Config
- **Objetivo:** gerenciar cardápio, mesas e dados. **Campos:** formulários de produto e mesa. **Botões:** novo/editar/excluir, exportar, resetar. **Ações:** CRUD, exportação, reset. **Alertas:** confirmação antes de excluir/resetar. **Usabilidade:** abas por contexto.

## 6. Modelo de dados

### Produto
- **Finalidade:** item do cardápio.
- **Campos:** `id` (string), `nome` (string), `categoria` (string), `preco` (number), `ativo` (boolean).
- **Relacionamentos:** referenciado em `ItemPedido` via `produtoId`.
- **Exemplo:** `{ id: "p1", nome: "X-Salada", categoria: "Lanches", preco: 22.0, ativo: true }`

### Mesa
- **Finalidade:** ponto de atendimento.
- **Campos:** `id` (string), `nome` (string), `ativo` (boolean).
- **Relacionamentos:** uma mesa tem no máximo um pedido aberto.
- **Exemplo:** `{ id: "m2", nome: "Mesa 2", ativo: true }`

### Pedido (comanda)
- **Finalidade:** consumo de uma mesa.
- **Campos:** `id`, `mesaId`, `mesaNome`, `status` (`recebido|em_preparo|pronto|fechado`), `criadoEm` (ISO), `itens` (lista de ItemPedido), `desconto` (number), `pagamento` (string|null), `fechadoEm` (ISO|null).
- **Relacionamentos:** pertence a uma Mesa; contém vários ItemPedido.
- **Exemplo:** `{ id: "ped-1", mesaId: "m2", mesaNome: "Mesa 2", status: "em_preparo", itens: [...], desconto: 0, pagamento: null }`

### ItemPedido
- **Finalidade:** linha de produto dentro da comanda.
- **Campos:** `produtoId`, `nome`, `preco`, `qtd` (number), `obs` (string).
- **Relacionamentos:** pertence a um Pedido; copia preço/nome do Produto (snapshot histórico).
- **Exemplo:** `{ produtoId: "p1", nome: "X-Salada", preco: 22.0, qtd: 2, obs: "sem cebola" }`

## 7. Regras de negócio

- **RN01** — Uma comanda só pode ser fechada se possuir ao menos um item.
- **RN02** — Cada mesa pode ter no máximo uma comanda aberta por vez; novos itens somam na existente.
- **RN03** — Itens idênticos (mesmo produto e mesma observação) são agrupados, somando a quantidade.
- **RN04** — Reduzir a quantidade de um item a zero remove o item da comanda.
- **RN05** — O fechamento exige a seleção de uma forma de pagamento.
- **RN06** — O desconto não pode tornar o total negativo; o total mínimo é zero.
- **RN07** — O preço do item é congelado no momento do lançamento; alterar o cardápio depois não muda comandas já abertas.
- **RN08** — Status avança apenas em ordem: recebido → em preparo → pronto.
- **RN09** — Comanda fechada é somente leitura.
- **RN10** — O painel considera apenas comandas fechadas no dia atual.

## 8. Requisitos funcionais

- **RF01** — Cadastrar, editar e excluir produtos.
- **RF02** — Cadastrar, editar e excluir mesas.
- **RF03** — Abrir comanda por mesa.
- **RF04** — Adicionar itens com observação.
- **RF05** — Ajustar a quantidade de cada item.
- **RF06** — Exibir os pedidos na tela da cozinha em ordem de chegada.
- **RF07** — Avançar o status do pedido.
- **RF08** — Aplicar desconto no fechamento.
- **RF09** — Registrar a forma de pagamento e fechar a conta.
- **RF10** — Exibir indicadores do dia no painel.
- **RF11** — Exportar vendas em CSV.
- **RF12** — Reiniciar os dados para os exemplos.

## 9. Requisitos não funcionais

- **Responsividade:** layout fluido de 320px (celular) a desktop.
- **Desempenho:** bundle leve (~60 KB gzip), abertura instantânea.
- **Simplicidade:** uso sem treinamento; ações em poucos toques.
- **Segurança:** sem rede na v1, sem superfície de ataque remota.
- **Privacidade:** nenhum dado sai do aparelho.
- **Instalação:** PWA instalável a partir do navegador.
- **Manutenção:** código modular, persistência isolada.
- **Acessibilidade:** foco visível, contraste alto, alvos de toque grandes, `prefers-reduced-motion` respeitado.
- **Compatibilidade:** navegadores modernos (Chrome, Edge, Safari, Firefox).

## 10. Arquitetura técnica

- **Frontend:** React + Vite, SPA com React Router.
- **Backend:** inexistente na v1 (por escolha — ver abaixo).
- **Armazenamento:** `localStorage`, encapsulado em `services/storage.js`.
- **Organização de componentes:** `components/` reutilizáveis, `pages/` por tela.
- **Separação de responsabilidades:** estado e regras em `hooks/useComanda.jsx`; formatação em `utils/`; persistência e exportação em `services/`.
- **Evolução futura:** trocar a camada de persistência por IndexedDB ou API REST exige reescrever apenas `storage.js`, sem tocar nas telas.

**Por que sem backend na v1?** O público-alvo opera em um único balcão, frequentemente com internet instável (beira de estrada). Manter tudo local elimina custo de servidor, funciona offline e reduz a complexidade de manutenção. A nuvem entra na Fase 3, quando houver necessidade real de sincronização.

## 11. Estrutura física do projeto

```
comanda-facil/
├── public/
│   ├── favicon.svg
│   ├── icon-192.png
│   └── icon-512.png
├── src/
│   ├── components/  (Toast, Modal, NavBar, StatusTag)
│   ├── pages/       (Painel, Mesas, Comanda, Cozinha, Config)
│   ├── services/    (storage.js, exportar.js)
│   ├── hooks/       (useComanda.jsx)
│   ├── data/        (seed.js)
│   ├── utils/       (format.js)
│   ├── styles/      (global.css)
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── LICENSE
```

## 12. Código completo dos arquivos

O código está nos arquivos do repositório (todos comentados em português). Arquivos essenciais: `package.json`, `index.html`, `vite.config.js`, `src/main.jsx`, `src/App.jsx`, os componentes, as páginas, `services/storage.js`, `services/exportar.js`, `hooks/useComanda.jsx`, `data/seed.js`, `utils/format.js` e `styles/global.css`.

## 13. Interface e experiência

Tema "beira de estrada": verde-cantina, creme e acentos de mostarda/tomate, com a comanda usando bordas picotadas como papel. Botões grandes, navegação inferior fixa de quatro áreas, modais que sobem pela base (confortável com o polegar) e linguagem direta ("Fechar conta", "Marcar pronto").

## 14. Dados fictícios

Cardápio com 12 itens (lanches, pratos, porções, bebidas, sobremesas, adicionais), 6 mesas (incluindo Balcão e Viagem) e uma comanda de demonstração já em preparo na Mesa 2. Definidos em `src/data/seed.js`.

## 15. Persistência de dados

Tudo passa por `services/storage.js`:
- **Salvar:** cada alteração de produtos/mesas/pedidos dispara um `localStorage.setItem` (via efeitos no hook).
- **Carregar:** na inicialização, lê as três chaves; se vazias, grava os dados de exemplo.
- **Atualizar:** as operações do hook produzem novas listas imutáveis, persistidas automaticamente.
- **Apagar:** `db.limparTudo()` remove as chaves e recarrega os exemplos.

## 16. Relatórios e indicadores

No Painel: total recebido hoje, contas fechadas, mesas ocupadas (x/total), itens em aberto, recebido por forma de pagamento e lista de comandas abertas. Todos recalculados em tempo real a partir dos pedidos.

## 17. Exportação

Em Config → Dados → Exportar CSV. Gera um arquivo `vendas-AAAA-MM-DD.csv` (separador `;`, com BOM para acentos no Excel) contendo data, hora, mesa, itens, desconto, total e forma de pagamento de cada conta fechada.

## 18. Segurança e privacidade

- **Dados pessoais:** o sistema não coleta dados de clientes; registra apenas itens e valores.
- **Uso local:** nada trafega pela rede; os dados ficam no navegador do aparelho.
- **LGPD:** com uso restrito a dados operacionais (não pessoais), o risco é baixo; ao adicionar nomes de clientes no futuro, será necessário base legal e política de privacidade.
- **Limitação da v1:** sem login, qualquer pessoa com o aparelho acessa tudo; sem backup automático — limpar o navegador apaga os dados.
- **Antes de produção:** configurar backup (exportar CSV diário), restringir o acesso físico ao aparelho e, ao migrar para nuvem, adicionar autenticação e criptografia em trânsito.

## 19. Instruções para rodar localmente

```bash
npm install      # instala dependências
npm run dev      # inicia em modo desenvolvimento
# acesse o endereço exibido (ex.: http://localhost:5173)
npm run build    # gera a versão de produção em dist/
npm run preview  # serve a versão de produção
```

**Testar:** cadastre um produto em Config, abra uma mesa, lance itens, veja-os na Cozinha, avance o status e feche a conta — o valor aparecerá no Painel.

## 20. README.md

Disponível no arquivo `README.md` (nome, descrição, funcionalidades, tecnologias, instalação, execução, estrutura, roadmap, licença e contribuição).

## 21. Roadmap

1. **MVP local** ✅ — comandas, cozinha, caixa e relatório do dia.
2. **Com autenticação** ✅ — perfis por PIN, impressão de cupom, deploy gratuito.
3. **Banco em nuvem** ✅ — Supabase (login real, sincronização, tempo real). Ver `DOCUMENTACAO-NUVEM.md`.
4. **Micro-SaaS** ✅ — multi-estabelecimento com RLS, planos e assinatura via Stripe.

Todas as fases estão no código. O app roda local por padrão; a nuvem e a
assinatura são ativadas por configuração (`.env` + `supabase/schema.sql`).

## 22. Melhorias futuras

Integração com WhatsApp (enviar conta ao cliente), impressão de comanda/cupom, geração de PDF de fechamento, relatórios avançados (produtos mais vendidos, horários de pico), múltiplos usuários com permissões, painel administrativo, backup automático, autenticação, modo offline robusto com sincronização e cobrança por assinatura mensal.

## 23. Entrega final

**O que foi criado:** um PWA React + Vite completo e executável, com cardápio, mesas, comandas, tela de cozinha, fechamento de caixa, painel de indicadores e exportação CSV — persistência local e instalável como app.

**Arquivos do projeto:** configuração (`package.json`, `vite.config.js`, `index.html`), entrada (`main.jsx`, `App.jsx`), componentes, páginas, serviços, hook de estado, dados de exemplo, utilitários, estilos e documentação (`README.md`, `DOCUMENTACAO.md`, `LICENSE`).

**Como executar:** `npm install` → `npm run dev`.

**Próximos passos:** publicar no GitHub como `comanda-facil`, coletar feedback de um restaurante real e iniciar a Fase 2 (autenticação).
