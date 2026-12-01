# 🛒 Supermercado Horizonte — Terminal de Autoatendimento (PDV & IHC)

![React](https://img.shields.io/badge/React-18.3-0F172A?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.4-2563EB?style=for-the-badge&logo=vite)
![UI/UX](https://img.shields.io/badge/Design-Minimalismo_Funcional-10B981?style=for-the-badge)
![IHC](https://img.shields.io/badge/Projeto_Acadêmico-IHC_%2F_PDV-64748B?style=for-the-badge)

Aplicação web interativa de **Ponto de Venda (PDV) — Autoatendimento (*Self-Checkout*)**, projetada sob os princípios de **Interação Humano-Computador (IHC)** e **Minimalismo Funcional**. O sistema demonstra como substituir interfaces de caixa sobrecarregadas e bloqueantes por uma jornada limpa, acessível e centrada no usuário para o **cancelamento autônomo de produtos** (parcial ou total).

---

## ✨ Diretrizes de UI/UX e Princípios de IHC

### 1. Minimalismo Funcional e Semântica Visual
- **Superfícies Clean**: Fundo suave (`#F8FAFC`) e cartões em branco puro (`#FFFFFF`) com bordas finas (`1px solid #E2E8F0`) e cantos arredondados (`16px`), sem ruído visual ou sombras pesadas.
- **Tipografia e Legibilidade**: `Plus Jakarta Sans` e `Inter` com números tabulares (`tabular-nums`), textos primários em ardósia escuro (`#0F172A`) e metadados secundários em cinza neutro (`#64748B`).
- **Ação Primária Única & Hovers Semânticos**:
  - **Verde Esmeralda (`#10B981`)**: Reservado em repouso exclusivamente ao CTA principal (**"Ir para o Pagamento"**) e revelado no `:hover` em ações de adição/confirmação (`+`, leitura rápida, devolução na bandeja).
  - **Vermelho Rubi (`#DC2626` / `#FEF2F2`)**: Revelado no `:hover` para ações de remoção e subtração (**"Cancelar produto"**, ícone de lixeira e botão `-`).
  - **Âmbar Luminoso (`#B45309` / `#FFFBEB`)**: Revelado no `:hover` em **"Chamar fiscal"** e **"Chamar Atendente"**, remetendo à sinalização luminosa de assistência do terminal.
  - **Azul Royal (`#1D4ED8` / `#EFF6FF`)**: Revelado no `:hover` para identificação fiscal (**"Adicionar CPF na nota"**) e controles utilitários de cabeçalho.

### 2. Arquitetura da Informação (Grid Assimétrico 65% / 35%)
- **Cabeçalho Minimalista (`64px`)**: Logotipo discreto à esquerda e controles rápidos à direita para **Acessibilidade** (*Fonte Ampliada A+*, *Alto Contraste* e *Sons do leitor*), **Idioma** (`PT`, `EN`, `ES`), **Cenários IHC** e **Chamar Atendente**.
- **Coluna Esquerda (`65%`) — Sacola de Compras e Ambiente Físico**:
  - Estado vazio amigável orientando a passagem do código de barras.
  - Lista de compras espaçada com controles suaves `+/-` (`48×48px`), subtotal alinhado e botão discreto de lixeira.
  - Simulador integrado de leitura rápida com multiplicador (`+1`, `+2`, `+3 un.`).
  - Separação clara entre **Área de ensacamento (peso ativo)** e **Bandeja de cancelados**, acompanhada de histórico retrátil de itens cancelados sem cobrança (`R$ 0,00`).
- **Coluna Direita (`35%`) — Resumo Financeiro Fixo**:
  - Subtotal, descontos/abatimentos de cancelamentos, controle de **Sacolas retornáveis**, teclado numérico touchscreen para **CPF na nota**, botões secundários discretos (**"Cancelar produto"** e **"Chamar fiscal"**), **Total Geral** em destaque e botão único **"Ir para o Pagamento"**.

### 3. Fluxo Seguro de Cancelamento (Opção A e Opção B)
- Inicia tanto diretamente na linha do item (**Opção A**: botão `-` ou ícone de lixeira) quanto pelo botão **"Cancelar produto"** no resumo lateral (**Opção B**).
- Permite **cancelamento parcial ou total** (ex.: remover `2` de `3` unidades), exibindo **Valor a descontar** e **Novo total da compra** antes da confirmação, além do botão **"Voltar"**.
- Após confirmar, orienta o consumidor em uma transição limpa a depositar o item removido na **Bandeja de Cancelados**, permitindo também simular exceções de **divergência de peso** e **bloqueio preventivo de segurança**.

---

## 🗂️ Estrutura de Diretórios

```text
caixa/
├── index.html                              # Entrada HTML e fontes (Plus Jakarta Sans & Inter)
├── package.json                            # Manifesto, scripts e dependências de produção
├── vite.config.js                          # Configuração do bundler Vite
├── .gitignore                              # Regras de exclusão (node_modules, dist, .env, logs)
├── .env.example                            # Modelo seguro de variáveis de ambiente (VITE_*)
├── publish-github.ps1                      # Script PowerShell para conexão e push no GitHub
├── publish-github.sh                       # Script Bash para conexão e push no GitHub
└── src/
    ├── main.jsx                            # Ponto de montagem React
    ├── App.jsx                             # Estado global do PDV, acessibilidade e fluxos IHC
    ├── data/
    │   ├── products.js                     # Catálogo local de produtos fictícios, preços e pesos
    │   └── i18n.js                         # Dicionário multilíngue (PT-BR, EN-US, ES-ES)
    ├── utils/
    │   └── sound.js                        # Síntese de áudio do leitor óptico via Web Audio API
    ├── components/
    │   ├── TerminalHeader.jsx              # Cabeçalho minimalista (64px), acessibilidade e idioma
    │   ├── ProductList.jsx                 # Sacola de compras, estado vazio e leitor rápido
    │   ├── CheckoutSummary.jsx             # Resumo financeiro fixo, sacolas, CPF e ações
    │   ├── PhysicalZones.jsx               # Balança de ensacamento vs. Bandeja de cancelados
    │   ├── CanceledHistory.jsx             # Listagem limpa de itens cancelados sem cobrança
    │   ├── CancelModals.jsx                # Modais de seleção, confirmação parcial/total e bandeja
    │   └── ExceptionAndPaymentModals.jsx   # Teclado de CPF, exceções de fiscal, pagamento e guia
    └── styles/
        └── terminal.css                    # Design system minimalista, responsivo e acessível
```

---

## 🚀 Como Executar e Compilar

### Pré-requisitos
- **Node.js** `>= 18.0.0`
- **npm**

### Comandos

```bash
# 1. Clonar o repositório
git clone https://github.com/bernardoaoliveora/caixa.git
cd caixa

# 2. Instalar dependências
npm install

# 3. Executar em ambiente de desenvolvimento (http://localhost:5173)
npm run dev

# 4. Gerar build otimizado para produção (pasta dist/)
npm run build

# 5. Pré-visualizar o build de produção localmente
npm run preview
```

---

## 📦 Publicação no GitHub

Para publicar novos commits no repositório remoto (`https://github.com/bernardoaoliveora/caixa.git`), execute o script correspondente ao seu terminal:

- **Windows (PowerShell)**:
  ```powershell
  ./publish-github.ps1
  ```
- **Linux / macOS / Git Bash**:
  ```bash
  bash ./publish-github.sh
  ```

---

## 👤 Autor

Projeto desenvolvido para estudo prático de **Interação Humano-Computador (IHC)** e **Design de Sistemas de PDV**.

- **GitHub**: [@bnwebstudio](https://github.com/bnwebstudio)
- **Repositório**: `https://github.com/bernardoaoliveora/caixa.git`
