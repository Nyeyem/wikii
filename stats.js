document.addEventListener("DOMContentLoaded", function() {
    const heroSelect = document.getElementById('matchHeroSelect');
    const matchForm = document.getElementById('matchForm');
    const tableBody = document.getElementById('metricsTableBody');
    const resetBtn = document.getElementById('resetStatsBtn');
    const historyFeed = document.getElementById('recentHistoryFeed');
    
    // Data Transfer DOM Handles
    const transferArea = document.getElementById('dataTransferArea');
    const generateBtn = document.getElementById('generateCodeBtn');
    const importBtn = document.getElementById('importCodeBtn');

    // State Tracking Setup Configuration Variables
    let currentSortField = 'matches'; 
    let isSortAscending = false;      

    // Utility: Converts a raw Unix timestamp into a readable human format
    function formatTimeAgo(timestamp) {
        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    // 1. Populate Form Selection Dropdown using existing hero wiki database
    function initHeroDropdown() {
        if (!heroSelect) return;
        
        const heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];
        heroSelect.innerHTML = '<option value="">Select Hero</option>';
        
        if(heroes.length === 0) {
            heroSelect.innerHTML = '<option value="">No heroes found! Go to admin form.</option>';
            return;
        }

        const sortedHeroes = [...heroes].sort((a,b) => a.name.localeCompare(b.name));
        sortedHeroes.forEach(hero => {
            const option = document.createElement('option');
            option.value = hero.name;
            option.innerText = `${hero.name} (${hero.role})`;
            heroSelect.appendChild(option);
        });
    }

    // 2. Renders the chronological game timeline feed
    function renderRecentHistoryTimeline() {
        if (!historyFeed) return;
        historyFeed.innerHTML = "";

        const currentMatchHistory = JSON.parse(localStorage.getItem('mlbbMatchHistory')) || [];

        if (currentMatchHistory.length === 0) {
            historyFeed.innerHTML = `<div style="color: #475569; font-style: italic; font-size: 12px; padding: 10px 0;">No games logged yet.</div>`;
            return;
        }

        const timelineLogs = [...currentMatchHistory].reverse().slice(0, 5);

        timelineLogs.forEach(match => {
            const row = document.createElement('div');
            row.style.display = "flex";
            row.style.alignItems = "center";
            row.style.justifyContent = "space-between";
            row.style.background = "#0b0e14";
            row.style.border = "1px solid #1c2638";
            row.style.padding = "10px 12px";
            row.style.borderRadius = "4px";
            row.style.fontSize = "12px";

            const outcomeColor = match.outcome === "WIN" ? "#2ed573" : "#ff4757";

            row.innerHTML = `
                <div style="display: flex; flex-direction: column; gap: 2px;">
                    <span style="font-weight: 700; color: #ffffff;">${match.heroName}</span>
                    <span style="font-size: 10px; color: #475569; font-weight: 600;">${formatTimeAgo(match.timestamp)}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="color: ${outcomeColor}; font-weight: 800; font-size: 11px; letter-spacing: 0.5px;">${match.outcome}</span>
                    <button class="delete-match-btn" data-id="${match.timestamp}" style="background: transparent; border: none; color: #475569; cursor: pointer; font-weight: 700; transition: color 0.2s; padding: 2px 4px; font-size: 11px;">✕</button>
                </div>
            `;

            const crossBtn = row.querySelector('.delete-match-btn');
            crossBtn.addEventListener('mouseenter', () => crossBtn.style.color = '#ef4444');
            crossBtn.addEventListener('mouseleave', () => crossBtn.style.color = '#475569');

            crossBtn.addEventListener('click', function() {
                const targetTimestamp = parseInt(this.getAttribute('data-id'));
                deleteSpecificMatchRecord(targetTimestamp);
            });

            historyFeed.appendChild(row);
        });
    }

    function deleteSpecificMatchRecord(timestampId) {
        let currentHistory = JSON.parse(localStorage.getItem('mlbbMatchHistory')) || [];
        currentHistory = currentHistory.filter(match => match.timestamp !== timestampId);
        localStorage.setItem('mlbbMatchHistory', JSON.stringify(currentHistory));

        calculateAndRenderMetrics();
        renderRecentHistoryTimeline();
    }

    // 3. Math Processing Engine: Compiles statistics and calculates metrics into one master list
    function calculateAndRenderMetrics() {
        if (!tableBody) return;
        tableBody.innerHTML = "";

        const heroes = JSON.parse(localStorage.getItem('mlbbHeroes')) || [];
        const currentMatchHistory = JSON.parse(localStorage.getItem('mlbbMatchHistory')) || [];
        const globalTotalMatches = currentMatchHistory.length;

        let macroWins = 0;
        const roleDistributionMap = {
            "Assassin": 0, "Mage": 0, "Marksman": 0, "Fighter": 0, "Tank": 0, "Support": 0
        };

        if (heroes.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: #475569; font-style: italic;">No heroes found in the database.</td></tr>`;
            return;
        }

        const heroStatsMap = {};
        heroes.forEach(h => {
            heroStatsMap[h.name] = { 
                matches: 0, 
                wins: 0, 
                losses: 0,
                role: h.role || "Unassigned",
                secondaryRole: h.secondaryRole || ""
            };
        });

        currentMatchHistory.forEach(record => {
            if(heroStatsMap[record.heroName]) {
                heroStatsMap[record.heroName].matches++;
                if (record.outcome === "WIN") {
                    heroStatsMap[record.heroName].wins++;
                    macroWins++;
                } else {
                    heroStatsMap[record.heroName].losses++;
                }

                const pRole = heroStatsMap[record.heroName].role;
                const sRole = heroStatsMap[record.heroName].secondaryRole;
                if (roleDistributionMap[pRole] !== undefined) roleDistributionMap[pRole]++;
                if (sRole && roleDistributionMap[sRole] !== undefined) roleDistributionMap[sRole]++;
            }
        });

        const calculatedGlobalWR = globalTotalMatches > 0 ? ((macroWins / globalTotalMatches) * 100).toFixed(1) : "0.0";
        document.getElementById('globalTotalGames').innerHTML = `${globalTotalMatches} <span style="font-size: 13px; color: #8fa3c7; font-weight: 600;">Matches Played</span>`;
        document.getElementById('globalWinRate').innerHTML = `${calculatedGlobalWR}% <span style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase;">Total WR</span>`;
        
        Object.keys(roleDistributionMap).forEach(roleKey => {
            const el = document.getElementById(`countRole${roleKey}`);
            if (el) el.innerText = roleDistributionMap[roleKey];
        });

        let performanceList = Object.keys(heroStatsMap).map(name => {
            const mCount = heroStatsMap[name].matches;
            const wCount = heroStatsMap[name].wins;
            const lCount = heroStatsMap[name].losses;
            const wrNumeric = mCount > 0 ? (wCount / mCount) * 100 : 0;
            const prNumeric = globalTotalMatches > 0 ? (mCount / globalTotalMatches) * 100 : 0;

            let displayRole = heroStatsMap[name].role;
            if (heroStatsMap[name].secondaryRole) {
                displayRole += ` / ${heroStatsMap[name].secondaryRole}`;
            }

            return {
                name: name,
                matches: mCount,
                wins: wCount,
                losses: lCount,
                role: displayRole,
                winRate: wrNumeric,
                pickRate: prNumeric
            };
        });

        performanceList.sort((a, b) => {
            let factorA = a[currentSortField];
            let factorB = b[currentSortField];

            if (typeof factorA === 'string') {
                return isSortAscending ? factorA.localeCompare(factorB) : factorB.localeCompare(factorA);
            } else {
                if (factorA !== factorB) {
                    return isSortAscending ? factorA - factorB : factorB - factorA;
                }
                return a.name.localeCompare(b.name); 
            }
        });

        performanceList.forEach(data => {
            const winRateString = data.winRate.toFixed(1);
            const pickRateString = data.pickRate.toFixed(1);
            const wrColor = data.winRate >= 60 ? '#2ed573' : data.winRate >= 50 ? '#ffffff' : '#ff4757';

            const tr = document.createElement('tr');
            tr.style.borderBottom = "1px solid #161f30";
            
            tr.innerHTML = `
                <td style="padding: 14px 8px 14px 20px; color: #ffffff;">${data.name} <span style="color: #4b5a70; font-size: 11px; font-weight: 500; margin-left: 6px;">[${data.role}]</span></td>
                <td style="padding: 14px 8px; text-align: center; color: #8fa3c7;">${data.matches}</td>
                <td style="padding: 14px 8px; text-align: center; color: #2ed573;">${data.wins}</td>
                <td style="padding: 14px 8px; text-align: center; color: #ff4757;">${data.losses}</td>
                <td style="padding: 14px 8px; text-align: center; font-weight: 800; color: ${wrColor};">${winRateString}%</td>
                <td style="padding: 14px 8px; text-align: center; font-weight: 700; color: #202e47; opacity: 0.3;">—</td>
            `;

            if (data.matches > 0) {
                tr.querySelector('td:last-child').style.opacity = "1";
                tr.querySelector('td:last-child').style.color = "#00f2fe";
                tr.querySelector('td:last-child').innerText = `${pickRateString}%`;
            }

            tableBody.appendChild(tr);
        });
    }

    window.sortMatrix = function(columnKey) {
        if (currentSortField === columnKey) {
            isSortAscending = !isSortAscending; 
        } else {
            currentSortField = columnKey;
            isSortAscending = false; 
        }
        calculateAndRenderMetrics();
    };

    // 4. Form submission handling
    if (matchForm) {
        matchForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const heroName = document.getElementById('matchHeroSelect').value;
            const outcome = document.querySelector('input[name="matchOutcome"]:checked').value;

            if(!heroName) {
                alert("Please select a hero first!");
                return;
            }

            const newRecord = {
                timestamp: Date.now(),
                heroName: heroName,
                outcome: outcome
            };

            const currentHistory = JSON.parse(localStorage.getItem('mlbbMatchHistory')) || [];
            currentHistory.push(newRecord);
            localStorage.setItem('mlbbMatchHistory', JSON.stringify(currentHistory));

            calculateAndRenderMetrics();
            renderRecentHistoryTimeline();
            
            document.getElementById('matchHeroSelect').value = "";
        });
    }

    // 5. Wipe local history dataset
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            if(confirm("Are you sure? This will wipe your history on this device.")) {
                localStorage.removeItem('mlbbMatchHistory');
                calculateAndRenderMetrics();
                renderRecentHistoryTimeline();
            }
        });
    }

    // 6. EXPORT CODE LOGIC
    if (generateBtn) {
        generateBtn.addEventListener('click', function() {
            const currentHistory = localStorage.getItem('mlbbMatchHistory') || "[]";
            // Convert to simple Base64 to make it clean text block instead of scary raw JSON brackets
            const encryptedCode = btoa(unescape(encodeURIComponent(currentHistory)));
            
            transferArea.value = encryptedCode;
            transferArea.select();
            document.execCommand('copy'); // Automatically copies it to device clipboard
            alert("Sync code generated and copied to your clipboard! Share it with your other device.");
        });
    }

    // 7. IMPORT CODE LOGIC
    if (importBtn) {
        importBtn.addEventListener('click', function() {
            const codeInput = transferArea.value.trim();
            if (!codeInput) {
                alert("Please paste your text sync code into the text block first!");
                return;
            }

            try {
                // Decode text string back into standard readable local storage arrays
                const decryptedString = decodeURIComponent(escape(atob(codeInput)));
                const parsedHistory = JSON.parse(decryptedString);

                if (!Array.isArray(parsedHistory)) {
                    alert("Import Error: Invalid data structure framework pattern.");
                    return;
                }

                if (confirm(`Overwrite local data? This will load ${parsedHistory.length} matches from your other device.`)) {
                    localStorage.setItem('mlbbMatchHistory', JSON.stringify(parsedHistory));
                    transferArea.value = "";
                    calculateAndRenderMetrics();
                    renderRecentHistoryTimeline();
                    alert("Data synced successfully!");
                }
            } catch (e) {
                alert("Invalid sync token. Make sure you copied the entire string from your other device.");
            }
        });
    }

    initHeroDropdown();
    calculateAndRenderMetrics();
    renderRecentHistoryTimeline();
});