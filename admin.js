// ==========================================
// 1. DYNAMIC DROPDOWN GENERATORS
// ==========================================
function populateItemDropdowns() {
    // Loop through all 6 item slots
    for (let i = 1; i <= 6; i++) {
        const dropdown = document.getElementById(`item${i}`);
        if (!dropdown) continue; 

        // Clear out any placeholder options first
        dropdown.innerHTML = '<option value="">Select Equipment Item</option>';

        // Iterate through each category key inside our new object
        Object.keys(MLBB_ITEMS).forEach(category => {
            // Create the HTML group element wrapper
            const optGroup = document.createElement('optgroup');
            optGroup.label = `── ${category.toUpperCase()} ITEMS ──`;

            // Loop through the items inside that specific category array
            MLBB_ITEMS[category].forEach(itemName => {
                const option = document.createElement('option');
                option.value = itemName;
                option.innerText = itemName;
                optGroup.appendChild(option);
            });

            // Append the entire grouped bundle into the select element block
            dropdown.appendChild(optGroup);
        });
    }
}

function populateSpellDropdown() {
    const spellDropdown = document.getElementById('battleSpell');
    if (!spellDropdown) return;

    // Retain the default placeholder option
    spellDropdown.innerHTML = '<option value="">Select Battle Spell</option>';

    // Loop through the spell array and create option nodes
    MLBB_SPELLS.forEach(spellName => {
        const option = document.createElement('option');
        option.value = spellName;
        option.innerText = spellName;
        spellDropdown.appendChild(option);
    });
}

function populateEmblemDropdowns() {
    const basesDropdown = document.getElementById("emblemBase");
    const t1Dropdown = document.getElementById("emblemTier1");
    const t2Dropdown = document.getElementById("emblemTier2");
    const t3Dropdown = document.getElementById("emblemTier3");

    // FIX: Clear existing items first to prevent duplicate stacking bugs
    if (basesDropdown) {
        basesDropdown.innerHTML = '<option value="">Select Base Emblem</option>';
        MLBB_EMBLEMS.bases.forEach(b => basesDropdown.appendChild(new Option(b, b)));
    }
    if (t1Dropdown) {
        t1Dropdown.innerHTML = '<option value="">Select Tier 1 Talent</option>';
        MLBB_EMBLEMS.tier1.forEach(t => t1Dropdown.appendChild(new Option(t, t)));
    }
    if (t2Dropdown) {
        t2Dropdown.innerHTML = '<option value="">Select Tier 2 Talent</option>';
        MLBB_EMBLEMS.tier2.forEach(t => t2Dropdown.appendChild(new Option(t, t)));
    }
    if (t3Dropdown) {
        t3Dropdown.innerHTML = '<option value="">Select Tier 3 Core Talent</option>';
        MLBB_EMBLEMS.tier3.forEach(t => t3Dropdown.appendChild(new Option(t, t)));
    }
}

// ==========================================
// 2. UNIFIED SYSTEM INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    populateItemDropdowns();
    populateSpellDropdown();
    populateEmblemDropdowns(); // All rendering triggers fire sequentially in order
    checkEditMode();           // Map existing data variables backward only after options exist
});

// ==========================================
// 3. EDIT MODE CONTROLLER
// ==========================================
function checkEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const editTargetId = urlParams.get('edit');

    if (editTargetId) {
        document.getElementById('formTitle').innerText = "Edit Hero Build Info";
        document.getElementById('submitBtn').innerText = "Update Hero Data";
        document.getElementById('editHeroId').value = editTargetId;

        const heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];
        const targetHero = heroes.find(h => h.id === editTargetId);

        if (targetHero) {
            document.getElementById('heroName').value = targetHero.name;
            document.getElementById('heroRole').value = targetHero.role;
            document.getElementById('heroSecondaryRole').value = targetHero.secondaryRole || "";
            document.getElementById('heroLane').value = targetHero.lane || "Gold Lane";
            document.getElementById('heroTier').value = targetHero.tier || "A";
            document.getElementById('battleSpell').value = targetHero.spell || "";
            
            // Map structured talents safely back into position if they exist
            document.getElementById('emblemBase').value = targetHero.emblemBase || "";
            document.getElementById('emblemTier1').value = targetHero.emblemTier1 || "";
            document.getElementById('emblemTier2').value = targetHero.emblemTier2 || "";
            document.getElementById('emblemTier3').value = targetHero.emblemTier3 || "";
            
            for (let i = 0; i < 6; i++) {
                const selectElement = document.getElementById(`item${i+1}`);
                if (selectElement) {
                    selectElement.value = targetHero.items[i] || "";
                }
            }
        }
    }
}

// ==========================================
// 4. FORM SUBMISSION HANDLER
// ==========================================
document.getElementById('heroForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const editId = document.getElementById('editHeroId').value;
    let heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];

    const heroData = {
        name: document.getElementById('heroName').value,
        role: document.getElementById('heroRole').value,
        secondaryRole: document.getElementById('heroSecondaryRole').value,
        lane: document.getElementById('heroLane').value,
        tier: document.getElementById('heroTier').value,
        items: [
            document.getElementById('item1').value,
            document.getElementById('item2').value,
            document.getElementById('item3').value,
            document.getElementById('item4').value,
            document.getElementById('item5').value,
            document.getElementById('item6').value
        ],
        spell: document.getElementById('battleSpell').value,
        
        // Save fields individually
        emblemBase: document.getElementById('emblemBase').value,
        emblemTier1: document.getElementById('emblemTier1').value,
        emblemTier2: document.getElementById('emblemTier2').value,
        emblemTier3: document.getElementById('emblemTier3').value
    };

    if (editId) {
        heroData.id = editId; 
        heroes = heroes.map(h => h.id === editId ? heroData : h);
        localStorage.setItem('mlbbHeroes', JSON.stringify(heroes));
        alert("Changes saved successfully!");
        window.location.href = "index.html"; 
    } else {
        heroData.id = 'hero_' + Date.now();
        heroes.push(heroData);
        localStorage.setItem('mlbbHeroes', JSON.stringify(heroes));
        alert(heroData.name + " data saved locally!");
        document.getElementById('heroForm').reset();
    }
});