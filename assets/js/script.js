'use strict';

// ==============================
// DOM REFS
// ==============================
const cardContainer  = document.getElementById('card-container');
const searchInput    = document.getElementById('search');
const searchForm     = document.querySelector('.search-form');
const modal          = document.getElementById('pokemon-modal');
const modalCard      = document.getElementById('modal-card');
const closeModalBtn  = document.getElementById('close-modal');
const backToTopBtn   = document.getElementById('back-to-top');
const resetListBtn   = document.getElementById('reset-list-btn');
const loadMoreBtn    = document.getElementById('load-more-btn');

// ==============================
// STATE
// ==============================
const cache = new Map();
let currentOffset = 0;
const PAGE_SIZE = 12;
let isLoading = false;
let activeTypeFilter = null;

// ==============================
// TYPE CONFIG
// ==============================
const TYPE_COLORS = {
    grass: '#5a9e3a', poison: '#8b3a9e', fire: '#d4622a', water: '#3a6bd4',
    electric: '#c9a800', bug: '#7a8e10', normal: '#6a6a50', flying: '#7a60d4',
    ground: '#c99a30', psychic: '#d43060', rock: '#8e7a10', steel: '#8e8ea8',
    ice: '#5ab8b8', ghost: '#4a3a7a', dragon: '#4a1ad4', dark: '#4a3830',
    fairy: '#c04a8e', fighting: '#8e1c1c'
};

const FILTER_TYPES = ['fire', 'water', 'grass', 'electric', 'psychic', 'dragon', 'ghost', 'normal'];

// ==============================
// API
// ==============================
async function fetchJSON(url) {
    if (cache.has(url)) return cache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(url, data);
    return data;
}

async function fetchPokemon(idOrName) {
    return fetchJSON(`https://pokeapi.co/api/v2/pokemon/${idOrName}`);
}

// ==============================
// FORMATTERS
// ==============================
const fmt = {
    name:   n => n.charAt(0).toUpperCase() + n.slice(1),
    number: id => '#' + String(id).padStart(3, '0'),
    height: h => (h / 10).toFixed(1) + ' m',
    weight: w => (w / 10).toFixed(1) + ' kg',
    text:   t => t.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' '),
};

function getImage(data) {
    return data.sprites.other['official-artwork'].front_default
        || data.sprites.other.dream_world?.front_default
        || data.sprites.front_default;
}

function getTypes(data) {
    return data.types.map(t => t.type.name);
}

// ==============================
// TOAST
// ==============================
let toastTimeout;
function showToast(msg, isError = false) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'app-toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    clearTimeout(toastTimeout);
    toast.textContent = msg;
    toast.className = 'toast' + (isError ? ' error' : '');
    requestAnimationFrame(() => toast.classList.add('show'));
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ==============================
// SKELETON
// ==============================
function renderSkeletons(count = 12) {
    clearCards();
    for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.className = 'card-skeleton';
        el.innerHTML = `
            <div class="skeleton-header">
                <div class="skeleton-line skeleton-name"></div>
                <div class="skeleton-line skeleton-number"></div>
            </div>
            <div class="skeleton-line skeleton-img"></div>
            <div class="skeleton-types">
                <div class="skeleton-line skeleton-type"></div>
                <div class="skeleton-line skeleton-type"></div>
            </div>
        `;
        cardContainer.appendChild(el);
    }
}

// ==============================
// CARD
// ==============================
function buildTypeBadges(types) {
    return types.map(t =>
        `<span class="type-badge" style="background:${TYPE_COLORS[t] ?? '#555'}aa">${t}</span>`
    ).join('');
}

function createCard(data) {
    const types  = getTypes(data);
    const mainColor = TYPE_COLORS[types[0]] ?? '#444';

    const card = document.createElement('article');
    card.className = 'card';
    card.style.setProperty('--card-type-color', mainColor + '55');

    card.innerHTML = `
        <div class="card-header">
            <h2 class="name">${fmt.name(data.name)}</h2>
            <span class="number">${fmt.number(data.id)}</span>
        </div>
        <img class="card-img" src="${getImage(data)}" alt="${fmt.name(data.name)}" loading="lazy">
        <div class="type">${buildTypeBadges(types)}</div>
    `;

    card.addEventListener('click', () => openModal(data));
    return card;
}

// ==============================
// CARDS MANAGEMENT
// ==============================
function clearCards() {
    cardContainer.innerHTML = '';
}

function appendCards(pokemonList) {
    const fragment = document.createDocumentFragment();
    pokemonList.forEach((data, i) => {
        const card = createCard(data);
        card.style.animationDelay = `${i * 40}ms`;
        fragment.appendChild(card);
    });
    cardContainer.appendChild(fragment);
}

