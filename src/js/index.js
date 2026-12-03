// ===== Configuração =====
const API_URL = 'https://api.github.com';
const QTD_REPOSITORIOS = 6;

// ===== Elementos da tela =====
const inputSearch = document.getElementById('input-search');
const btnSearch = document.getElementById('btn-search');
const profileResults = document.querySelector('.profile-results');

// ===== Ícones (SVG inline, herdam a cor do elemento pai via currentColor) =====
const svg = (conteudo) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${conteudo}</svg>`;

const ICONES = {
    seguidores: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    seguindo: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>'),
    fork: svg('<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><line x1="12" y1="12" x2="12" y2="15"/>'),
    star: svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
    watchers: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
    linguagem: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>')
};

// ===== Helpers =====
// Evita que dados vindos da API quebrem o HTML
const escaparHtml = (valor) =>
    String(valor ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

const formatarNumero = (numero) => new Intl.NumberFormat('pt-BR').format(numero);

// ===== API =====
// Centraliza o fetch e a tradução dos status de erro
async function requisitar(caminho) {
    const resposta = await fetch(`${API_URL}${caminho}`, {
        headers: { Accept: 'application/vnd.github+json' }
    });

    if (resposta.ok) {
        return resposta.json();
    }

    // fetch só rejeita em erro de rede; 404 e 403 chegam aqui como resposta
    const mensagens = {
        404: 'Usuário não encontrado no GitHub.',
        403: 'Limite de requisições da API do GitHub atingido. Tente novamente mais tarde.'
    };

    throw new Error(mensagens[resposta.status] ?? `Erro na requisição (status ${resposta.status}).`);
}

const buscarPerfil = (usuario) => requisitar(`/users/${encodeURIComponent(usuario)}`);

const buscarRepositorios = (usuario) =>
    requisitar(`/users/${encodeURIComponent(usuario)}/repos?per_page=${QTD_REPOSITORIOS}&sort=updated`);

// ===== Templates =====
function montarRepositorio(repo) {
    const detalhes = [
        { icone: ICONES.fork, rotulo: 'Forks', valor: repo.forks_count },
        { icone: ICONES.star, rotulo: 'Stars', valor: repo.stargazers_count, classe: 'icon-star' },
        { icone: ICONES.watchers, rotulo: 'Watchers', valor: repo.watchers_count },
        { icone: ICONES.linguagem, rotulo: 'Linguagem', valor: repo.language ?? 'Não informada' }
    ];

    const linhas = detalhes
        .map(({ icone, rotulo, valor, classe = '' }) => `<p><i class="${classe}">${icone}</i> ${rotulo}: ${escaparHtml(valor)}</p>`)
        .join('');

    return `
        <li>
            <a href="${escaparHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">
                <h4>${escaparHtml(repo.name)}</h4>
                ${linhas}
            </a>
        </li>
    `;
}

function montarRepositorios(repos) {
    if (!repos.length) {
        return '<p class="repos-empty">Nenhum repositório público encontrado.</p>';
    }

    return `<ul>${repos.map(montarRepositorio).join('')}</ul>`;
}

function montarContador(icone, rotulo, valor) {
    return `
        <div class="counter">
            <h4><i>${icone}</i> ${rotulo}</h4>
            <span>${formatarNumero(valor)}</span>
        </div>
    `;
}

function montarPerfil(perfil, repos) {
    return `
        <div class="profile-data">
            <div class="info">
                <img src="${escaparHtml(perfil.avatar_url)}" alt="Avatar de ${escaparHtml(perfil.login)}">
                <div class="data">
                    <h1>${escaparHtml(perfil.name ?? perfil.login)}</h1>
                    <p>${escaparHtml(perfil.bio ?? 'Não possui bio cadastrada 😢')}</p>
                </div>
            </div>

            <div class="divider"></div>

            <div class="counters">
                ${montarContador(ICONES.seguidores, 'Seguidores', perfil.followers)}
                ${montarContador(ICONES.seguindo, 'Seguindo', perfil.following)}
            </div>
        </div>

        <div class="repositories">
            <h2>Repositórios</h2>
            ${montarRepositorios(repos)}
        </div>
    `;
}

// ===== Renderização =====
function renderizar(html) {
    profileResults.innerHTML = html;
    profileResults.classList.remove('hide');
}

const mostrarErro = (mensagem) => renderizar(`<p class="profile-error">${escaparHtml(mensagem)}</p>`);

function definirCarregando(carregando) {
    btnSearch.disabled = carregando;
    btnSearch.value = carregando ? 'Buscando...' : 'Buscar';
}

// ===== Fluxo principal =====
async function buscarUsuario() {
    const usuario = inputSearch.value.trim();

    if (!usuario) {
        mostrarErro('Digite o nome de um usuário do GitHub.');
        inputSearch.focus();
        return;
    }

    definirCarregando(true);

    try {
        // As duas requisições partem juntas; repositórios são opcionais
        const [perfil, repos] = await Promise.all([
            buscarPerfil(usuario),
            buscarRepositorios(usuario).catch(() => [])
        ]);

        renderizar(montarPerfil(perfil, repos));
    } catch (erro) {
        console.error(erro);
        mostrarErro(erro.message);
    } finally {
        definirCarregando(false);
    }
}

// ===== Eventos =====
btnSearch.addEventListener('click', buscarUsuario);

inputSearch.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
        buscarUsuario();
    }
});
