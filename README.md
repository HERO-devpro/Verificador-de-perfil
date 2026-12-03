# Verificador de Perfil do GitHub

Aplicação web que consulta a API pública do GitHub e exibe os dados de qualquer usuário: avatar, nome, bio, seguidores, seguindo e os repositórios mais recentes.

Projeto desenvolvido para praticar **consumo de API com `fetch`**, **Promises/`async await`** e **manipulação de DOM** com JavaScript puro, sem frameworks.

---

## Demonstração

![Prévia da aplicação](docs/preview.png)

> Busque por um usuário, clique em **Buscar** (ou pressione **Enter**) e o card do perfil é montado na tela.

---

## Funcionalidades

- Busca por nome de usuário do GitHub via `GET /users/:username`
- Card com avatar, nome, bio, seguidores e seguindo
- Listagem dos 6 repositórios atualizados mais recentemente (`GET /users/:username/repos`)
- Cada repositório mostra forks, stars, watchers e linguagem principal
- Requisições em paralelo com `Promise.all`
- Estado de carregamento no botão ("Buscando...") durante a requisição
- Tratamento de erros com mensagens na tela:
  - `404` — usuário não encontrado
  - `403` — limite de requisições da API atingido
  - campo vazio — aviso com foco no input
- Números formatados em pt-BR (`2.273` seguidores)
- Escape de HTML em todos os dados vindos da API
- Layout responsivo (3 colunas → 2 → 1) e acessível (`aria-live` nos resultados)

---

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Marcação | HTML5 |
| Estilo | CSS3 (Flexbox, Grid, Custom Properties, media queries) |
| Lógica | JavaScript (ES2021+, módulo único, sem dependências) |
| Dados | [GitHub REST API](https://docs.github.com/rest/users/users) |
| Ícones | SVG inline + [Devicon](https://devicon.dev/) via CDN |
| Fonte | [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts |

**Linguagens do repositório:** HTML, CSS e JavaScript.

---

## Estrutura do projeto

```
Verificador-de-perfil/
├── index.html
└── src/
    ├── css/
    │   ├── reset.css        # normalização de estilos
    │   ├── variaveis.css    # tokens (cores, espaçamentos, fontes, sombras)
    │   ├── style.css        # estilos do card do perfil
    │   ├── animations.css   # keyframes e transições
    │   └── responsive.css   # media queries
    └── js/
        └── index.js         # toda a lógica da aplicação
```

### Organização do `index.js`

| Seção | Responsabilidade |
| --- | --- |
| Configuração | `API_URL` e quantidade de repositórios |
| Elementos | referências do DOM |
| Ícones | SVGs montados por um helper |
| Helpers | `escaparHtml`, `formatarNumero` |
| API | `requisitar`, `buscarPerfil`, `buscarRepositorios` |
| Templates | funções que montam o HTML do card |
| Renderização | `renderizar`, `mostrarErro`, `definirCarregando` |
| Fluxo / Eventos | `buscarUsuario` e os listeners |

---

## Como executar

Não há build nem instalação de dependências. Basta clonar e abrir o `index.html`:

```bash
git clone https://github.com/HERO-devpro/Verificador-de-perfil.git
cd Verificador-de-perfil
```

Depois abra o arquivo `index.html` no navegador, ou sirva a pasta com um servidor local:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .
```

E acesse `http://localhost:8000`.

---

## API utilizada

| Método | Endpoint | Descrição |
| --- | --- | --- |
| `GET` | `/users/{username}` | Dados do perfil |
| `GET` | `/users/{username}/repos?per_page=6&sort=updated` | Repositórios públicos |

Base: `https://api.github.com`

> A API pública do GitHub permite **60 requisições por hora** sem autenticação. Ao atingir o limite, a aplicação exibe a mensagem de `403`.

---

## Autor

**Guilherme Ignácio**

- GitHub: [@HERO-devpro](https://github.com/HERO-devpro)
- Email: guilhermemncs@gmail.com