// ==============================
// LOAD POKÉMONS
// ==============================
async function loadPage(offset, replace = true) {
    if (isLoading) return;
    isLoading = true;
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'Carregando…';

    if (replace) renderSkeletons(PAGE_SIZE);

    try {
        const list = await fetchJSON(`https://pokeapi.co/api/v2/pokemon?limit=${PAGE_SIZE}&offset=${offset}`);
        const results = await Promise.all(list.results.map(p => fetchJSON(p.url)));

        const filtered = activeTypeFilter
            ? results.filter(p => getTypes(p).includes(activeTypeFilter))
            : results;

        if (replace) clearCards();

        if (filtered.length === 0 && replace) {
            cardContainer.innerHTML = '<div class="empty-state"><p>Nenhum Pokémon encontrado.</p></div>';
        } else {
            appendCards(filtered);
        }

        currentOffset = offset + PAGE_SIZE;
    } catch {
        showToast('Erro ao carregar os Pokémon.', true);
        if (replace) clearCards();
    } finally {
        isLoading = false;
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = 'Carregar mais';
    }
}

// ==============================
// FILTER CHIPS
// ==============================
function buildFilterChips() {
    const section = document.getElementById('filter-section');
    if (!section) return;

    section.innerHTML = `<span class="filter-label">Tipo:</span>`;

    const allChip = document.createElement('button');
    allChip.className = 'filter-chip active';
    allChip.textContent = 'Todos';
    allChip.addEventListener('click', () => applyFilter(null, allChip));
    section.appendChild(allChip);

    FILTER_TYPES.forEach(type => {
        const chip = document.createElement('button');
        chip.className = 'filter-chip';
        chip.textContent = type;
        chip.style.borderColor = TYPE_COLORS[type] + '60';
        chip.addEventListener('click', () => applyFilter(type, chip));
        section.appendChild(chip);
    });
}

function applyFilter(type, clickedChip) {
    activeTypeFilter = type;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    clickedChip.classList.add('active');
    loadPage(0, true);
}

// ==============================
// SEARCH
// ==============================
let debounceTimer;

searchForm.addEventListener('submit', async e => {
    e.preventDefault();
    const query = searchInput.value.trim().toLowerCase();
    if (!query) { showToast('Digite o nome ou número de um Pokémon.'); return; }

    try {
        const data = await fetchPokemon(query);
        openModal(data);
        activeTypeFilter = null;
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        document.querySelector('.filter-chip')?.classList.add('active');
        currentOffset = data.id - 1;
        await loadPage(data.id - 1, true);
    } catch {
        showToast('Pokémon não encontrado.', true);
    }
});

searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
        const query = searchInput.value.trim().toLowerCase();
        if (!query || query.length < 2) return;
        try {
            const data = await fetchPokemon(query);
            openModal(data);
        } catch { /* silently ignore */ }
    }, 600);
});

// ==============================
// MODAL
// ==============================
function openModal(data) {
    modalCard.innerHTML = '';
    buildModalCard(data);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
}

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function buildModalCard(data) {
    const types     = getTypes(data);
    const mainColor = TYPE_COLORS[types[0]] ?? '#333';
    const abilities = data.abilities.map(a => a.ability.name);

    const wrapper = document.createElement('div');
    wrapper.className = 'modal-pokemon-card';

    // Front
    const front = document.createElement('div');
    front.className = 'modal-card-front';
    front.style.background = `linear-gradient(145deg, ${mainColor}cc, ${mainColor}88)`;

    front.innerHTML = `
        <div class="modal-card-header">
            <h2 class="name">${fmt.name(data.name)}</h2>
            <span class="number">${fmt.number(data.id)}</span>
        </div>
        <img class="modal-card-img" src="${getImage(data)}" alt="${fmt.name(data.name)}">
        <div class="modal-card-types">${buildTypeBadges(types)}</div>
    `;

    const verBtn = document.createElement('button');
    verBtn.className = 'modal-btn';
    verBtn.textContent = 'Ver informações →';
    front.appendChild(verBtn);

    // Back
    const back = document.createElement('div');
    back.className = 'modal-card-back';
    back.innerHTML = `
        <p class="section-label">Informações</p>
        <p><strong>Altura:</strong> ${fmt.height(data.height)}</p>
        <p><strong>Peso:</strong> ${fmt.weight(data.weight)}</p>
        <h4>Habilidades</h4>
        <ul>${abilities.map(a => `<li>${fmt.text(a)}</li>`).join('')}</ul>
        <div class="modal-actions">
            <a href="pokemon.html?id=${data.id}" class="details-link">Página completa ↗</a>
        </div>
    `;

    const voltarBtn = document.createElement('button');
    voltarBtn.className = 'modal-btn';
    voltarBtn.textContent = '← Voltar';
    back.appendChild(voltarBtn);

    verBtn.addEventListener('click', () => {
        front.classList.add('hidden');
        back.classList.add('active');
    });

    voltarBtn.addEventListener('click', () => {
        back.classList.remove('active');
        front.classList.remove('hidden');
    });

    wrapper.appendChild(front);
    wrapper.appendChild(back);
    modalCard.appendChild(wrapper);
}

// ==============================
// SCROLL / BACK TO TOP
// ==============================
window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('hidden', window.scrollY <= 300);
}, { passive: true });

backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ==============================
// RESET
// ==============================
resetListBtn.addEventListener('click', () => {
    closeModal();
    searchInput.value = '';
    activeTypeFilter = null;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    document.querySelector('.filter-chip')?.classList.add('active');
    loadPage(0, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ==============================
// LOAD MORE
// ==============================
loadMoreBtn.addEventListener('click', () => loadPage(currentOffset, false));

// ==============================
// INIT
// ==============================
buildFilterChips();
loadPage(0, true);
