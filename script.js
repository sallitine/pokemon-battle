document.addEventListener("DOMContentLoaded", () => {
    const battleForm = document.getElementById("battle-form");
    const pokemon1Input = document.getElementById("pokemon1");
    const pokemon2Input = document.getElementById("pokemon2");
    const messageArea = document.getElementById("message-area");
    const battleCountSpan = document.getElementById("battle-count");
    const clearAllBtn = document.getElementById("clear-all-btn");
    const battleLog = document.getElementById("battle-log");

    let totalBattles = 0;

    function updateBattleCount() {
        battleCountSpan.textContent = `${totalBattles} ${totalBattles === 1 ? 'battle' : 'battles'}`;
    }

    battleForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const rawName1 = pokemon1Input.value;
        const rawName2 = pokemon2Input.value;

        const name1 = rawName1.trim().toLowerCase();
        const name2 = rawName2.trim().toLowerCase();

        //Input validation
        if (!name1 || !name2) {
            messageArea.textContent = "Either input is empty or only spaces.";
            return;
        }

        //Both pokemons are the same name
        if (name1 === name2) {
            messageArea.textContent = "The two names are the same.";
            return;
        }

        //Empties inputs for all else
        pokemon1Input.value = "";
        pokemon2Input.value = "";

        try {
            // Initiate fetch requests concurrently
            const p1Promise = fetch("https://pokeapi.co/api/v2/pokemon/" + name1);
            const p2Promise = fetch("https://pokeapi.co/api/v2/pokemon/" + name2);

            const [res1, res2] = await Promise.all([p1Promise, p2Promise]);

            //Errors
            if (!res1.ok && !res2.ok) {
                messageArea.textContent = `No Pokemon named ${rawName1.trim()} or ${rawName2.trim()}.`;
                return;
            }
            if (!res1.ok) {
                messageArea.textContent = `No Pokemon named ${rawName1.trim()}.`;
                return;
            }
            if (!res2.ok) {
                messageArea.textContent = `No Pokemon named ${rawName2.trim()}.`;
                return;
            }

            //Parse if both datas are good
            const data1 = await res1.json();
            const data2 = await res2.json();

            //Update battlelog if successful
            messageArea.textContent = "";
            createBattleCard(data1, data2);

        } catch (error) {
            //Network problems
            messageArea.textContent = "PokeAPI couldn't be reached.";
        }
    });

    function createBattleCard(pkmn1, pkmn2) {
        //Base stats
        const totalStats1 = pkmn1.stats.reduce((sum, s) => sum + s.base_stat, 0);
        const totalStats2 = pkmn2.stats.reduce((sum, s) => sum + s.base_stat, 0);

        //Map types arrays
        const types1 = pkmn1.types.map(t => t.type.name).join(", ");
        const types2 = pkmn2.types.map(t => t.type.name).join(", ");

        //DOM elements
        const card = document.createElement("div");
        card.className = "battle-card";

        const title = document.createElement("div");
        title.className = "battle-result-title";

        if (totalStats1 > totalStats2) {
            title.textContent = `${pkmn1.name} wins!`;
        } else if (totalStats2 > totalStats1) {
            title.textContent = `${pkmn2.name} wins!`;
        } else {
            title.textContent = "It's a tie!";
        }
        card.appendChild(title);

        const teamsContainer = document.createElement("div");
        teamsContainer.className = "battle-teams";

        //Pokemon Display Column
        function buildPokemonDisplay(pkmn, typesStr, totalStats, isWinner) {
            const displayDiv = document.createElement("div");
            displayDiv.className = "pokemon-display";

            const img = document.createElement("img");
            img.className = "pokemon-sprite";
            img.setAttribute("src", pkmn.sprites.front_default || "");
            img.setAttribute("alt", pkmn.name);
            displayDiv.appendChild(img);

            const infoDiv = document.createElement("div");
            infoDiv.className = "pokemon-info";

            const nameElement = document.createElement("div");
            nameElement.className = "pokemon-name";
            nameElement.textContent = pkmn.name;
            if (isWinner) {
                nameElement.style.color = "green";
            }
            infoDiv.appendChild(nameElement);

            const typesElement = document.createElement("div");
            typesElement.textContent = typesStr;
            infoDiv.appendChild(typesElement);

            const statsElement = document.createElement("div");
            statsElement.textContent = `Total stats: ${totalStats}`;
            infoDiv.appendChild(statsElement);

            displayDiv.appendChild(infoDiv);
            return displayDiv;
        }

        const p1Winner = totalStats1 > totalStats2;
        const p2Winner = totalStats2 > totalStats1;

        const leftDisplay = buildPokemonDisplay(pkmn1, types1, totalStats1, p1Winner);
        const rightDisplay = buildPokemonDisplay(pkmn2, types2, totalStats2, p2Winner);

        teamsContainer.appendChild(leftDisplay);
        teamsContainer.appendChild(rightDisplay);
        card.appendChild(teamsContainer);

        //Remove button
        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-btn";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
            card.remove();
            totalBattles--;
            updateBattleCount();
        });
        card.appendChild(removeBtn);

        // Append to layout and increment counters
        battleLog.appendChild(card);
        totalBattles++;
        updateBattleCount();
    }

    clearAllBtn.addEventListener("click", () => {
        battleLog.textContent = "";
        messageArea.textContent = "";
        totalBattles = 0;
        updateBattleCount();
    });
});
