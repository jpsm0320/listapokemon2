document.addEventListener('DOMContentLoaded', () => {

    const searchButton = document.getElementById('search-button');
    const pokemonInput = document.getElementById('pokemon-input');
    const pokemonInfoDiv = document.getElementById('pokemon-info');
    const historyList = document.getElementById('history-list');

    // LISTA E PAGINAÇÃO
    const pokemonListDiv = document.getElementById("pokemon-list");
    const loadMoreBtn = document.getElementById("load-more");
    let offset = 0;       
    const limit = 150;   

    // HISTÓRICO (Limpa ao recarregar a página)
    const searchHistory = [];

    // ------------------------------------------
    // BUSCA POR NOME OU ID
    // ------------------------------------------
    searchButton.addEventListener('click', () => {
        const pokemonNameOrId = pokemonInput.value.toLowerCase().trim();
        
        if (pokemonNameOrId) {
            fetchPokemon(pokemonNameOrId);
        } else {
            pokemonInfoDiv.innerHTML = '<p>Por favor, digite o nome ou ID do Pokémon.</p>';
        }
    });

    async function fetchPokemon(query) {

        pokemonInfoDiv.innerHTML = '<p>Carregando...</p>';
        
        try {
            const apiUrl = `https://pokeapi.co/api/v2/pokemon/${query}`;
            const response = await fetch(apiUrl);

            if (!response.ok) throw new Error('Pokémon não encontrado!');

            const data = await response.json();

            // ADICIONAR AO HISTÓRICO
            addToHistory(data.name);

            displayPokemon(data);

        } catch (error) {
            pokemonInfoDiv.innerHTML = `<p class="text-danger">Erro: ${error.message}</p>`;
        }
    }

    // Exibir dados do Pokémon
    function displayPokemon(pokemon) {
        const types = pokemon.types
            .map(t => t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1))
            .join(', ');

        pokemonInfoDiv.innerHTML = `
            <h2 class="text-primary text-center text-capitalize">${pokemon.name} (#${pokemon.id})</h2>
            <img src="${pokemon.sprites.front_default}" class="d-block mx-auto" alt="${pokemon.name}">
            <p><strong>Tipo(s):</strong> ${types}</p>
            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
        `;
    }

    // ------------------------------------------
    // HISTÓRICO
    // ------------------------------------------

    function addToHistory(name) {
        if (!searchHistory.includes(name)) {
            searchHistory.push(name);
        }
        displayHistory();
    }

    function displayHistory() {
        historyList.innerHTML = "";

        searchHistory.forEach(pokemonName => {
            const li = document.createElement("li");
            li.className = "list-group-item list-group-item-action text-capitalize";
            li.style.cursor = "pointer";
            li.textContent = pokemonName;

            // CLICAR REFAZ A BUSCA
            li.addEventListener("click", () => {
                fetchPokemon(pokemonName.toLowerCase());
            });

            historyList.appendChild(li);
        });
    }

    // ------------------------------------------
    // LISTA DE POKÉMON (PRIMEIROS 150 + PAGINAÇÃO)
    // ------------------------------------------

    async function fetchPokemonList() {
        try {
            const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;
            const response = await fetch(url);

            if (!response.ok) throw new Error("Erro ao carregar lista!");

            const data = await response.json();
            displayPokemonList(data.results);

        } catch (error) {
            console.error(error);
        }
    }

    // Criar cards dos Pokémons
    function displayPokemonList(list) {
        list.forEach((pokemon, index) => {
            const pokemonId = offset + index + 1;

            const col = document.createElement("div");
            col.className = "col-6 col-md-4 col-lg-3";

            col.innerHTML = `
                <div class="card poke-card p-2 text-center" data-id="${pokemonId}">
                    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png"
                        class="card-img-top mx-auto"
                        style="width: 120px;">
                    <div class="card-body p-1">
                        <h6 class="card-title text-capitalize">${pokemon.name}</h6>
                    </div>
                </div>
            `;

            // Clicar em um card → exibir detalhes no painel principal
            col.querySelector(".poke-card").addEventListener("click", () => {
                fetchPokemon(pokemonId);
                window.scrollTo({ top: 0, behavior: "smooth" });
            });

            pokemonListDiv.appendChild(col);
        });
    }

    // Botão "Carregar Mais"
    loadMoreBtn.addEventListener("click", () => {
        offset += limit; 
        fetchPokemonList();
    });

    // Carregar os primeiros 150 automaticamente
    fetchPokemonList();

});
