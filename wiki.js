// UPDATED CORE ENGINE: Now tracks both role and lane properties together
function loadHeroes() {
    const heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];
    const container = document.getElementById('heroContainer');
    
    if (!container) return; 
    container.innerHTML = ""; 

    // Capture the current selected state configurations from BOTH button panels
    const activeRoleButton = document.querySelector('.filter-btn.active');
    const activeLaneButton = document.querySelector('.lane-filter-btn.active');

    const roleFilter = activeRoleButton ? activeRoleButton.getAttribute('data-role') : "All";
    const laneFilter = activeLaneButton ? activeLaneButton.getAttribute('data-lane') : "All";

    // 1. DUAL CROSS-FILTERING INPUT PROCESSING
    const filteredHeroes = heroes.filter(hero => {
        // Evaluate Role match (checks both primary and secondary assignments)
        const matchesRole = (roleFilter === "All") || 
                            (hero.role === roleFilter) || 
                            (hero.secondaryRole === roleFilter);
        
        // Evaluate Lane match
        const heroLaneValue = hero.lane || "Gold Lane";
        const matchesLane = (laneFilter === "All") || (heroLaneValue === laneFilter);

        // Hero must satisfy BOTH layout requirements to remain visible
        return matchesRole && matchesLane;
    });

    // 2. AUTOMATIC MATRIX SORTING: Tier Order Priority Matrix followed by Alphabetical A-Z
    const tierPriority = { "S+": 1, "S": 2, "A": 3, "B": 4, "C": 5, "D": 6 };

    filteredHeroes.sort((heroA, heroB) => {
        const tierA = tierPriority[heroA.tier] || 3; 
        const tierB = tierPriority[heroB.tier] || 3;

        if (tierA !== tierB) {
            return tierA - tierB;
        }
        return heroA.name.localeCompare(heroB.name);
    });

    // 3. Render State Check
    if (filteredHeroes.length === 0) {
        container.innerHTML = `<div class="no-data">
            <p>No heroes found matching the selected filtering combinations.</p>
        </div>`;
        return;
    }

    // 4. Render only the filtered list
    filteredHeroes.forEach(hero => {
        const card = document.createElement('div');
        card.className = 'card';
        
        // NEW: Assigns the anchor hook matching the tier list redirection link
        card.id = `hero-${hero.id}`;
        
        let itemsHTML = '';
        hero.items.forEach(item => {
            if(item && item.trim() !== "") {
                itemsHTML += `<li>${item}</li>`;
            }
        });

        let secondaryRoleHTML = "";
        if (hero.secondaryRole && hero.secondaryRole.trim() !== "") {
            secondaryRoleHTML = `<span class="role-badge secondary-badge">${hero.secondaryRole}</span>`;
        }

        // Map Lane Badge Generation
        const laneValue = hero.lane || "Gold Lane";
        const laneClass = laneValue.toLowerCase().replace(" ", "-");
        const laneBadgeHTML = `<span class="lane-badge lane-${laneClass}">${laneValue}</span>`;

        let tierClass = "b-color"; 
        if (hero.tier === "S+") tierClass = "s-plus-color";
        else if (hero.tier === "S") tierClass = "s-color";
        else if (hero.tier === "A") tierClass = "a-color";
        else if (hero.tier === "C") tierClass = "c-color"; 
        else if (hero.tier === "D") tierClass = "d-color"; 

        card.innerHTML = `
            <div class="hero-main-content">
                <div class="hero-info-section">
                    <div class="hero-identity-column">
                        <h3>${hero.name}</h3>
                        <div class="badge-row">
                            <span class="role-badge">${hero.role}</span>
                            ${secondaryRoleHTML}
                            ${laneBadgeHTML}
                        </div>
                    </div>
                    
                    <div class="card-actions">
                        <span class="mini-tier-badge ${tierClass}">${hero.tier || "A"}</span>
                    </div>
                </div>
                
                <div class="hero-build-details">
                    <div class="build-section equipment-section">
                        <div class="section-title">Core Equipment Path</div>
                        <ul class="item-list">${itemsHTML}</ul>
                    </div>
                    
                    <div class="build-section spell-section">
                        <div class="section-title">Battle Spell</div>
                        <p class="meta-text">${hero.spell}</p>
                    </div>
                    
                    <div class="build-section emblem-section">
                        <div class="section-title">Emblem Setup</div>
                        <div class="meta-text emblem-grid">
                            <div><span class="lbl">Base:</span> ${hero.emblemBase || "Not Set"}</div>
                            <div><span class="lbl">T1:</span> ${hero.emblemTier1 || "Not Set"}</div>
                            <div><span class="lbl">T2:</span> ${hero.emblemTier2 || "Not Set"}</div>
                            <div><span class="lbl">Core:</span> ${hero.emblemTier3 || "Not Set"}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const actionsContainer = card.querySelector('.card-actions');

        const editBtn = document.createElement('a');
        editBtn.className = 'btn-edit';
        editBtn.href = `admin.html?edit=${hero.id}`;
        editBtn.innerText = "Edit";

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerText = "Delete";
        
        deleteBtn.addEventListener('click', function() {
            if (confirm(`Are you sure you want to completely remove ${hero.name}?`)) {
                let currentHeroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];
                currentHeroes = currentHeroes.filter(h => h.id !== hero.id);
                localStorage.setItem('mlbbHeroes', JSON.stringify(currentHeroes));
                loadHeroes(); 
            }
        });

        actionsContainer.appendChild(editBtn);
        actionsContainer.appendChild(deleteBtn);
        container.appendChild(card);
    });
}

// SET UP DUAL CLICK LISTENERS ON COMPLETION OF THE DOM WINDOW
document.addEventListener("DOMContentLoaded", function() {
    const roleButtons = document.querySelectorAll(".filter-btn");
    const laneButtons = document.querySelectorAll(".lane-filter-btn");

    // Click behavior configurations for the Roles Bar
    roleButtons.forEach(button => {
        button.addEventListener("click", function() {
            document.querySelector(".filter-btn.active").classList.remove("active");
            this.classList.add("active");
            loadHeroes(); // Execution engine cross-analyzes state values
        });
    });

    // NEW: Click behavior configurations for the Lanes Bar
    laneButtons.forEach(button => {
        button.addEventListener("click", function() {
            document.querySelector(".lane-filter-btn.active").classList.remove("active");
            this.classList.add("active");
            loadHeroes(); // Execution engine cross-analyzes state values
        });
    });

    // FIX: Safely trigger default load engine loop ONLY after DOM parsing tree is complete
    loadHeroes("All");

    // NEW: Check if arriving via an anchor target link from another page canvas
    if (window.location.hash) {
        // Wrap in a short timeout to let the browser safely render grid positions first
        setTimeout(() => {
            const targetedCard = document.querySelector(window.location.hash);
            if (targetedCard) {
                targetedCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 150);
    }
});