# 🔴 Pokédex

> Aplicação web interativa para explorar o universo Pokémon — desenvolvida com HTML, CSS e JavaScript puro, consumindo a [PokéAPI](https://pokeapi.co/).

---

## 📸 Visão Geral

A Pokédex é um projeto front-end que permite buscar, filtrar e visualizar informações detalhadas sobre os Pokémon: stats, habilidades, altura, peso e cadeia de evolução completa.

---

## ✨ Funcionalidades

- **Listagem paginada** — carrega 12 Pokémon por vez com botão "Carregar mais"
- **Busca em tempo real** — pesquise por nome ou número com debounce automático
- **Filtro por tipo** — chips de filtragem rápida (Fogo, Água, Grama, etc.)
- **Modal de prévia** — clique em qualquer card para ver informações sem sair da página
- **Página de detalhes** — stats com barras animadas, habilidades e cadeia de evolução com setas
- **Skeleton loading** — feedback visual elegante enquanto os dados carregam
- **Toast notifications** — alertas não intrusivos no lugar de `alert()`
- **Cache em memória** — requisições já feitas não são repetidas
- **Voltar ao topo** — botão que aparece ao rolar a página
- **Fechar modal com ESC** — atalho de teclado para fechar o modal
- **Design responsivo** — adaptado para desktop, tablet e celular

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 semântico | Estrutura das páginas com atributos de acessibilidade (`aria-*`) |
| CSS3 | Tema dark, variáveis CSS, animações, grid e flexbox |
| JavaScript (ES2020+) | Lógica, consumo de API, `async/await`, `Map` para cache |
| [PokéAPI](https://pokeapi.co/) | Fonte de todos os dados dos Pokémon |
| Google Fonts — Syne + DM Sans | Tipografia |

---

## 📁 Estrutura de Arquivos

```
pokedex/
├── index.html           # Página principal — listagem e busca
├── pokemon.html         # Página de detalhes do Pokémon
└── assets/
    ├── css/
    │   ├── global.css   # Reset, body, layout base
    │   └── pokedex.css  # Componentes, tema, responsividade
    ├── js/
    │   ├── script.js    # Lógica da página principal
    │   └── pokemon.js   # Lógica da página de detalhes
    ├── logo.png
    ├── favicon-16x16.png
    ├── favicon-32x32.png
    ├── apple-touch-icon.png
    └── site.webmanifest
```

---

## 🚀 Como Rodar

O projeto é 100% estático — não precisa de servidor, build ou instalação de dependências.

**Opção 1 — abrir direto no navegador:**
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/pokedex.git

# Abra o arquivo no navegador
open pokedex/index.html
```

**Opção 2 — servidor local (recomendado para evitar problemas de CORS):**
```bash
# Com Python
python -m http.server 3000

# Com Node.js (npx)
npx serve .

# Com VS Code
# Instale a extensão Live Server e clique em "Go Live"
```

Depois acesse `http://localhost:3000` no navegador.

---

## 🎨 Design

- **Tema:** Dark premium com gradientes de profundidade e textura de ruído
- **Cores:** Paleta baseada nos tipos de Pokémon (18 tipos mapeados)
- **Fontes:** [Syne](https://fonts.google.com/specimen/Syne) para títulos · [DM Sans](https://fonts.google.com/specimen/DM+Sans) para corpo
- **Animações:** Entrada em fadeUp escalonada, flutuação na logo, barras de stat animadas, hover nos cards e imagens

---

## ⚡ Otimizações

- **Cache com `Map`** — respostas da API são armazenadas em memória; o mesmo Pokémon nunca é buscado duas vezes
- **`createDocumentFragment`** — todos os cards são inseridos no DOM de uma só vez, reduzindo repaints
- **`loading="lazy"`** nas imagens — apenas carrega o que está visível na tela
- **Debounce na busca** — a API só é chamada após 600ms sem digitação
- **`async/await`** em toda a lógica assíncrona — código mais legível e sem `.then()` encadeados

---

## ♿ Acessibilidade

- Atributos `aria-label`, `aria-live`, `aria-modal` e `role` nos elementos interativos
- Modal fechável via tecla `ESC`
- `alt` descritivo em todas as imagens
- Contraste respeitado na paleta de cores
- HTML semântico (`<header>`, `<main>`, `<section>`, `<article>`)

---

## 📄 Licença

Este projeto foi desenvolvido para fins de estudo e aprendizado. Dados fornecidos pela [PokéAPI](https://pokeapi.co/) — gratuita e de código aberto.

Pokémon e todos os nomes relacionados são marcas registradas da Nintendo / Game Freak.

---

<p align="center">Feito por <strong>Tainara Martins</strong></p>
