function renderTierList() {
    const heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];

    // Clear previous containers
    const containers = {
        "S+": document.getElementById("container-S-plus"),
        "S": document.getElementById("container-S"),
        "A": document.getElementById("container-A"),
        "B": document.getElementById("container-B"),
        "C": document.getElementById("container-C"), 
        "D": document.getElementById("container-D")  
    };
    
    // Initialize all rows as empty text fields first
    Object.values(containers).forEach(c => { if(c) c.innerHTML = ""; });

    // Loop through database and append tiny hero chip blocks into rows matching their tags
    heroes.forEach(hero => {
        const targetContainer = containers[hero.tier || "A"];
        
        if (targetContainer) {
            // Create a small visual hero chip link card
            const heroChip = document.createElement("a");
            heroChip.className = "tier-hero-chip";
            
            // CHANGED: Forwards you straight to the hero's specific card anchor container
            heroChip.href = `index.html#hero-${hero.id}`; 
            
            heroChip.innerHTML = `
                <div class="chip-name">${hero.name}</div>
                <div class="chip-role">${hero.role}</div>
            `;
            
            targetContainer.appendChild(heroChip);
        }
    });

    // Final pass: Check if any container remained totally untouched, insert explicit empty labels
    Object.keys(containers).forEach(tierKey => {
        if (containers[tierKey] && containers[tierKey].children.length === 0) {
            containers[tierKey].innerHTML = `<span class="tier-empty-text">No heroes in ${tierKey} Tier.</span>`;
        }
    });
}

// Fire calculation loop automatically on asset load
document.addEventListener("DOMContentLoaded", renderTierList);