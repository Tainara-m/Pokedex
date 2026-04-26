'use strict';

// ==============================
// INIT
// ==============================
const params        = new URLSearchParams(window.location.search);
const pokemonId     = params.get('id');
const detailsEl     = document.getElementById('pokemon-details');

if (!pokemonId) {
    detailsEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:2rem">Nenhum Pokémon selecionado.</p>';
    throw new Error('ID não informado');
}

// ==============================
// CACHE
// ==============================
const cache = new Map();

async function fetchJSON(url) {
    if (cache.has(url)) return cache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(url, data);
    return data;
}

// ==============================
// TYPE COLORS
// ==============================
const TYPE_COLORS = {
    grass: '#5a9e3a', poison: '#8b3a9e', fire: '#d4622a', water: '#3a6bd4',
    electric: '#c9a800', bug: '#7a8e10', normal: '#6a6a50', flying: '#7a60d4',
    ground: '#c99a30', psychic: '#d43060', rock: '#8e7a10', steel: '#8e8ea8',
    ice: '#5ab8b8', ghost: '#4a3a7a', dragon: '#4a1ad4', dark: '#4a3830',
    fairy: '#c04a8e', fighting: '#8e1c1c'
};

// ==============================
// FORMATTERS
// ==============================
const STAT_LABELS = {
    hp: 'HP', attack: 'Attack', defense: 'Defense',
    'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Speed'
};

const fmt = {
    name:   n => n.charAt(0).toUpperCase() + n.slice(1),
    number: id => '#' + String(id).padStart(3, '0'),
    height: h => (h / 10).toFixed(1) + ' m',
    weight: w => (w / 10).toFixed(1) + ' kg',
    text:   t => t.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' '),
    stat:   s => STAT_LABELS[s] ?? s,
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
// STAT BAR
// ==============================
function buildStats(stats) {
    return stats.map(({ stat, base_stat }) => {
        const pct = Math.round((Math.min(base_stat, 180) / 180) * 100);
        return `
            <div class="stat-item">
                <div class="stat-top">
                    <span class="stat-name">${fmt.stat(stat.name)}</span>
                    <span class="stat-value">${base_stat}</span>
                </div>
                <div class="stat-bar">
                    <div class="stat-fill" style="width:${pct}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

// ==============================
// EVOLUTION CHAIN
// ==============================
function extractEvolutionNames(chain) {
    const names = [];
    let node = chain;
    while (node) {
        names.push(node.species.name);
        node = node.evolves_to[0] ?? null;
    }
    return names;
}

function buildEvolutionCard(data) {
    const name  = fmt.name(data.name);
    const num   = fmt.number(data.id);
    const img   = getImage(data);
    return `
        <a href="pokemon.html?id=${data.id}" class="evolution-card">
            <span class="evolution-number">${num}</span>
            <img src="${img}" alt="${name}" class="evolution-img" loading="lazy">
            <span class="evolution-name">${name}</span>
        </a>
    `;
}

// ==============================
// RENDER DETAILS
// ==============================
async function renderDetails() {
    // Skeleton while loading
    detailsEl.innerHTML = `
        <div class="details-card" style="min-height:500px">
            <div class="skeleton-line" style="height:32px;width:55%;border-radius:8px"></div>
            <div class="skeleton-line" style="height:200px;width:200px;border-radius:50%;margin:0 auto"></div>
            <div class="skeleton-line" style="height:16px;width:80%;margin:0 auto;border-radius:8px"></div>
        </div>
    `;

    const data    = await fetchJSON(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`);
    const types   = getTypes(data);
    const mainColor = TYPE_COLORS[types[0]] ?? '#333';

    const abilities = data.abilities.map(a => a.ability.name);
    const typeBadges = types.map(t =>
        `<span style="background:${TYPE_COLORS[t] ?? '#555'}aa">${t}</span>`
    ).join('');

    detailsEl.innerHTML = `
        <article class="details-card">
            <a href="index.html" class="back-link">← Voltar à Pokédex</a>

            <div class="details-header">
                <h2>${fmt.name(data.name)}</h2>
                <p>${fmt.number(data.id)}</p>
            </div>

            <img
                src="${getImage(data)}"
                alt="${fmt.name(data.name)}"
                class="details-img"
                style="filter:drop-shadow(0 16px 32px ${mainColor}66)"
            >

            <div class="details-types">${typeBadges}</div>

            <div class="details-info">
                <div class="info-box">
                    <div class="info-label">Altura</div>
                    <div class="info-value">${fmt.height(data.height)}</div>
                </div>
                <div class="info-box">
                    <div class="info-label">Peso</div>
                    <div class="info-value">${fmt.weight(data.weight)}</div>
                </div>
            </div>

            <div class="details-abilities">
                <p class="section-label">Habilidades</p>
                <ul>${abilities.map(a => `<li>${fmt.text(a)}</li>`).join('')}</ul>
            </div>

            <div class="details-stats">
                <p class="section-label">Stats base</p>
                ${buildStats(data.stats)}
            </div>

            <div class="details-evolutions">
                <p class="section-label">Cadeia de evolução</p>
                <div id="evolution-chain">Carregando…</div>
            </div>
        </article>
    `;

    // Fetch evolutions in parallel
    try {
        const speciesData  = await fetchJSON(data.species.url);
        const evoData      = await fetchJSON(speciesData.evolution_chain.url);
        const names        = extractEvolutionNames(evoData.chain);
        const evolutions   = await Promise.all(names.map(n => fetchJSON(`https://pokeapi.co/api/v2/pokemon/${n}`)));

        const chainEl = document.getElementById('evolution-chain');
        if (!chainEl) return;

        if (evolutions.length <= 1) {
            chainEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem">Não possui evoluções.</p>';
            return;
        }

        chainEl.style.display = 'flex';
        chainEl.style.flexWrap = 'wrap';
        chainEl.style.alignItems = 'center';
        chainEl.style.gap = '0.5rem';

        chainEl.innerHTML = evolutions.map((evo, i) =>
            (i > 0 ? '<span class="evolution-arrow">→</span>' : '') + buildEvolutionCard(evo)
        ).join('');
    } catch {
        const chainEl = document.getElementById('evolution-chain');
        if (chainEl) chainEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem">Não foi possível carregar as evoluções.</p>';
    }
}

// ==============================
// BOOT
// ==============================
renderDetails().catch(() => {
    detailsEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:2rem">Pokémon não encontrado.</p>';
});
