// ================================================================
// EMOTIONS IN 22 PEOPLE AROUND A BALL — SCRIPT
// ================================================================

// === SECTION: DATA ===

const matches = [
    { id:0,  home:"Lecce",     away:"Inter",       date:"21/02/2026", goalsHome:0, goalsAway:2, fantacalcioHome:0, fantacalcioAway:1, involvement:6,  emotion:"Happy"       },
    { id:1,  home:"Milan",     away:"Parma",       date:"22/02/2026", goalsHome:0, goalsAway:1, fantacalcioHome:1, fantacalcioAway:1, involvement:9,  emotion:"Happy"       },
    { id:2,  home:"Inter",     away:"Bodo Glimt",  date:"24/02/2026", goalsHome:1, goalsAway:2, fantacalcioHome:0, fantacalcioAway:0, involvement:8,  emotion:"Sad"         },
    { id:3,  home:"Juventus",  away:"Galatasaray", date:"25/02/2026", goalsHome:3, goalsAway:2, fantacalcioHome:0, fantacalcioAway:0, involvement:10, emotion:"Happy"       },
    { id:4,  home:"Inter",     away:"Genoa",       date:"28/02/2026", goalsHome:2, goalsAway:0, fantacalcioHome:1, fantacalcioAway:0, involvement:7,  emotion:"Happy"       },
    { id:5,  home:"Roma",      away:"Juventus",    date:"01/03/2026", goalsHome:3, goalsAway:3, fantacalcioHome:2, fantacalcioAway:4, involvement:10, emotion:"Entertained" },
    { id:6,  home:"Sassuolo",  away:"Atalanta",    date:"01/03/2026", goalsHome:2, goalsAway:1, fantacalcioHome:1, fantacalcioAway:0, involvement:7,  emotion:"Entertained" },
    { id:7,  home:"Torino",    away:"Lazio",       date:"01/03/2026", goalsHome:2, goalsAway:1, fantacalcioHome:1, fantacalcioAway:1, involvement:6,  emotion:"Sad"         },
    { id:8,  home:"Inter",     away:"Como",        date:"03/03/2026", goalsHome:0, goalsAway:0, fantacalcioHome:0, fantacalcioAway:0, involvement:3,  emotion:"Neutral"     },
    { id:9,  home:"Napoli",    away:"Torino",      date:"06/03/2026", goalsHome:2, goalsAway:1, fantacalcioHome:3, fantacalcioAway:1, involvement:6,  emotion:"Neutral"     },
    { id:10, home:"Fiorentina",away:"Parma",       date:"07/03/2026", goalsHome:0, goalsAway:0, fantacalcioHome:2, fantacalcioAway:0, involvement:2,  emotion:"Neutral"     },
    { id:11, home:"Juventus",  away:"Pisa",        date:"07/03/2026", goalsHome:4, goalsAway:0, fantacalcioHome:4, fantacalcioAway:1, involvement:8,  emotion:"Entertained" },
    { id:12, home:"Cagliari",  away:"Como",        date:"07/03/2026", goalsHome:1, goalsAway:2, fantacalcioHome:1, fantacalcioAway:1, involvement:4,  emotion:"Sad"         }
];

const emotionColors = {
  Happy:       "#10B981",
  Sad:         "#2563EB",
  Entertained: "#A855F7",
  Neutral:     "#9aa5b4"
};

const emotionTints = {
  Happy:       "rgba(16,185,129,  0.18)",
  Sad:         "rgba(37,99,235,   0.18)",
  Entertained: "rgba(168,85,247,  0.18)",
  Neutral:     "rgba(154,165,180, 0.05)"
};

const emotionEmojis = {
  Happy: "😄", Sad: "😔", Entertained: "😂", Neutral: "😐"
};

const badgeMap = {
  "Inter": "inter.png", "Como": "como.png", "Torino": "torino.png",
  "Lazio": "lazio.png", "Roma": "roma.png", "Juve": "juventus.png",
  "Sassuolo": "sassuolo.png", "Atalanta": "atalanta.png",
  "Genoa": "genoa.png", "Juventus": "juventus.png",
  "Galatasaray": "galatasaray.png", "Bodo Glimt": "bodo_glimt.png",
  "Milan": "milan.png", "Parma": "parma.png", "Lecce": "lecce.png",
    "Cagliari": "cagliari.png", "Pisa": "pisa.png", "Fiorentina": "fiorentina.png",
    "Napoli": "napoli.png"
};

// Scale multiplier per team to compensate for extra padding in source images (1 = default)
// All images are now normalised to 512x512 with uniform padding, so no overrides needed.
const badgeScale = {
    "Fiorentina": 0.88
};

let currentMatchId = null;

function normalizeTeamName(teamName) {
    return String(teamName || '').trim().replace(/\s+/g, ' ');
}

function slugifyTeamName(teamName) {
    return normalizeTeamName(teamName)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}

function resolveBadgeFile(teamName) {
    const normalizedTeamName = normalizeTeamName(teamName);
    if (!normalizedTeamName) {
        return null;
    }

    if (badgeMap[normalizedTeamName]) {
        return badgeMap[normalizedTeamName];
    }

    const keyToFile = Object.entries(badgeMap).reduce((accumulator, [key, file]) => {
        accumulator[normalizeTeamName(key).toLowerCase()] = file;
        return accumulator;
    }, {});

    const byLowercaseKey = keyToFile[normalizedTeamName.toLowerCase()];
    if (byLowercaseKey) {
        return byLowercaseKey;
    }

    const slug = slugifyTeamName(normalizedTeamName);
    const knownFiles = new Set(Object.values(badgeMap));
    const fallbackCandidates = [
        `${slug}.png`,
        `${slug.replace(/_/g, '')}.png`
    ];

    const fallback = fallbackCandidates.find(candidate => knownFiles.has(candidate));
    return fallback || null;
}

function getBadgeAssetPath(badgeFile) {
    if (!badgeFile) {
        return null;
    }

    return `images/${badgeFile}`;
}

function getBadgeScale(teamName) {
    const normalizedTeamName = normalizeTeamName(teamName);
    return badgeScale[normalizedTeamName] || 1;
}

// Helper function to get match label (without date)
function matchLabel(match) {
    return `${match.home} vs ${match.away}`;
}

function isFileProtocolContext() {
    return window.location.protocol === 'file:';
}

function maybeWarnFileProtocolExportLimitations() {
    if (!isFileProtocolContext()) {
        return;
    }

    alert('You are running the page with file://. Browser security blocks local badge images from being embedded into exported PNGs. Open the page from http://localhost to export badges correctly.');
}

// === SECTION: INITIALIZATION ===

document.addEventListener('DOMContentLoaded', () => {
    populateMatchSelector();
    setupMatchSelector();
    displayAverageInvolvement();
    createScatterplot();
    initializeTeamStatisticsSection();
    initializeHeaderAndSectionBehavior();
    initializeExportControls();
});

// === SECTION: SCATTERPLOT ===

function createScatterplot() {
    const axesGroup = document.getElementById('scatter-axes');
    const dotsGroup = document.getElementById('scatter-dots');
    const ns = 'http://www.w3.org/2000/svg';

    // Chart dimensions within the 400x267 viewBox
    const margin = { top: 30, right: 30, bottom: 50, left: 50 };
    const w = 400 - margin.left - margin.right;
    const h = 267 - margin.top - margin.bottom;

    // X scale: match index → pixel (padded so first/last points aren't on the axes)
    const xPad = 18;
    const xScale = (i) => margin.left + xPad + (i / (matches.length - 1)) * (w - 2 * xPad);
    // Y scale: engagement 0-10 → pixel (inverted)
    const yScale = (e) => margin.top + h - (e / 10) * h;

    // --- Draw axes ---
    // X axis line
    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + h);
    xAxis.setAttribute('x2', margin.left + w);
    xAxis.setAttribute('y2', margin.top + h);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.4)');
    xAxis.setAttribute('stroke-width', '1');
    xAxis.setAttribute('stroke-dasharray', w);
    xAxis.setAttribute('stroke-dashoffset', w);
    xAxis.classList.add('scatter-axis-line', 'sl-x');
    axesGroup.appendChild(xAxis);

    // Y axis line
    const yAxisLine = document.createElementNS(ns, 'line');
    yAxisLine.setAttribute('x1', margin.left);
    yAxisLine.setAttribute('y1', margin.top);
    yAxisLine.setAttribute('x2', margin.left);
    yAxisLine.setAttribute('y2', margin.top + h);
    yAxisLine.setAttribute('stroke', 'rgba(245,240,232,0.4)');
    yAxisLine.setAttribute('stroke-width', '1');
    yAxisLine.setAttribute('stroke-dasharray', h);
    yAxisLine.setAttribute('stroke-dashoffset', h);
    yAxisLine.classList.add('scatter-axis-line', 'sl-y');
    axesGroup.appendChild(yAxisLine);

    // X axis labels: match acronyms, rotated -45deg via wrapping <g>
    matches.forEach((match, i) => {
        const lx = xScale(i);
        const ly = margin.top + h + 6;

        const gWrap = document.createElementNS(ns, 'g');
        gWrap.setAttribute('transform', `rotate(-45, ${lx}, ${ly})`);
        gWrap.classList.add('scatter-label');
        gWrap.style.animationDelay = `${0.9 + i * 0.06}s`;

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', lx);
        label.setAttribute('y', ly);
        label.setAttribute('text-anchor', 'end');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '8');
        label.setAttribute('fill', 'rgba(245,240,232,0.7)');
        label.textContent = `${getShortName(match.home)}-${getShortName(match.away)}`;

        gWrap.appendChild(label);
        axesGroup.appendChild(gWrap);

        // Fanta player sprites just above the x-axis
        const fantaTotal = match.fantacalcioHome + match.fantacalcioAway;
        const axisY = margin.top + h;
        const spriteScale = 0.32;
        const spriteSpacing = 4.5;

        if (fantaTotal === 0) {
            // No fanta players — draw a subtle ×
            const xMark = document.createElementNS(ns, 'text');
            xMark.setAttribute('x', lx);
            xMark.setAttribute('y', axisY - 3);
            xMark.setAttribute('text-anchor', 'middle');
            xMark.setAttribute('font-family', 'DM Sans');
            xMark.setAttribute('font-size', '8');
            xMark.setAttribute('fill', 'rgba(245,240,232,0.35)');
            xMark.textContent = '×';
            xMark.classList.add('scatter-label');
            xMark.style.animationDelay = `${0.95 + i * 0.06}s`;
            axesGroup.appendChild(xMark);
        } else {
            const totalWidth = (fantaTotal - 1) * spriteSpacing;
            for (let p = 0; p < fantaTotal; p++) {
                const px = lx - totalWidth / 2 + p * spriteSpacing;
                // Build figure at (0, -26) so feet land at y=0
                const fig = createPlayerFigure(0, -26, '#f5f0e8');

                const spriteGroup = document.createElementNS(ns, 'g');
                spriteGroup.setAttribute('transform', `translate(${px}, ${axisY - 2}) scale(${spriteScale})`);
                spriteGroup.setAttribute('pointer-events', 'none');
                spriteGroup.classList.add('scatter-label');
                spriteGroup.style.animationDelay = `${0.95 + i * 0.06 + p * 0.04}s`;
                while (fig.firstChild) spriteGroup.appendChild(fig.firstChild);
                axesGroup.appendChild(spriteGroup);
            }
        }
    });

    // Y axis labels: engagement ticks 0, 2, 4, 6, 8, 10
    const yTicks = [0, 2, 4, 6, 8, 10];
    yTicks.forEach((e, ti) => {
        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', margin.left - 12);
        label.setAttribute('y', yScale(e) + 4);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '10');
        label.setAttribute('fill', 'rgba(245,240,232,0.7)');
        label.textContent = e;
        label.classList.add('scatter-label');
        label.style.animationDelay = `${0.85 + ti * 0.06}s`;
        axesGroup.appendChild(label);

        if (e > 0) {
            const gridLine = document.createElementNS(ns, 'line');
            gridLine.setAttribute('x1', margin.left);
            gridLine.setAttribute('y1', yScale(e));
            gridLine.setAttribute('x2', margin.left + w);
            gridLine.setAttribute('y2', yScale(e));
            gridLine.setAttribute('stroke', 'rgba(245,240,232,0.1)');
            gridLine.setAttribute('stroke-width', '1');
            gridLine.classList.add('scatter-grid-line');
            gridLine.style.animationDelay = `${0.5 + ti * 0.08}s`;
            axesGroup.appendChild(gridLine);
        }
    });

    // Y axis title
    const yTitle = document.createElementNS(ns, 'text');
    yTitle.setAttribute('x', 26);
    yTitle.setAttribute('y', margin.top + h / 2);
    yTitle.setAttribute('text-anchor', 'middle');
    yTitle.setAttribute('font-family', 'Bebas Neue');
    yTitle.setAttribute('font-size', '12');
    yTitle.setAttribute('fill', 'rgba(245,240,232,0.6)');
    yTitle.setAttribute('letter-spacing', '0.1em');
    yTitle.setAttribute('transform', `rotate(-90, 26, ${margin.top + h / 2})`);
    yTitle.textContent = 'ENGAGEMENT';
    yTitle.classList.add('scatter-label');
    yTitle.style.animationDelay = '0.85s';
    axesGroup.appendChild(yTitle);

    // --- Draw data points ---
    const maxGoals = Math.max(...matches.map(m => m.goalsHome + m.goalsAway), 1);
    const rMin = 7, rMax = 17;
    const goalRadius = (goals) => rMin + (goals / maxGoals) * (rMax - rMin);

    matches.forEach((match, i) => {
        const cx = xScale(i);
        const cy = yScale(match.involvement);
        const color = emotionColors[match.emotion];
        const totalGoals = match.goalsHome + match.goalsAway;
        const r = goalRadius(totalGoals);
        const delay = 1.2 + i * 0.12;

        // Wrapper group — handles click and holds circle + ball sprites
        const g = document.createElementNS(ns, 'g');
        g.classList.add('scatter-dot-group');
        g.dataset.matchId = match.id;
        g.style.cursor = 'pointer';
        g.setAttribute('aria-label', `${match.home} vs ${match.away}, engagement ${match.involvement}, emotion ${match.emotion}`);
        g.addEventListener('click', () => {
            showMatch(match.id);
            const select = document.getElementById('match-select');
            if (select) select.value = String(match.id);
        });

        // Background circle — radius proportional to total goals
        const circle = document.createElementNS(ns, 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', r);
        circle.setAttribute('fill', color);
        circle.setAttribute('opacity', '0.85');
        circle.setAttribute('stroke', '#f5f0e8');
        circle.setAttribute('stroke-width', '1.5');
        circle.classList.add('scatter-dot', 'scatter-dot-enter');
        circle.style.animationDelay = `${delay}s`;
        circle.dataset.matchId = match.id;

        // Tooltip on hover
        const title = document.createElementNS(ns, 'title');
        title.textContent = `${match.home} vs ${match.away}\nEngagement: ${match.involvement} — ${match.emotion}\nGoals: ${totalGoals}`;
        circle.appendChild(title);
        g.appendChild(circle);

        // Mini ball sprites — scale offsets with bubble radius
        const ballScale = r / 11;
        const ballPositions = getBallPositions(totalGoals);
        ballPositions.forEach(([dx, dy]) => {
            const ball = createFootball(cx + dx * ballScale, cy + dy * ballScale, 2.2 * ballScale, color);
            ball.setAttribute('pointer-events', 'none');
            ball.classList.add('scatter-dot-enter');
            ball.style.animationDelay = `${delay + 0.15}s`;
            g.appendChild(ball);
        });

        dotsGroup.appendChild(g);
    });
}

// Returns [dx, dy] offsets for ball sprites inside a circle of r=11
function getBallPositions(count) {
    const layouts = [
        [],
        [[0, 0]],
        [[-3.5, 0], [3.5, 0]],
        [[-4, 2], [0, -3.5], [4, 2]],
        [[-3, -3], [3, -3], [-3, 3], [3, 3]],
        [[-4, -2], [0, -4], [4, -2], [-3, 3], [3, 3]],
        [[-3.5, -3], [0, -3.5], [3.5, -3], [-3.5, 3], [0, 3.5], [3.5, 3]]
    ];
    return count >= 0 && count < layouts.length ? layouts[count] : layouts[layouts.length - 1];
}

function updateScatterplotSelection(matchId) {
    const groups = document.querySelectorAll('.scatter-dot-group');
    groups.forEach(group => {
        const isSelected = parseInt(group.dataset.matchId, 10) === matchId;
        group.classList.toggle('is-selected', isSelected);
    });

    const maxGoals = Math.max(...matches.map(m => m.goalsHome + m.goalsAway), 1);
    const rMin = 7, rMax = 17;
    const goalRadius = (goals) => rMin + (goals / maxGoals) * (rMax - rMin);

    const dots = document.querySelectorAll('.scatter-dot');
    dots.forEach(dot => {
        const id = parseInt(dot.dataset.matchId, 10);
        const isSelected = id === matchId;
        const match = matches[id];
        const r = match ? goalRadius(match.goalsHome + match.goalsAway) : 11;
        dot.classList.toggle('is-selected', isSelected);
        dot.setAttribute('r', r);
        dot.setAttribute('stroke-width', isSelected ? '2.2' : '1.5');
        dot.setAttribute('stroke', isSelected ? '#ba9850' : '#f5f0e8');
        dot.setAttribute('opacity', isSelected ? '1' : '0.78');
    });
}

// === SECTION: AVERAGE INVOLVEMENT ===

function displayAverageInvolvement() {
    // Calculate average involvement from all matches
    const totalInvolvement = matches.reduce((sum, match) => sum + match.involvement, 0);
    const averageInvolvement = totalInvolvement / matches.length;
    
    // Calculate most frequent emotion (mode)
    const emotionCounts = {};
    matches.forEach(match => {
        emotionCounts[match.emotion] = (emotionCounts[match.emotion] || 0) + 1;
    });
    
    // Find the emotion with the highest count
    let mostFrequentEmotion = null;
    let maxCount = 0;
    
    for (const emotion in emotionCounts) {
        if (emotionCounts[emotion] > maxCount) {
            maxCount = emotionCounts[emotion];
            mostFrequentEmotion = emotion;
        }
    }
    
    // Apply most frequent emotion to the field
    const overlay = document.getElementById('emotionOverlay');
    if (overlay && mostFrequentEmotion) {
        overlay.style.fill = emotionTints[mostFrequentEmotion];
        overlay.style.opacity = "1";
    }

    applyDynamicBackgroundAccentFromEmotion(mostFrequentEmotion);
    
    // Display average in the center circle
    const numberElement = document.getElementById('involvement-number');
    numberElement.textContent = Math.round(averageInvolvement);
    numberElement.style.fill = '#f5f0e8';
    numberElement.style.filter = 'none';
    numberElement.style.opacity = '1';
    
    // Draw a subtle arc for the average
    const arcElement = document.getElementById('involvement-arc');
    arcElement.style.stroke = 'rgba(245,240,232,0.3)';
    const circumference = 2 * Math.PI * 80;
    const progress = (averageInvolvement / 10) * circumference;
    
    arcElement.style.strokeDasharray = `${progress} ${circumference}`;
    arcElement.style.strokeDashoffset = "0";
    arcElement.style.transform = "rotate(-90deg)";
    arcElement.style.transformOrigin = "360px 240px";
    arcElement.style.opacity = '1';
}

// === SECTION: MATCH SELECTOR ===

function populateMatchSelector() {
    const select = document.getElementById('match-select');
    if (!select) {
        return;
    }

    select.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'All matches (season average)';
    select.appendChild(defaultOption);

    matches.forEach(match => {
        const option = document.createElement('option');
        option.value = String(match.id);
        option.textContent = matchLabel(match);
        select.appendChild(option);
    });
}

function setupMatchSelector() {
    const select = document.getElementById('match-select');
    if (!select) {
        return;
    }

    select.addEventListener('change', (e) => {
        const selectedValue = e.target.value;
        if (selectedValue === '') {
            currentMatchId = null;
            updateScatterplotSelection(-1);
            displayAverageInvolvement();
            return;
        }

        const matchId = Number(selectedValue);
        if (!Number.isNaN(matchId)) {
            showMatch(matchId);
        }
    });
}

// === SECTION: MAIN VISUALIZATION FUNCTION ===

function showMatch(matchId) {
    currentMatchId = matchId;
    const match = matches[matchId];
    const emotion = match.emotion;
    const emotionColor = emotionColors[emotion];

    applyDynamicBackgroundAccentFromEmotion(emotion);
    
    // Update emotion overlay tint
    const overlay = document.getElementById('emotionOverlay');
    overlay.style.fill = emotionTints[emotion];
    overlay.style.opacity = emotion === "Neutral" ? "0.05" : "1";
    
    // Update involvement display
    updateInvolvementDisplay(match.involvement, emotionColor);
    
    // Draw goals
    drawGoals(match.goalsHome, match.goalsAway, emotionColor);
    
    // Draw fantasy football players
    drawPlayers(match.fantacalcioHome, match.fantacalcioAway, emotionColor);
    
    // Update team badges
    updateBadges(match.home, match.away, emotionColor);

    const matchSelect = document.getElementById('match-select');
    if (matchSelect) {
        matchSelect.value = String(matchId);
    }
    
    // Update scatterplot selection
    updateScatterplotSelection(matchId);
}

// === SECTION: INVOLVEMENT DISPLAY ===

function updateInvolvementDisplay(involvement, color) {
    const numberElement = document.getElementById('involvement-number');
    const arcElement = document.getElementById('involvement-arc');
    
    // Animate number count-up
    let current = 0;
    const duration = 800;
    const increment = involvement / (duration / 16);
    
    const counter = setInterval(() => {
        current += increment;
        if (current >= involvement) {
            current = involvement;
            clearInterval(counter);
        }
        numberElement.textContent = Math.round(current);
    }, 16);
    
    // Style number with emotion color
    numberElement.style.fill = color;
    numberElement.style.filter = `drop-shadow(0 0 8px ${color})`;
    
    // Draw progress arc
    arcElement.style.stroke = color;
    const circumference = 2 * Math.PI * 80;
    const progress = (involvement / 10) * circumference;
    
    arcElement.style.strokeDasharray = `${progress} ${circumference}`;
    arcElement.style.strokeDashoffset = "0";
    arcElement.style.transform = "rotate(-90deg)";
    arcElement.style.transformOrigin = "360px 240px";
    arcElement.style.transition = "stroke-dasharray 1.2s ease-out";
}

// === SECTION: GOALS VISUALIZATION ===

function drawGoals(homeGoals, awayGoals, color) {
    const leftGoalsGroup = document.getElementById('goals-left');
    const rightGoalsGroup = document.getElementById('goals-right');
    
    // Clear existing goals
    leftGoalsGroup.innerHTML = '';
    rightGoalsGroup.innerHTML = '';
    
    // Draw home goals under left badge (x=200)
    if (homeGoals === 0) {
        drawGhostBall(leftGoalsGroup, 200, 305, 11);
    } else {
        placeBallsUnderBadge(leftGoalsGroup, homeGoals, 200, color);
    }
    
    // Draw away goals under right badge (x=520)
    if (awayGoals === 0) {
        drawGhostBall(rightGoalsGroup, 520, 305, 11);
    } else {
        placeBallsUnderBadge(rightGoalsGroup, awayGoals, 520, color);
    }
}

function placeBallsUnderBadge(group, count, badgeCenterX, color) {
    if (count === 0) return;
    
    // Determine ball radius
    const radius = 11;
    
    // Starting Y position (below badge: 240 + 60 badge radius + 10 gap)
    const startY = 320;
    const spacing = radius * 2 + 4;
    
    // Calculate horizontal positions centered under the badge
    const positions = getHorizontalPositionsUnderBadge(count, badgeCenterX, spacing);
    
    positions.forEach((pos, index) => {
        setTimeout(() => {
            const ball = createFootball(pos.x, pos.y, radius, color);
            group.appendChild(ball);
        }, index * 100);
    });
}

function getHorizontalPositionsUnderBadge(count, centerX, spacing) {
    const positions = [];
    const maxPerRow = 3;
    
    if (count <= maxPerRow) {
        // Single row centered under badge
        const totalWidth = (count - 1) * spacing;
        const startX = centerX - totalWidth / 2;
        const y = 305;
        
        for (let i = 0; i < count; i++) {
            positions.push({ x: startX + i * spacing, y: y });
        }
    } else {
        // Multiple rows
        const rows = Math.ceil(count / maxPerRow);
        let ballIndex = 0;
        
        for (let row = 0; row < rows; row++) {
            const ballsInRow = Math.min(maxPerRow, count - ballIndex);
            const totalWidth = (ballsInRow - 1) * spacing;
            const startX = centerX - totalWidth / 2;
            const y = 305 + row * spacing;
            
            for (let i = 0; i < ballsInRow; i++) {
                positions.push({ x: startX + i * spacing, y: y });
                ballIndex++;
            }
        }
    }
    
    return positions;
}

function createFootball(x, y, radius, color) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.classList.add('goal-ball');
    
    // Ball circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', radius);
    circle.setAttribute('fill', '#f5f0e8');
    circle.setAttribute('stroke', '#333');
    circle.setAttribute('stroke-width', '1');
    
    // Pentagon pattern (scaled to radius)
    const pentagon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    const points = [];
    const pentagonSize = radius * 0.45; // Scale pentagon to ball size
    for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI / 5) - Math.PI / 2;
        const px = x + pentagonSize * Math.cos(angle);
        const py = y + pentagonSize * Math.sin(angle);
        points.push(`${px},${py}`);
    }
    pentagon.setAttribute('points', points.join(' '));
    pentagon.setAttribute('fill', '#333');
    
    g.appendChild(circle);
    g.appendChild(pentagon);
    
    return g;
}

function drawGhostBall(group, cx, cy, radius) {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', cx);
    circle.setAttribute('cy', cy);
    circle.setAttribute('r', radius);
    circle.setAttribute('fill', 'rgba(245,240,232,0.15)');
    circle.setAttribute('stroke', 'rgba(245,240,232,0.2)');
    circle.setAttribute('stroke-width', '1');
    
    group.appendChild(circle);
}

// === SECTION: PLAYER FIGURES ===

function drawPlayers(homeCount, awayCount, color) {
    const container = document.getElementById('player-figures');
    container.innerHTML = '';
    
    // Badge centers
    const homeBadgeX = 200;
    const awayBadgeX = 520;
    
    // Generate positions for home team players (above home badge)
    const homePositions = generatePlayerPositionsAboveBadge(homeCount, homeBadgeX);
    
    // Generate positions for away team players (above away badge)
    const awayPositions = generatePlayerPositionsAboveBadge(awayCount, awayBadgeX);
    
    // Draw home team players
    homePositions.forEach((pos, index) => {
        setTimeout(() => {
            const player = createPlayerFigure(pos.x, pos.y, color);
            container.appendChild(player);
        }, index * 150);
    });
    
    // Draw away team players (with offset delay so they don't all appear simultaneously)
    awayPositions.forEach((pos, index) => {
        setTimeout(() => {
            const player = createPlayerFigure(pos.x, pos.y, color);
            container.appendChild(player);
        }, (homePositions.length + index) * 150);
    });
}

function generatePlayerPositionsAboveBadge(count, badgeCenterX) {
    const positions = [];
    
    if (count === 0) {
        return positions;
    }
    
    // Position players above the badge
    // Badge is at y=240, so position players starting from y=150 going upward
    const badgeY = 240;
    const startY = 150;
    const spacing = 15; // Horizontal spacing between players
    const rowHeight = 25; // Vertical spacing between rows
    
    if (count === 1) {
        // Single player centered above badge
        positions.push({ x: badgeCenterX, y: startY });
    } else if (count === 2) {
        // Two players side by side
        positions.push({ x: badgeCenterX - spacing / 2, y: startY });
        positions.push({ x: badgeCenterX + spacing / 2, y: startY });
    } else if (count === 3) {
        // Three players in a small triangle
        positions.push({ x: badgeCenterX, y: startY - rowHeight });
        positions.push({ x: badgeCenterX - spacing, y: startY });
        positions.push({ x: badgeCenterX + spacing, y: startY });
    } else {
        // Multiple players: arrange in rows above badge
        const playersPerRow = 3;
        let currentY = startY;
        
        for (let i = 0; i < count; i++) {
            const row = Math.floor(i / playersPerRow);
            const col = i % playersPerRow;
            
            // Center the row
            const y = currentY - row * rowHeight;
            const rowSize = Math.min(count - row * playersPerRow, playersPerRow);
            const rowStartX = badgeCenterX - ((rowSize - 1) * spacing) / 2;
            const x = rowStartX + col * spacing;
            
            positions.push({ x, y });
        }
    }
    
    return positions;
}

function createPlayerFigure(x, y, color) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.classList.add('player-figure');
    
    // Head
    const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    head.setAttribute('cx', x);
    head.setAttribute('cy', y);
    head.setAttribute('r', 5);
    head.setAttribute('fill', '#f5f0e8');
    
    // Body
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', x - 4);
    body.setAttribute('y', y + 5);
    body.setAttribute('width', 8);
    body.setAttribute('height', 12);
    body.setAttribute('fill', '#f5f0e8');
    body.setAttribute('rx', 2);
    
    // Legs
    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    leftLeg.setAttribute('x1', x - 2);
    leftLeg.setAttribute('y1', y + 17);
    leftLeg.setAttribute('x2', x - 3);
    leftLeg.setAttribute('y2', y + 26);
    leftLeg.setAttribute('stroke', '#f5f0e8');
    leftLeg.setAttribute('stroke-width', 2);
    
    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    rightLeg.setAttribute('x1', x + 2);
    rightLeg.setAttribute('y1', y + 17);
    rightLeg.setAttribute('x2', x + 3);
    rightLeg.setAttribute('y2', y + 26);
    rightLeg.setAttribute('stroke', '#f5f0e8');
    rightLeg.setAttribute('stroke-width', 2);
    
    g.appendChild(leftLeg);
    g.appendChild(rightLeg);
    g.appendChild(body);
    g.appendChild(head);
    
    return g;
}

// === SECTION: TEAM BADGES ===

function updateBadges(homeTeam, awayTeam, color) {
    updateSingleBadge('badge-home', homeTeam, 200, 240);
    updateSingleBadge('badge-away', awayTeam, 520, 240);
}

function updateSingleBadge(badgeId, teamName, x, y) {
    const badgeGroup = document.getElementById(badgeId);
    badgeGroup.innerHTML = '';

    const ns = 'http://www.w3.org/2000/svg';
    const RADIUS = 60;

    // Placeholder circle + initials (shown until the image loads)
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', RADIUS);
    circle.setAttribute('fill', 'rgba(10,46,26,0.7)');
    circle.setAttribute('stroke', '#f5f0e8');
    circle.setAttribute('stroke-width', 2);

    const normalizedTeamName = normalizeTeamName(teamName);
    const initials = getTeamInitials(normalizedTeamName);
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', x);
    text.setAttribute('y', y + 8);
    text.setAttribute('font-family', 'Bebas Neue');
    text.setAttribute('font-size', '24');
    text.setAttribute('fill', '#f5f0e8');
    text.setAttribute('text-anchor', 'middle');
    text.textContent = initials;

    badgeGroup.appendChild(circle);
    badgeGroup.appendChild(text);

    // Badge image — all source files are normalised to 512x512 with uniform
    // padding, so every logo renders at exactly the same visual size.
    const badgeFile = resolveBadgeFile(normalizedTeamName);
    if (badgeFile) {
        const imgSize = RADIUS * 2 * getBadgeScale(normalizedTeamName);
        const badgePath = getBadgeAssetPath(badgeFile);
        const image = document.createElementNS(ns, 'image');
        image.setAttribute('x', x - imgSize / 2);
        image.setAttribute('y', y - imgSize / 2);
        image.setAttribute('width', imgSize);
        image.setAttribute('height', imgSize);
        image.setAttribute('href', badgePath);
        image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', badgePath);
        image.setAttribute('opacity', 0);
        image.setAttribute('filter', 'url(#badge-shadow)');
        image.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        image.addEventListener('load', () => {
            circle.style.opacity = 0;
            text.style.opacity = 0;
            image.setAttribute('opacity', 1);
        });

        image.addEventListener('error', () => {
            console.log(`Badge not found for team \"${normalizedTeamName}\": ${badgePath}`);
        });

        badgeGroup.appendChild(image);
    }

    // Animate badge appearance
    badgeGroup.style.opacity = 0;
    setTimeout(() => {
        badgeGroup.style.opacity = 1;
        badgeGroup.style.transform = 'scale(1)';
    }, 200);
}

function getTeamInitials(teamName) {
    const normalizedTeamName = normalizeTeamName(teamName);
    if (!normalizedTeamName) {
        return 'TM';
    }

    const words = normalizedTeamName.split(' ');
    if (words.length === 1) {
        return normalizedTeamName.substring(0, 2).toUpperCase();
    }
    return words.map(w => w[0]).join('').toUpperCase().substring(0, 3);
}

function updateSelectedTeamBadge(teamName) {
    const badgeImage = document.getElementById('team-selected-badge-image');
    const badgeFallback = document.getElementById('team-selected-badge-fallback');

    if (!badgeImage || !badgeFallback) {
        return;
    }

    const normalizedTeamName = normalizeTeamName(teamName);

    const fallbackLabel = normalizedTeamName ? getTeamInitials(normalizedTeamName) : 'TM';
    badgeFallback.textContent = fallbackLabel;

    const badgeFile = resolveBadgeFile(normalizedTeamName);
    if (!badgeFile) {
        badgeImage.hidden = true;
        badgeImage.removeAttribute('src');
        badgeImage.removeAttribute('data-src');
        badgeFallback.hidden = false;
        return;
    }

    const imagePath = getBadgeAssetPath(badgeFile);
    const badgeScaleFactor = getBadgeScale(normalizedTeamName);
    badgeImage.hidden = true;
    badgeFallback.hidden = false;
    badgeImage.style.width = `${Math.round(badgeScaleFactor * 100)}%`;
    badgeImage.style.height = `${Math.round(badgeScaleFactor * 100)}%`;

    badgeImage.onload = () => {
        if (badgeImage.getAttribute('data-src') !== imagePath) {
            return;
        }

        badgeImage.hidden = false;
        badgeFallback.hidden = true;
    };

    badgeImage.onerror = () => {
        if (badgeImage.getAttribute('data-src') !== imagePath) {
            return;
        }

        badgeImage.hidden = true;
        badgeFallback.hidden = false;
    };

    badgeImage.setAttribute('data-src', imagePath);
    badgeImage.src = imagePath;
}

function getShortName(teamName) {
    const abbreviations = {
        "Inter": "INT", "Como": "COM", "Torino": "TOR", "Lazio": "LAZ",
        "Roma": "ROM", "Juve": "JUV", "Juventus": "JUV", "Sassuolo": "SAS",
        "Atalanta": "ATA", "Genoa": "GEN", "Galatasaray": "GAL",
        "Bodo Glimt": "BOD", "Milan": "MIL", "Parma": "PAR", "Lecce": "LEC",
        "Cagliari": "CAG", "Pisa": "PIS"
    };
    return abbreviations[teamName] || teamName.substring(0, 3).toUpperCase();
}

// === SECTION: PAGE STRUCTURE & ANALYSIS ===

function initializeHeaderAndSectionBehavior() {
    const headerLinks = Array.from(document.querySelectorAll('.header-link'));
    const sections = Array.from(document.querySelectorAll('.page-section'));
    const revealElements = Array.from(document.querySelectorAll('.scroll-reveal'));
    const analysisSection = document.getElementById('data-analysis');
    const teamSection = document.getElementById('team-statistics');

    if (!headerLinks.length || !sections.length) {
        return;
    }

    const setActiveLink = (sectionId) => {
        headerLinks.forEach(link => {
            const isActive = link.dataset.section === sectionId;
            link.classList.toggle('active', isActive);
        });
    };

    const updateHeaderState = () => {
        document.body.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    const getHeaderOffset = () => {
        const header = document.getElementById('site-header');
        return header ? header.getBoundingClientRect().height : 0;
    };

    let pendingNavSection = null;

    const updateActiveSectionByScroll = () => {
        const markerY = getHeaderOffset() + 18;
        const activationBand = window.innerHeight * 0.24;
        let activeSectionId = sections[0].id;

        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= markerY + activationBand) {
                activeSectionId = section.id;
            }
        });

        if (pendingNavSection) {
            if (activeSectionId === pendingNavSection) {
                pendingNavSection = null;
            } else {
                setActiveLink(pendingNavSection);
                return;
            }
        }

        setActiveLink(activeSectionId);
    };

    let ticking = false;
    const onScroll = () => {
        if (ticking) {
            return;
        }

        ticking = true;
        requestAnimationFrame(() => {
            updateHeaderState();
            updateActiveSectionByScroll();
            ticking = false;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActiveSectionByScroll);
    window.addEventListener('hashchange', updateActiveSectionByScroll);

    updateHeaderState();
    updateActiveSectionByScroll();

    headerLinks.forEach(link => {
        link.addEventListener('click', () => {
            const sectionId = link.dataset.section;
            pendingNavSection = sectionId;
            setActiveLink(sectionId);
        });
    });

    const revealAll = () => {
        revealElements.forEach(el => {
            el.style.transitionDelay = '0ms';
            el.classList.add('revealed');
        });
    };

    const renderSectionCharts = () => {
        renderAggregatedAnalysis();
        const picker = document.getElementById('team-badge-picker');
        const defaultTeam = picker && picker.dataset.defaultTeam;
        if (defaultTeam) {
            selectTeamBadge(defaultTeam);
            updateTeamStatistics(defaultTeam);
        }
    };

    if (typeof IntersectionObserver !== 'undefined') {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.2
        });

        revealElements.forEach((el, index) => {
            el.style.transitionDelay = `${Math.min(index * 70, 220)}ms`;
            revealObserver.observe(el);
        });

        const chartSectionObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    return;
                }

                if (entry.target.id === 'data-analysis') {
                    renderAggregatedAnalysis();
                } else if (entry.target.id === 'team-statistics') {
                    const picker = document.getElementById('team-badge-picker');
                    const defaultTeam = picker && picker.dataset.defaultTeam;
                    if (defaultTeam) {
                        selectTeamBadge(defaultTeam);
                        updateTeamStatistics(defaultTeam);
                    }
                }

                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.05
        });

        if (analysisSection) {
            chartSectionObserver.observe(analysisSection);
        }
        if (teamSection) {
            chartSectionObserver.observe(teamSection);
        }
    } else {
        revealAll();
        renderSectionCharts();
    }
}

function renderAggregatedAnalysis() {
    const totalMatchesElement = document.getElementById('metric-total-matches');
    const averageEngagementElement = document.getElementById('metric-avg-engagement');
    const totalGoalsElement = document.getElementById('metric-total-goals');
    const topEmotionElement = document.getElementById('metric-top-emotion');

    if (!totalMatchesElement || !averageEngagementElement || !totalGoalsElement || !topEmotionElement) {
        return;
    }

    const totalMatches = matches.length;
    const totalInvolvement = matches.reduce((sum, match) => sum + match.involvement, 0);
    const averageEngagement = totalInvolvement / totalMatches;
    const totalGoals = matches.reduce((sum, match) => sum + match.goalsHome + match.goalsAway, 0);
    const totalFantasy = matches.reduce((sum, match) => sum + match.fantacalcioHome + match.fantacalcioAway, 0);
    const avgFantasy = totalFantasy / totalMatches;

    const emotionCounts = matches.reduce((counts, match) => {
        counts[match.emotion] = (counts[match.emotion] || 0) + 1;
        return counts;
    }, {});

    const topEmotion = Object.entries(emotionCounts)
        .sort((a, b) => b[1] - a[1])[0] || ['-', 0];

    totalMatchesElement.textContent = totalMatches;
    averageEngagementElement.textContent = averageEngagement.toFixed(1);
    totalGoalsElement.textContent = totalGoals;
    const avgFantasyElement = document.getElementById('metric-avg-fantasy');
    if (avgFantasyElement) {
        avgFantasyElement.textContent = avgFantasy.toFixed(1);
    }
    const topEmotionLabel = topEmotion[0];
    const topEmotionColor = emotionColors[topEmotionLabel] || '#ba9850';
    topEmotionElement.innerHTML = `
        <span class="metric-emotion-wrap" aria-label="Most frequent emotion ${topEmotionLabel}">
            <span class="metric-emotion-chip" style="background-color: ${topEmotionColor};"></span>
            <span>${topEmotionLabel}</span>
        </span>
    `;

    renderEngagementVsGoalsScatter();
    renderEngagementByFantasyChart();
    renderEngagementByEmotionChart();
    renderFantasyPlayersPerGoalsChart();
}

function renderEmotionBreakdown(emotionCounts, totalMatches) {
    const svg = document.getElementById('emotion-breakdown-svg');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560, height = 280;
    const margin = { top: 24, right: 90, bottom: 44, left: 100 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const sorted = Object.entries(emotionCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([emotion, count]) => ({ emotion, count, pct: (count / totalMatches) * 100 }));

    const maxPct = 100;
    const bandH = chartHeight / sorted.length;
    const barPad = 14;
    const barH = Math.max(10, bandH - 2 * barPad);
    const xScale = (pct) => margin.left + (pct / maxPct) * chartWidth;

    // x axis
    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left); xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth); xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 0); svg.appendChild(xAxis);

    // y axis
    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left); yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left); yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 20); svg.appendChild(yAxis);

    // x grid lines at 25%, 50%, 75%, 100%
    [25, 50, 75, 100].forEach((tick, ti) => {
        const x = xScale(tick);
        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', x); grid.setAttribute('y1', margin.top);
        grid.setAttribute('x2', x); grid.setAttribute('y2', margin.top + chartHeight);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.1)'); grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 40 + ti * 18); svg.appendChild(grid);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', x); lbl.setAttribute('y', margin.top + chartHeight + 16);
        lbl.setAttribute('text-anchor', 'middle'); lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10'); lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = `${tick}%`;
        addChartEnterClass(lbl, 'chart-text-enter', 80 + ti * 24); svg.appendChild(lbl);
    });

    // bars
    sorted.forEach((item, i) => {
        const y = margin.top + i * bandH + barPad;
        const barWidth = Math.max(2, (item.pct / maxPct) * chartWidth);

        const bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('x', margin.left); bar.setAttribute('y', y);
        bar.setAttribute('width', barWidth); bar.setAttribute('height', barH);
        bar.setAttribute('rx', '3');
        bar.setAttribute('fill', emotionColors[item.emotion] || '#ba9850');
        bar.setAttribute('opacity', '0.82');
        addChartEnterClass(bar, 'chart-bar-enter', 140 + i * 90); svg.appendChild(bar);

        // emotion label on the left
        const nameLabel = document.createElementNS(ns, 'text');
        nameLabel.setAttribute('x', margin.left - 8); nameLabel.setAttribute('y', y + barH / 2 + 4);
        nameLabel.setAttribute('text-anchor', 'end'); nameLabel.setAttribute('font-family', 'DM Sans');
        nameLabel.setAttribute('font-size', '11'); nameLabel.setAttribute('fill', 'rgba(245,240,232,0.82)');
        nameLabel.textContent = item.emotion;
        addChartEnterClass(nameLabel, 'chart-text-enter', 160 + i * 80); svg.appendChild(nameLabel);

        // count + % label at end of bar
        const valLabel = document.createElementNS(ns, 'text');
        valLabel.setAttribute('x', margin.left + barWidth + 6); valLabel.setAttribute('y', y + barH / 2 + 4);
        valLabel.setAttribute('text-anchor', 'start'); valLabel.setAttribute('font-family', 'DM Sans');
        valLabel.setAttribute('font-size', '10'); valLabel.setAttribute('fill', 'rgba(245,240,232,0.72)');
        valLabel.textContent = `${item.count}  (${Math.round(item.pct)}%)`;
        addChartEnterClass(valLabel, 'chart-text-enter', 200 + i * 80); svg.appendChild(valLabel);
    });

    // x title
    const xTitleEl = document.createElementNS(ns, 'text');
    xTitleEl.setAttribute('x', margin.left + chartWidth / 2); xTitleEl.setAttribute('y', height - 6);
    xTitleEl.setAttribute('text-anchor', 'middle'); xTitleEl.setAttribute('font-family', 'Bebas Neue');
    xTitleEl.setAttribute('font-size', '11'); xTitleEl.setAttribute('letter-spacing', '0.08em');
    xTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)'); xTitleEl.textContent = 'SHARE OF MATCHES';
    addChartEnterClass(xTitleEl, 'chart-text-enter', 280); svg.appendChild(xTitleEl);
}

function renderMatchOutcomeChart() {
    const svg = document.getElementById('match-outcome-svg');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560, height = 280;
    const margin = { top: 24, right: 26, bottom: 50, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const groups = { 'Home Win': [], 'Draw': [], 'Away Win': [] };
    matches.forEach(m => {
        if (m.goalsHome > m.goalsAway) groups['Home Win'].push(m);
        else if (m.goalsHome === m.goalsAway) groups['Draw'].push(m);
        else groups['Away Win'].push(m);
    });

    const data = ['Home Win', 'Draw', 'Away Win'].map(label => ({
        label,
        count: groups[label].length,
        avg: groups[label].length
            ? groups[label].reduce((s, m) => s + m.involvement, 0) / groups[label].length
            : 0
    }));

    const yScale = (e) => margin.top + chartHeight - (e / 10) * chartHeight;
    const bandWidth = chartWidth / data.length;
    const barPad = 38;
    const barW = Math.max(20, bandWidth - 2 * barPad);

    // axes
    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left); xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth); xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 0); svg.appendChild(xAxis);

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left); yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left); yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 20); svg.appendChild(yAxis);

    // y grid + labels
    [0, 2, 4, 6, 8, 10].forEach((tick, ti) => {
        const y = yScale(tick);
        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left); grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth); grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.1)'); grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 40 + ti * 18); svg.appendChild(grid);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', margin.left - 8); lbl.setAttribute('y', y + 4);
        lbl.setAttribute('text-anchor', 'end'); lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10'); lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = tick;
        addChartEnterClass(lbl, 'chart-text-enter', 80 + ti * 22); svg.appendChild(lbl);
    });

    // bars + labels
    data.forEach((item, i) => {
        const cx = margin.left + i * bandWidth + bandWidth / 2;
        const x = cx - barW / 2;
        const y = yScale(item.avg);
        const bH = margin.top + chartHeight - y;

        const bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('x', x); bar.setAttribute('y', y);
        bar.setAttribute('width', barW); bar.setAttribute('height', Math.max(1, bH));
        bar.setAttribute('rx', '3');
        bar.setAttribute('fill', 'rgba(186,152,80,0.18)');
        bar.setAttribute('stroke', 'rgba(186,152,80,0.45)'); bar.setAttribute('stroke-width', '1');
        addChartEnterClass(bar, 'chart-bar-enter', 130 + i * 90); svg.appendChild(bar);

        // avg engagement value above bar
        const valLabel = document.createElementNS(ns, 'text');
        valLabel.setAttribute('x', cx); valLabel.setAttribute('y', y - 6);
        valLabel.setAttribute('text-anchor', 'middle'); valLabel.setAttribute('font-family', 'DM Sans');
        valLabel.setAttribute('font-size', '11'); valLabel.setAttribute('fill', 'rgba(186,152,80,0.9)');
        valLabel.textContent = item.avg.toFixed(1);
        addChartEnterClass(valLabel, 'chart-text-enter', 190 + i * 80); svg.appendChild(valLabel);

        // match count label (n = X)
        const countLabel = document.createElementNS(ns, 'text');
        countLabel.setAttribute('x', cx); countLabel.setAttribute('y', y - 18);
        countLabel.setAttribute('text-anchor', 'middle'); countLabel.setAttribute('font-family', 'DM Sans');
        countLabel.setAttribute('font-size', '9'); countLabel.setAttribute('fill', 'rgba(245,240,232,0.5)');
        countLabel.textContent = `n=${item.count}`;
        addChartEnterClass(countLabel, 'chart-text-enter', 210 + i * 80); svg.appendChild(countLabel);

        // x label (outcome name)
        const xLabel = document.createElementNS(ns, 'text');
        xLabel.setAttribute('x', cx); xLabel.setAttribute('y', margin.top + chartHeight + 18);
        xLabel.setAttribute('text-anchor', 'middle'); xLabel.setAttribute('font-family', 'DM Sans');
        xLabel.setAttribute('font-size', '10'); xLabel.setAttribute('fill', 'rgba(245,240,232,0.72)');
        xLabel.textContent = item.label;
        addChartEnterClass(xLabel, 'chart-text-enter', 230 + i * 70); svg.appendChild(xLabel);
    });

    // y title
    const yTitleEl = document.createElementNS(ns, 'text');
    yTitleEl.setAttribute('x', 13); yTitleEl.setAttribute('y', margin.top + chartHeight / 2);
    yTitleEl.setAttribute('text-anchor', 'middle'); yTitleEl.setAttribute('font-family', 'Bebas Neue');
    yTitleEl.setAttribute('font-size', '11'); yTitleEl.setAttribute('letter-spacing', '0.08em');
    yTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitleEl.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitleEl.textContent = 'AVG ENGAGEMENT';
    addChartEnterClass(yTitleEl, 'chart-grid-enter', 240); svg.appendChild(yTitleEl);

    // x title
    const xTitleEl = document.createElementNS(ns, 'text');
    xTitleEl.setAttribute('x', margin.left + chartWidth / 2); xTitleEl.setAttribute('y', height - 6);
    xTitleEl.setAttribute('text-anchor', 'middle'); xTitleEl.setAttribute('font-family', 'Bebas Neue');
    xTitleEl.setAttribute('font-size', '11'); xTitleEl.setAttribute('letter-spacing', '0.08em');
    xTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)'); xTitleEl.textContent = 'MATCH OUTCOME';
    addChartEnterClass(xTitleEl, 'chart-text-enter', 260); svg.appendChild(xTitleEl);
}

function parseMatchDate(dateString) {
    const [day, month, year] = dateString.split('/').map(Number);
    return new Date(year, month - 1, day);
}

function addChartEnterClass(element, className, delayMs = 0) {
    if (!element) {
        return;
    }

    element.classList.add(className);
    element.style.setProperty('--chart-delay', `${Math.max(0, delayMs)}ms`);
}

function renderEngagementVsGoalsScatter() {
    const svg = document.getElementById('analysis-scatter-svg');
    if (!svg) {
        return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560;
    const height = 280;
    const margin = { top: 22, right: 26, bottom: 44, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    const maxGoals = Math.max(...matches.map(match => match.goalsHome + match.goalsAway), 1);

    const xPad = 24;
    const xScale = (goals) => margin.left + xPad + (goals / maxGoals) * (chartWidth - 2 * xPad);
    const yScale = (involvement) => margin.top + chartHeight - (involvement / 10) * chartHeight;

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth);
    xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 0);
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left);
    yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left);
    yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 40);
    svg.appendChild(yAxis);

    const yTicks = [0, 2, 4, 6, 8, 10];
    yTicks.forEach(tick => {
        const y = yScale(tick);

        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left);
        grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth);
        grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.1)');
        grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 70 + tick * 20);
        svg.appendChild(grid);

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', margin.left - 8);
        label.setAttribute('y', y + 4);
        label.setAttribute('text-anchor', 'end');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '10');
        label.setAttribute('fill', 'rgba(245,240,232,0.72)');
        label.textContent = tick;
        addChartEnterClass(label, 'chart-text-enter', 120 + tick * 28);
        svg.appendChild(label);
    });

    for (let goals = 0; goals <= maxGoals; goals++) {
        const x = xScale(goals);

        const tick = document.createElementNS(ns, 'line');
        tick.setAttribute('x1', x);
        tick.setAttribute('y1', margin.top + chartHeight);
        tick.setAttribute('x2', x);
        tick.setAttribute('y2', margin.top + chartHeight + 5);
        tick.setAttribute('stroke', 'rgba(245,240,232,0.45)');
        tick.setAttribute('stroke-width', '1');
        addChartEnterClass(tick, 'chart-grid-enter', 120 + goals * 24);
        svg.appendChild(tick);

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', x);
        label.setAttribute('y', margin.top + chartHeight + 18);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '10');
        label.setAttribute('fill', 'rgba(245,240,232,0.72)');
        label.textContent = goals;
        addChartEnterClass(label, 'chart-text-enter', 170 + goals * 24);
        svg.appendChild(label);
    }

    const xTitle = document.createElementNS(ns, 'text');
    xTitle.setAttribute('x', margin.left + chartWidth / 2);
    xTitle.setAttribute('y', height - 8);
    xTitle.setAttribute('text-anchor', 'middle');
    xTitle.setAttribute('font-family', 'Bebas Neue');
    xTitle.setAttribute('font-size', '11');
    xTitle.setAttribute('letter-spacing', '0.08em');
    xTitle.setAttribute('fill', 'rgba(245,240,232,0.82)');
    xTitle.textContent = 'TOTAL GOALS SCORED';
    addChartEnterClass(xTitle, 'chart-text-enter', 210);
    svg.appendChild(xTitle);

    const yTitle = document.createElementNS(ns, 'text');
    yTitle.setAttribute('x', 13);
    yTitle.setAttribute('y', margin.top + chartHeight / 2);
    yTitle.setAttribute('text-anchor', 'middle');
    yTitle.setAttribute('font-family', 'Bebas Neue');
    yTitle.setAttribute('font-size', '11');
    yTitle.setAttribute('letter-spacing', '0.08em');
    yTitle.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitle.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitle.textContent = 'ENGAGEMENT';
    addChartEnterClass(yTitle, 'chart-grid-enter', 230);
    svg.appendChild(yTitle);

    const collisionCounter = {};
    matches.forEach((match, index) => {
        const goals = match.goalsHome + match.goalsAway;
        const counter = collisionCounter[goals] || 0;
        collisionCounter[goals] = counter + 1;

        const jitter = ((counter % 5) - 2) * 2.4;
        const cx = xScale(goals) + jitter;
        const cy = yScale(match.involvement);

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', '5.5');
        dot.setAttribute('fill', emotionColors[match.emotion] || '#f0c040');
        dot.setAttribute('stroke', '#f5f0e8');
        dot.setAttribute('stroke-width', '1.4');
        dot.classList.add('analysis-chart-dot');
        addChartEnterClass(dot, 'chart-dot-enter', 260 + index * 55);

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${match.home} vs ${match.away}\nGoals: ${goals}\nEngagement: ${match.involvement}`;
        dot.appendChild(title);

        svg.appendChild(dot);
    });
}

function renderEngagementByEmotionChart() {
    const svg = document.getElementById('engagement-by-emotion-svg');
    if (!svg) {
        return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560;
    const height = 280;
    const margin = { top: 20, right: 18, bottom: 50, left: 44 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    const emotionOrder = ['Happy', 'Sad', 'Entertained', 'Neutral'];
    const emotionStats = emotionOrder.map(emotion => {
        const filtered = matches.filter(match => match.emotion === emotion);
        const avg = filtered.length
            ? filtered.reduce((sum, match) => sum + match.involvement, 0) / filtered.length
            : 0;
        return { emotion, average: avg };
    }).sort((left, right) => {
        if (left.average !== right.average) {
            return left.average - right.average;
        }

        return left.emotion.localeCompare(right.emotion);
    });

    const maxEngagement = 10;
    const bandWidth = chartWidth / emotionStats.length;
    const barPadding = 30;
    const actualBarWidth = Math.max(10, bandWidth - 2 * barPadding);

    const yScale = (value) => margin.top + chartHeight - (value / maxEngagement) * chartHeight;

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left);
    yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left);
    yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 0);
    svg.appendChild(yAxis);

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth);
    xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 40);
    svg.appendChild(xAxis);

    for (let tick = 0; tick <= maxEngagement; tick += 2) {
        const y = yScale(tick);

        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left);
        grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth);
        grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.1)');
        grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 70 + tick * 22);
        svg.appendChild(grid);

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', margin.left - 8);
        label.setAttribute('y', y + 4);
        label.setAttribute('text-anchor', 'end');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '10');
        label.setAttribute('fill', 'rgba(245,240,232,0.72)');
        label.textContent = tick;
        addChartEnterClass(label, 'chart-text-enter', 110 + tick * 26);
        svg.appendChild(label);
    }

    emotionStats.forEach((item, index) => {
        const x = margin.left + index * bandWidth + barPadding;
        const y = yScale(item.average);
        const heightValue = margin.top + chartHeight - y;

        const bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('x', x);
        bar.setAttribute('y', y);
        bar.setAttribute('width', actualBarWidth);
        bar.setAttribute('height', Math.max(1, heightValue));
        bar.setAttribute('rx', '3');
        bar.setAttribute('fill', emotionColors[item.emotion] || 'rgba(186,152,80,0.65)');
        bar.setAttribute('stroke', 'none');
        bar.setAttribute('opacity', '0.78');
        addChartEnterClass(bar, 'chart-bar-enter', 170 + index * 85);

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${item.emotion}\nAverage engagement: ${item.average.toFixed(1)}`;
        bar.appendChild(title);

        svg.appendChild(bar);

        const valLabel = document.createElementNS(ns, 'text');
        valLabel.setAttribute('x', x + actualBarWidth / 2);
        valLabel.setAttribute('y', y - 5);
        valLabel.setAttribute('text-anchor', 'middle');
        valLabel.setAttribute('font-family', 'DM Sans');
        valLabel.setAttribute('font-size', '10');
        valLabel.setAttribute('fill', 'rgba(186,152,80,0.9)');
        valLabel.textContent = item.average.toFixed(1);
        addChartEnterClass(valLabel, 'chart-text-enter', 200 + index * 85);
        svg.appendChild(valLabel);

        const xLabel = document.createElementNS(ns, 'text');
        xLabel.setAttribute('x', x + actualBarWidth / 2);
        xLabel.setAttribute('y', margin.top + chartHeight + 18);
        xLabel.setAttribute('text-anchor', 'middle');
        xLabel.setAttribute('font-family', 'DM Sans');
        xLabel.setAttribute('font-size', '10');
        xLabel.setAttribute('fill', 'rgba(245,240,232,0.72)');
        xLabel.textContent = item.emotion;
        addChartEnterClass(xLabel, 'chart-text-enter', 220 + index * 80);
        svg.appendChild(xLabel);
    });

    const xTitle = document.createElementNS(ns, 'text');
    xTitle.setAttribute('x', margin.left + chartWidth / 2);
    xTitle.setAttribute('y', height - 8);
    xTitle.setAttribute('text-anchor', 'middle');
    xTitle.setAttribute('font-family', 'Bebas Neue');
    xTitle.setAttribute('font-size', '11');
    xTitle.setAttribute('letter-spacing', '0.08em');
    xTitle.setAttribute('fill', 'rgba(245,240,232,0.82)');
    xTitle.textContent = 'EMOTIONAL STATE';
    addChartEnterClass(xTitle, 'chart-text-enter', 260);
    svg.appendChild(xTitle);

    const yTitle = document.createElementNS(ns, 'text');
    yTitle.setAttribute('x', 13);
    yTitle.setAttribute('y', margin.top + chartHeight / 2);
    yTitle.setAttribute('text-anchor', 'middle');
    yTitle.setAttribute('font-family', 'Bebas Neue');
    yTitle.setAttribute('font-size', '11');
    yTitle.setAttribute('letter-spacing', '0.08em');
    yTitle.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitle.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitle.textContent = 'AVG ENGAGEMENT';
    addChartEnterClass(yTitle, 'chart-grid-enter', 280);
    svg.appendChild(yTitle);
}

function renderEngagementByFantasyChart() {
    const svg = document.getElementById('engagement-by-fantasy-svg');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560, height = 280;
    const margin = { top: 30, right: 26, bottom: 44, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    const maxFantasy = Math.max(...matches.map(m => m.fantacalcioHome + m.fantacalcioAway), 1);

    const xPad = 24;
    const xScale = (f) => margin.left + xPad + (f / maxFantasy) * (chartWidth - 2 * xPad);
    const yScale = (e) => margin.top + chartHeight - (e / 10) * chartHeight;

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left); yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left); yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 0); svg.appendChild(yAxis);

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left); xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth); xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)'); xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 40); svg.appendChild(xAxis);

    const yTitleEl = document.createElementNS(ns, 'text');
    yTitleEl.setAttribute('x', 13);
    yTitleEl.setAttribute('y', margin.top + chartHeight / 2);
    yTitleEl.setAttribute('text-anchor', 'middle');
    yTitleEl.setAttribute('font-family', 'Bebas Neue');
    yTitleEl.setAttribute('font-size', '11');
    yTitleEl.setAttribute('letter-spacing', '0.08em');
    yTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitleEl.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitleEl.textContent = 'ENGAGEMENT';
    addChartEnterClass(yTitleEl, 'chart-grid-enter', 80); svg.appendChild(yTitleEl);

    [0, 2, 4, 6, 8, 10].forEach((tick, ti) => {
        const y = yScale(tick);
        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left); grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth); grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.12)'); grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 70 + ti * 20); svg.appendChild(grid);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', margin.left - 10); lbl.setAttribute('y', y + 4);
        lbl.setAttribute('text-anchor', 'end'); lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10'); lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = tick; addChartEnterClass(lbl, 'chart-text-enter', 120 + ti * 28); svg.appendChild(lbl);
    });

    for (let f = 0; f <= maxFantasy; f++) {
        const x = xScale(f);
        const tick = document.createElementNS(ns, 'line');
        tick.setAttribute('x1', x); tick.setAttribute('y1', margin.top + chartHeight);
        tick.setAttribute('x2', x); tick.setAttribute('y2', margin.top + chartHeight + 5);
        tick.setAttribute('stroke', 'rgba(245,240,232,0.45)'); tick.setAttribute('stroke-width', '1');
        addChartEnterClass(tick, 'chart-grid-enter', 130 + f * 20); svg.appendChild(tick);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', x); lbl.setAttribute('y', margin.top + chartHeight + 18);
        lbl.setAttribute('text-anchor', 'middle'); lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10'); lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = f; addChartEnterClass(lbl, 'chart-text-enter', 160 + f * 24); svg.appendChild(lbl);
    }

    const xTitleEl = document.createElementNS(ns, 'text');
    xTitleEl.setAttribute('x', margin.left + chartWidth / 2); xTitleEl.setAttribute('y', height - 6);
    xTitleEl.setAttribute('text-anchor', 'middle'); xTitleEl.setAttribute('font-family', 'Bebas Neue');
    xTitleEl.setAttribute('font-size', '11'); xTitleEl.setAttribute('letter-spacing', '0.08em');
    xTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)'); xTitleEl.textContent = 'FANTASY PLAYERS IN MATCH';
    addChartEnterClass(xTitleEl, 'chart-text-enter', 200); svg.appendChild(xTitleEl);

    const collisionMap = {};
    matches.forEach((match, index) => {
        const f = match.fantacalcioHome + match.fantacalcioAway;
        const key = `${f}-${match.involvement}`;
        const count = collisionMap[key] || 0;
        collisionMap[key] = count + 1;
        const jitter = ((count % 5) - 2) * 2.8;
        const cx = xScale(f) + jitter;
        const cy = yScale(match.involvement);

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', cx); dot.setAttribute('cy', cy);
        dot.setAttribute('r', '5.5');
        dot.setAttribute('fill', emotionColors[match.emotion] || '#f0c040');
        dot.setAttribute('stroke', '#f5f0e8'); dot.setAttribute('stroke-width', '1.4');
        dot.classList.add('analysis-chart-dot');
        addChartEnterClass(dot, 'chart-dot-enter', 240 + index * 55);

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${match.home} vs ${match.away}\nFantasy players: ${f}\nEngagement: ${match.involvement}`;
        dot.appendChild(title);
        svg.appendChild(dot);
    });
}

function renderFantasyPlayersPerGoalsChart() {
    const svg = document.getElementById('fantasy-per-goals-svg');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560;
    const height = 280;
    const margin = { top: 30, right: 26, bottom: 44, left: 54 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    const maxGoals = Math.max(...matches.map(m => m.goalsHome + m.goalsAway), 1);
    const maxFantasy = Math.max(...matches.map(m => m.fantacalcioHome + m.fantacalcioAway), 1);

    const xPad = 24;
    const xScale = (goals) => margin.left + xPad + (goals / maxGoals) * (chartWidth - 2 * xPad);
    const yScale = (fantasyPlayers) => margin.top + chartHeight - (fantasyPlayers / maxFantasy) * chartHeight;

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left);
    yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left);
    yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 0);
    svg.appendChild(yAxis);

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth);
    xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 40);
    svg.appendChild(xAxis);

    const yTitleEl = document.createElementNS(ns, 'text');
    yTitleEl.setAttribute('x', 13);
    yTitleEl.setAttribute('y', margin.top + chartHeight / 2);
    yTitleEl.setAttribute('text-anchor', 'middle');
    yTitleEl.setAttribute('font-family', 'Bebas Neue');
    yTitleEl.setAttribute('font-size', '11');
    yTitleEl.setAttribute('letter-spacing', '0.08em');
    yTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitleEl.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitleEl.textContent = 'FANTASY PLAYERS';
    addChartEnterClass(yTitleEl, 'chart-grid-enter', 80);
    svg.appendChild(yTitleEl);

    for (let tick = 0; tick <= maxFantasy; tick++) {
        const y = yScale(tick);
        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left);
        grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth);
        grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.12)');
        grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 70 + tick * 18);
        svg.appendChild(grid);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', margin.left - 10);
        lbl.setAttribute('y', y + 4);
        lbl.setAttribute('text-anchor', 'end');
        lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10');
        lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = tick;
        addChartEnterClass(lbl, 'chart-text-enter', 115 + tick * 22);
        svg.appendChild(lbl);
    }

    for (let goals = 0; goals <= maxGoals; goals++) {
        const x = xScale(goals);
        const tick = document.createElementNS(ns, 'line');
        tick.setAttribute('x1', x);
        tick.setAttribute('y1', margin.top + chartHeight);
        tick.setAttribute('x2', x);
        tick.setAttribute('y2', margin.top + chartHeight + 5);
        tick.setAttribute('stroke', 'rgba(245,240,232,0.45)');
        tick.setAttribute('stroke-width', '1');
        addChartEnterClass(tick, 'chart-grid-enter', 130 + goals * 20);
        svg.appendChild(tick);

        const lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', x);
        lbl.setAttribute('y', margin.top + chartHeight + 18);
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('font-family', 'DM Sans');
        lbl.setAttribute('font-size', '10');
        lbl.setAttribute('fill', 'rgba(245,240,232,0.72)');
        lbl.textContent = goals;
        addChartEnterClass(lbl, 'chart-text-enter', 160 + goals * 24);
        svg.appendChild(lbl);
    }

    const xTitleEl = document.createElementNS(ns, 'text');
    xTitleEl.setAttribute('x', margin.left + chartWidth / 2);
    xTitleEl.setAttribute('y', height - 6);
    xTitleEl.setAttribute('text-anchor', 'middle');
    xTitleEl.setAttribute('font-family', 'Bebas Neue');
    xTitleEl.setAttribute('font-size', '11');
    xTitleEl.setAttribute('letter-spacing', '0.08em');
    xTitleEl.setAttribute('fill', 'rgba(245,240,232,0.82)');
    xTitleEl.textContent = 'TOTAL GOALS SCORED';
    addChartEnterClass(xTitleEl, 'chart-text-enter', 205);
    svg.appendChild(xTitleEl);

    const collisionMap = {};
    matches.forEach((match, index) => {
        const totalGoals = match.goalsHome + match.goalsAway;
        const totalFantasyPlayers = match.fantacalcioHome + match.fantacalcioAway;
        const key = `${totalGoals}-${totalFantasyPlayers}`;
        const count = collisionMap[key] || 0;
        collisionMap[key] = count + 1;

        const jitterX = ((count % 5) - 2) * 2.8;
        const jitterY = (Math.floor(count / 5) % 3 - 1) * 2.2;
        const cx = xScale(totalGoals) + jitterX;
        const cy = yScale(totalFantasyPlayers) + jitterY;

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', '5.5');
        dot.setAttribute('fill', emotionColors[match.emotion] || '#f0c040');
        dot.setAttribute('stroke', '#f5f0e8');
        dot.setAttribute('stroke-width', '1.4');
        dot.classList.add('analysis-chart-dot');
        addChartEnterClass(dot, 'chart-dot-enter', 240 + index * 55);

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${match.home} vs ${match.away}\nGoals: ${totalGoals}\nFantasy players: ${totalFantasyPlayers}`;
        dot.appendChild(title);
        svg.appendChild(dot);
    });
}


function initializeTeamStatisticsSection() {
    const picker = document.getElementById('team-badge-picker');
    if (!picker) {
        return;
    }

    const teams = collectTeams();
    picker.innerHTML = '';

    if (!teams.length) {
        const msg = document.createElement('p');
        msg.className = 'analysis-subtitle';
        msg.textContent = 'No teams with at least 2 matches recorded.';
        picker.appendChild(msg);
        return;
    }

    teams.forEach(team => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'team-badge-btn';
        btn.dataset.team = team;
        btn.setAttribute('aria-label', `View statistics for ${team}`);
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', 'false');

        const media = document.createElement('div');
        media.className = 'team-badge-btn-media';

        const badgeFile = resolveBadgeFile(team);
        if (badgeFile) {
            const img = document.createElement('img');
            img.src = getBadgeAssetPath(badgeFile);
            img.alt = team;
            img.className = 'team-badge-btn-img';
            const badgeScaleFactor = getBadgeScale(team);
            img.style.width = `${Math.round(badgeScaleFactor * 100)}%`;
            img.style.height = `${Math.round(badgeScaleFactor * 100)}%`;
            media.appendChild(img);
        } else {
            const fallback = document.createElement('span');
            fallback.className = 'team-badge-btn-fallback';
            fallback.textContent = getTeamInitials(team);
            media.appendChild(fallback);
        }

        btn.appendChild(media);

        const label = document.createElement('span');
        label.className = 'team-badge-btn-label';
        label.textContent = team;
        btn.appendChild(label);

        btn.addEventListener('click', () => {
            selectTeamBadge(team);
            updateTeamStatistics(team);
        });

        picker.appendChild(btn);
    });

    if (teams.length > 0) {
        picker.dataset.defaultTeam = teams[0];
    }
}

function selectTeamBadge(teamName) {
    const btns = document.querySelectorAll('.team-badge-btn');
    btns.forEach(btn => {
        const isSelected = btn.dataset.team === teamName;
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });
}

function collectTeams() {
    const teamCounts = {};
    matches.forEach(match => {
        teamCounts[match.home] = (teamCounts[match.home] || 0) + 1;
        teamCounts[match.away] = (teamCounts[match.away] || 0) + 1;
    });

    return Object.entries(teamCounts)
        .filter(([, count]) => count >= 2)
        .map(([team]) => team)
        .sort((left, right) => left.localeCompare(right));
}

function updateTeamStatistics(teamName) {
    const teamMatches = matches.filter(match => match.home === teamName || match.away === teamName);

    const countElement = document.getElementById('team-matches-count');
    const avgElement = document.getElementById('team-avg-engagement');
    const goalsElement = document.getElementById('team-goals-for-against');
    const recordElement = document.getElementById('team-record');

    if (!countElement || !avgElement || !goalsElement || !recordElement) {
        return;
    }

    const totalMatches = teamMatches.length;
    const totalEngagement = teamMatches.reduce((sum, match) => sum + match.involvement, 0);
    const averageEngagement = totalMatches > 0 ? totalEngagement / totalMatches : 0;

    const aggregate = teamMatches.reduce((summary, match) => {
        const perspective = getTeamPerspective(match, teamName);
        summary.goalsFor += perspective.goalsFor;
        summary.goalsAgainst += perspective.goalsAgainst;
        if (perspective.result === 'W') summary.wins += 1;
        if (perspective.result === 'D') summary.draws += 1;
        if (perspective.result === 'L') summary.losses += 1;
        return summary;
    }, { goalsFor: 0, goalsAgainst: 0, wins: 0, draws: 0, losses: 0 });

    countElement.textContent = totalMatches;
    avgElement.textContent = averageEngagement.toFixed(1);
    goalsElement.textContent = `${aggregate.goalsFor} / ${aggregate.goalsAgainst}`;
    recordElement.textContent = `${aggregate.wins}-${aggregate.draws}-${aggregate.losses}`;

    renderTeamEngagementChart(teamMatches, teamName);
    renderTeamEmotionChart(teamMatches);
}

function getTeamPerspective(match, teamName) {
    const isHome = match.home === teamName;
    const goalsFor = isHome ? match.goalsHome : match.goalsAway;
    const goalsAgainst = isHome ? match.goalsAway : match.goalsHome;
    const result = goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D';

    return { goalsFor, goalsAgainst, result };
}

function renderTeamEngagementChart(teamMatches, teamName) {
    const svg = document.getElementById('team-engagement-svg');
    if (!svg) {
        return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560;
    const height = 280;
    const margin = { top: 22, right: 20, bottom: 52, left: 44 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const sorted = [...teamMatches].sort((left, right) => parseMatchDate(left.date) - parseMatchDate(right.date));
    if (!sorted.length) {
        return;
    }

    const xPad = 28;
    const xScale = (index) => {
        if (sorted.length === 1) return margin.left + chartWidth / 2;
        return margin.left + xPad + (index / (sorted.length - 1)) * (chartWidth - 2 * xPad);
    };
    const yScale = (value) => margin.top + chartHeight - (value / 10) * chartHeight;

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth);
    xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 0);
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left);
    yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left);
    yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 40);
    svg.appendChild(yAxis);

    [0, 2, 4, 6, 8, 10].forEach(tick => {
        const y = yScale(tick);

        const grid = document.createElementNS(ns, 'line');
        grid.setAttribute('x1', margin.left);
        grid.setAttribute('y1', y);
        grid.setAttribute('x2', margin.left + chartWidth);
        grid.setAttribute('y2', y);
        grid.setAttribute('stroke', 'rgba(245,240,232,0.1)');
        grid.setAttribute('stroke-width', '1');
        addChartEnterClass(grid, 'chart-grid-enter', 80 + tick * 24);
        svg.appendChild(grid);

        const tickLabel = document.createElementNS(ns, 'text');
        tickLabel.setAttribute('x', margin.left - 8);
        tickLabel.setAttribute('y', y + 4);
        tickLabel.setAttribute('text-anchor', 'end');
        tickLabel.setAttribute('font-family', 'DM Sans');
        tickLabel.setAttribute('font-size', '10');
        tickLabel.setAttribute('fill', 'rgba(245,240,232,0.72)');
        tickLabel.textContent = tick;
        svg.appendChild(tickLabel);
    });

    const yTitle = document.createElementNS(ns, 'text');
    yTitle.setAttribute('x', 13);
    yTitle.setAttribute('y', margin.top + chartHeight / 2);
    yTitle.setAttribute('text-anchor', 'middle');
    yTitle.setAttribute('font-family', 'Bebas Neue');
    yTitle.setAttribute('font-size', '11');
    yTitle.setAttribute('letter-spacing', '0.08em');
    yTitle.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitle.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitle.textContent = 'ENGAGEMENT';
    svg.appendChild(yTitle);

    const points = sorted.map((match, index) => `${xScale(index)},${yScale(match.involvement)}`);
    const path = document.createElementNS(ns, 'polyline');
    path.setAttribute('points', points.join(' '));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#ba9850');
    path.setAttribute('stroke-width', '2.2');
    svg.appendChild(path);
    const lineLen = path.getTotalLength ? Math.ceil(path.getTotalLength()) : 1200;
    path.setAttribute('stroke-dasharray', lineLen);
    path.setAttribute('stroke-dashoffset', lineLen);
    path.style.setProperty('--line-length', lineLen);
    addChartEnterClass(path, 'chart-line-enter', 60);

    sorted.forEach((match, index) => {
        const cx = xScale(index);
        const cy = yScale(match.involvement);
        const opponent = match.home === teamName ? match.away : match.home;

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', '4.8');
        dot.setAttribute('fill', emotionColors[match.emotion] || '#ba9850');
        dot.setAttribute('stroke', '#eef2eb');
        dot.setAttribute('stroke-width', '1.2');
        dot.classList.add('analysis-chart-dot');
        addChartEnterClass(dot, 'chart-dot-enter', 230 + index * 70);

        const title = document.createElementNS(ns, 'title');
        title.textContent = `${teamName} vs ${opponent} (${match.date})\nEngagement: ${match.involvement}`;
        dot.appendChild(title);

        svg.appendChild(dot);

        const xLabel = document.createElementNS(ns, 'text');
        xLabel.setAttribute('x', cx);
        xLabel.setAttribute('y', margin.top + chartHeight + 16);
        xLabel.setAttribute('text-anchor', 'middle');
        xLabel.setAttribute('font-family', 'DM Sans');
        xLabel.setAttribute('font-size', '9');
        xLabel.setAttribute('fill', 'rgba(245,240,232,0.7)');
        xLabel.textContent = getShortName(opponent);
        addChartEnterClass(xLabel, 'chart-text-enter', 270 + index * 60);
        svg.appendChild(xLabel);
    });
}

function renderTeamEmotionChart(teamMatches) {
    const svg = document.getElementById('team-emotion-svg');
    if (!svg) {
        return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';

    const width = 560;
    const height = 280;
    const margin = { top: 24, right: 20, bottom: 54, left: 44 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const orderedEmotions = ['Happy', 'Sad', 'Entertained', 'Neutral'];
    const counts = orderedEmotions.map(emotion => ({
        emotion,
        count: teamMatches.filter(match => match.emotion === emotion).length
    }));
    const maxCount = Math.max(...counts.map(item => item.count), 1);

    const xAxis = document.createElementNS(ns, 'line');
    xAxis.setAttribute('x1', margin.left);
    xAxis.setAttribute('y1', margin.top + chartHeight);
    xAxis.setAttribute('x2', margin.left + chartWidth);
    xAxis.setAttribute('y2', margin.top + chartHeight);
    xAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    xAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(xAxis, 'chart-grid-enter', 0);
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS(ns, 'line');
    yAxis.setAttribute('x1', margin.left);
    yAxis.setAttribute('y1', margin.top);
    yAxis.setAttribute('x2', margin.left);
    yAxis.setAttribute('y2', margin.top + chartHeight);
    yAxis.setAttribute('stroke', 'rgba(245,240,232,0.45)');
    yAxis.setAttribute('stroke-width', '1.2');
    addChartEnterClass(yAxis, 'chart-grid-enter', 40);
    svg.appendChild(yAxis);

    const bandWidth = chartWidth / counts.length;
    const barPad = 16;
    const teamBarWidth = Math.max(14, bandWidth - 2 * barPad);

    const maxCountTick = Math.ceil(maxCount);
    for (let tick = 0; tick <= maxCountTick; tick++) {
        const y = margin.top + chartHeight - (tick / maxCount) * chartHeight;

        const tickLine = document.createElementNS(ns, 'line');
        tickLine.setAttribute('x1', margin.left);
        tickLine.setAttribute('y1', y);
        tickLine.setAttribute('x2', margin.left + chartWidth);
        tickLine.setAttribute('y2', y);
        tickLine.setAttribute('stroke', 'rgba(245,240,232,0.1)');
        tickLine.setAttribute('stroke-width', '1');
        svg.appendChild(tickLine);

        const tickLabel = document.createElementNS(ns, 'text');
        tickLabel.setAttribute('x', margin.left - 8);
        tickLabel.setAttribute('y', y + 4);
        tickLabel.setAttribute('text-anchor', 'end');
        tickLabel.setAttribute('font-family', 'DM Sans');
        tickLabel.setAttribute('font-size', '10');
        tickLabel.setAttribute('fill', 'rgba(245,240,232,0.72)');
        tickLabel.textContent = tick;
        svg.appendChild(tickLabel);
    }

    const yTitle2 = document.createElementNS(ns, 'text');
    yTitle2.setAttribute('x', 13);
    yTitle2.setAttribute('y', margin.top + chartHeight / 2);
    yTitle2.setAttribute('text-anchor', 'middle');
    yTitle2.setAttribute('font-family', 'Bebas Neue');
    yTitle2.setAttribute('font-size', '11');
    yTitle2.setAttribute('letter-spacing', '0.08em');
    yTitle2.setAttribute('fill', 'rgba(245,240,232,0.82)');
    yTitle2.setAttribute('transform', `rotate(-90, 13, ${margin.top + chartHeight / 2})`);
    yTitle2.textContent = 'MATCHES';
    svg.appendChild(yTitle2);

    counts.forEach((item, index) => {
        const barHeight = (item.count / maxCount) * chartHeight;
        const x = margin.left + index * bandWidth + barPad;
        const y = margin.top + chartHeight - barHeight;

        const bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('x', x);
        bar.setAttribute('y', y);
        bar.setAttribute('width', teamBarWidth);
        bar.setAttribute('height', Math.max(1, barHeight));
        bar.setAttribute('rx', '4');
        bar.setAttribute('fill', emotionColors[item.emotion] || '#ba9850');
        bar.setAttribute('opacity', '0.92');
        addChartEnterClass(bar, 'chart-bar-enter', 130 + index * 90);
        svg.appendChild(bar);

        const value = document.createElementNS(ns, 'text');
        value.setAttribute('x', x + teamBarWidth / 2);
        value.setAttribute('y', y - 6);
        value.setAttribute('text-anchor', 'middle');
        value.setAttribute('font-family', 'DM Sans');
        value.setAttribute('font-size', '10');
        value.setAttribute('fill', 'rgba(245,240,232,0.78)');
        value.textContent = item.count;
        addChartEnterClass(value, 'chart-text-enter', 190 + index * 85);
        svg.appendChild(value);

        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', x + teamBarWidth / 2);
        label.setAttribute('y', margin.top + chartHeight + 18);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-family', 'DM Sans');
        label.setAttribute('font-size', '9');
        label.setAttribute('fill', 'rgba(245,240,232,0.72)');
        label.textContent = item.emotion;
        addChartEnterClass(label, 'chart-text-enter', 220 + index * 85);
        svg.appendChild(label);
    });
}


function applyDynamicBackgroundAccentFromEmotion(emotion) {
    const baseColor = emotionColors[emotion] || '#ba9850';
    const accent = hexToRgba(baseColor, 0.16);
    document.documentElement.style.setProperty('--dynamic-accent', accent);
}

function hexToRgba(hex, alpha) {
    const normalized = String(hex).replace('#', '');
    if (normalized.length !== 6) {
        return `rgba(186, 152, 80, ${alpha})`;
    }

    const red = parseInt(normalized.slice(0, 2), 16);
    const green = parseInt(normalized.slice(2, 4), 16);
    const blue = parseInt(normalized.slice(4, 6), 16);

    if ([red, green, blue].some(value => Number.isNaN(value))) {
        return `rgba(186, 152, 80, ${alpha})`;
    }

    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

// === SECTION: EXPORT CHARTS ===

const EXPORT_SCALE_CANDIDATES = [4, 3, 2];
const TEAM_CARD_FALLBACK_SCALE_CANDIDATES = [3, 2, 1.5, 1];
const EXPORTABLE_SVG_IDS = [
    'scatterplot-svg',
    'pitch-svg',
    'analysis-scatter-svg',
    'engagement-by-fantasy-svg',
    'engagement-by-emotion-svg',
    'fantasy-per-goals-svg'
];

function initializeExportControls() {
    const exportAllPlotsButton = document.getElementById('export-all-plots');

    if (exportAllPlotsButton) {
        exportAllPlotsButton.addEventListener('click', async () => {
            await exportAllPlotsWithPicker(exportAllPlotsButton);
        });
    }
}

async function exportAllPlotsWithPicker(triggerButton) {
    maybeWarnFileProtocolExportLimitations();

    const originalLabel = triggerButton ? triggerButton.textContent : '';
    const canUseDirectoryPicker = typeof window.showDirectoryPicker === 'function';
    let directoryHandle = null;

    if (triggerButton) {
        triggerButton.disabled = true;
        triggerButton.textContent = canUseDirectoryPicker ? 'Choose destination...' : 'Preparing export...';
    }

    try {
        if (canUseDirectoryPicker) {
            try {
                directoryHandle = await requestDirectoryHandleForExport();
            } catch (pickerError) {
                if (pickerError && pickerError.name === 'AbortError') {
                    return;
                }

                console.warn('Directory picker unavailable for this context. Falling back to browser downloads.', pickerError);
                directoryHandle = null;
            }
        }

        if (triggerButton) {
            triggerButton.textContent = 'Preparing export...';
        }

        await ensureExportContextReady();
        const assets = await collectAllExportAssets();

        if (!assets.length) {
            alert('No exportable charts were found on the page.');
            return;
        }

        const saveResult = await saveAssetsToUserLocation(assets, directoryHandle);
        if (!saveResult) {
            return;
        }

        if (saveResult.method === 'directory') {
            alert(`Saved ${assets.length} files to the selected folder.`);
        } else {
            alert(`Started ${assets.length} browser downloads. If the browser blocks multiple files, allow automatic downloads for this site and run again.`);
        }
    } catch (error) {
        if (error && error.name === 'AbortError') {
            return;
        }
        console.error('Unable to export plots', error);
        alert('Unable to export plots. Open the console for details.');
    } finally {
        if (triggerButton) {
            triggerButton.disabled = false;
            triggerButton.textContent = originalLabel;
        }
    }
}

async function requestDirectoryHandleForExport() {
    if (typeof window.showDirectoryPicker !== 'function') {
        return null;
    }

    try {
        return await window.showDirectoryPicker({ mode: 'readwrite' });
    } catch (error) {
        if (error && error.name === 'TypeError') {
            return window.showDirectoryPicker();
        }

        throw error;
    }
}

async function ensureExportContextReady() {
    renderAggregatedAnalysis();

    const selectedBadgeBtn = document.querySelector('.team-badge-btn.is-selected');
    const firstBadgeBtn = document.querySelector('.team-badge-btn');
    const activeBtn = selectedBadgeBtn || firstBadgeBtn;
    const selectedTeam = activeBtn && activeBtn.dataset.team;
    if (selectedTeam) {
        if (!selectedBadgeBtn) selectTeamBadge(selectedTeam);
        updateTeamStatistics(selectedTeam);
    }

    const matchSelect = document.getElementById('match-select');
    if (matchSelect) {
        if (matchSelect.value === '') {
            currentMatchId = null;
            updateScatterplotSelection(-1);
            displayAverageInvolvement();
        } else {
            const matchId = Number(matchSelect.value);
            if (!Number.isNaN(matchId)) {
                showMatch(matchId);
            }
        }
    }

    await waitForExportTick(900);
}

async function collectAllExportAssets() {
    const assets = [];
    const svgElements = getExportableSvgElements();

    for (const svgElement of svgElements) {
        const pngBlob = await svgElementToPngBlob(svgElement);
        assets.push({
            fileName: `${getExportFileNameBase(svgElement)}.png`,
            blob: pngBlob
        });
    }

    const cardTargets = getSectionCardTargetsForExport();
    for (const target of cardTargets) {
        const asset = await captureCardAsAsset(target);
        if (asset) {
            assets.push(asset);
        }
    }

    return assets;
}

function getSectionCardTargetsForExport() {
    return [
        {
            elementId: 'legend-section',
            fileName: 'section1_legend_card.png'
        },
        {
            elementId: 'team-layout',
            fileName: `section3_team_statistics_${getSelectedTeamLabelForFileName()}_card.png`
        }
    ];
}

function getSelectedTeamLabelForFileName() {
    const selectedBadge = document.querySelector('.team-badge-btn.is-selected');
    const teamLabel = selectedBadge && selectedBadge.dataset.team
        ? selectedBadge.dataset.team
        : 'selected_team';

    return slugifyFilePart(teamLabel);
}

function slugifyFilePart(value) {
    return String(value || 'item')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'item';
}

async function captureCardAsAsset(target) {
    const element = document.getElementById(target.elementId);
    if (!element) {
        return null;
    }

    if (target.elementId === 'right-wrapper') {
        const pitchSvg = document.getElementById('pitch-svg');
        if (pitchSvg) {
            await waitForSvgReadyForExport(pitchSvg);
        }
    }

    await waitForElementImagesLoaded(element);

    await waitForExportTick(120);
    let blob = null;

    try {
        blob = await captureElementAsPngBlob(element);
    } catch (error) {
        if (target.elementId !== 'team-layout') {
            throw error;
        }

        console.warn('Primary capture failed for section 3 card. Retrying with direct capture fallback.', error);
        blob = await captureElementDirectAsPngBlob(element);
    }

    return {
        fileName: target.fileName,
        blob
    };
}

async function captureElementAsPngBlob(element) {
    if (typeof window.html2canvas !== 'function') {
        throw new Error('html2canvas is not available.');
    }

    // Pre-convert SVG charts from the live DOM to PNG data URLs so html2canvas
    // receives raster images instead of SVG-in-img, which it cannot render reliably.
    const svgPngMap = new Map();
    for (const svgNode of element.querySelectorAll('svg')) {
        if (!svgNode.id || svgNode.querySelectorAll('image').length > 0) continue;
        try {
            const pngBlob = await svgElementToPngBlob(svgNode);
            svgPngMap.set(svgNode.id, await blobToDataUrl(pngBlob));
        } catch (e) {
            console.warn('Could not pre-convert SVG chart to PNG for card export:', svgNode.id, e);
        }
    }

    const { host, clone } = createOffscreenCaptureClone(element);

    try {
        // Swap each SVG in the clone with its pre-rendered PNG image.
        for (const [svgId, pngDataUrl] of svgPngMap) {
            const clonedSvg = clone.querySelector(`#${svgId}`);
            if (clonedSvg && clonedSvg.parentNode) {
                const img = document.createElement('img');
                img.src = pngDataUrl;
                img.style.display = 'block';
                img.style.width = '100%';
                img.style.height = 'auto';
                await new Promise(resolve => { img.onload = img.onerror = () => resolve(); });
                clonedSvg.parentNode.replaceChild(img, clonedSvg);
            }
        }

        await prepareCloneForSafeCanvasExport(clone);
        await waitForElementImagesLoaded(clone);
        await waitForExportTick(70);

        try {
            return await renderHtmlElementToPngBlob(clone);
        } catch (error) {
            if (!isTaintedCanvasError(error)) {
                throw error;
            }

            stripImagesForSafeCloneCapture(clone);
            await waitForExportTick(50);
            return await renderHtmlElementToPngBlob(clone);
        }
    } finally {
        host.remove();
    }
}

async function captureElementDirectAsPngBlob(element) {
    if (typeof window.html2canvas !== 'function') {
        throw new Error('html2canvas is not available.');
    }

    await waitForElementImagesLoaded(element);

    let lastError = null;
    for (const scale of TEAM_CARD_FALLBACK_SCALE_CANDIDATES) {
        try {
            const canvas = await window.html2canvas(element, {
                backgroundColor: null,
                scale,
                useCORS: true,
                allowTaint: false,
                logging: false
            });

            const context = canvas.getContext('2d');
            if (context) {
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';
            }

            return await canvasToPngBlob(canvas, 'Unable to generate PNG image data for section 3 card export.');
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error('Unable to render section 3 card as PNG.');
}

function createOffscreenCaptureClone(element) {
    const rect = element.getBoundingClientRect();
    const host = document.createElement('div');
    host.style.position = 'fixed';
    host.style.left = '-20000px';
    host.style.top = '0';
    host.style.pointerEvents = 'none';
    host.style.opacity = '1';
    host.style.zIndex = '-1';

    const width = Math.max(1, Math.round(rect.width || element.offsetWidth || 1));
    host.style.width = `${width}px`;

    const clone = element.cloneNode(true);
    clone.style.width = `${width}px`;
    clone.style.maxWidth = 'none';

    host.appendChild(clone);
    document.body.appendChild(host);
    return { host, clone };
}

async function inlineSvgChartsAsImages(cloneRoot) {
    const svgNodes = Array.from(cloneRoot.querySelectorAll('svg'));
    for (const svgNode of svgNodes) {
        if (!svgNode.id) continue;
        if (svgNode.querySelectorAll('image').length > 0) continue;
        try {
            svgNode.querySelectorAll('*').forEach(el => {
                el.style.animation = 'none';
                el.style.animationDelay = '0ms';
                el.style.opacity = '1';
                el.style.transform = 'none';
                el.style.strokeDashoffset = '0';
            });
            const viewBox = svgNode.getAttribute('viewBox');
            let w = 560, h = 280;
            if (viewBox) {
                const parts = viewBox.trim().split(/\s+/).map(Number);
                if (parts.length === 4) { w = parts[2]; h = parts[3]; }
            }
            const serializer = new XMLSerializer();
            const svgStr = serializer.serializeToString(svgNode);
            const encoded = btoa(new TextDecoder('latin1').decode(new TextEncoder().encode(svgStr)));
            const dataUrl = `data:image/svg+xml;base64,${encoded}`;
            const img = document.createElement('img');
            img.src = dataUrl;
            img.setAttribute('width', w);
            img.setAttribute('height', h);
            img.style.display = 'block';
            img.style.width = '100%';
            img.style.height = 'auto';
            await new Promise(resolve => { img.onload = img.onerror = () => resolve(); });
            if (svgNode.parentNode) svgNode.parentNode.replaceChild(img, svgNode);
        } catch (e) {
            console.warn('Could not inline SVG chart for export:', svgNode.id, e);
        }
    }
}

async function prepareCloneForSafeCanvasExport(cloneRoot) {
    await inlineSvgChartsAsImages(cloneRoot);

    const svgImageNodes = Array.from(cloneRoot.querySelectorAll('svg image'));
    for (const imageNode of svgImageNodes) {
        const href = getImageNodeHref(imageNode);
        if (!href || /^(data:|blob:)/i.test(href)) {
            continue;
        }

        try {
            const dataUrl = await imageUrlToDataUrl(toAbsoluteUrl(href));
            imageNode.setAttribute('href', dataUrl);
            imageNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', dataUrl);
        } catch (error) {
            imageNode.setAttribute('opacity', '0');
            revealBadgeFallbackInClone(imageNode);
        }
    }

    const htmlImageNodes = Array.from(cloneRoot.querySelectorAll('img'));
    for (const imageNode of htmlImageNodes) {
        const source = imageNode.currentSrc || imageNode.getAttribute('src');
        if (!source || /^(data:|blob:)/i.test(source)) {
            continue;
        }

        try {
            const dataUrl = await imageUrlToDataUrl(toAbsoluteUrl(source));
            await setImageSourceAndWait(imageNode, dataUrl);
        } catch (error) {
            hideImageNodeForCloneCapture(imageNode);
        }
    }
}

function revealBadgeFallbackInClone(svgImageNode) {
    const badgeGroup = svgImageNode.closest('g');
    if (!badgeGroup) {
        return;
    }

    const placeholderCircle = badgeGroup.querySelector('circle');
    const placeholderText = badgeGroup.querySelector('text');

    if (placeholderCircle) {
        placeholderCircle.style.opacity = '1';
    }

    if (placeholderText) {
        placeholderText.style.opacity = '1';
    }
}

function hideImageNodeForCloneCapture(imageNode) {
    imageNode.hidden = true;
    imageNode.style.display = 'none';

    const fallbackNode = imageNode.parentElement
        ? imageNode.parentElement.querySelector('.team-badge-btn-fallback')
        : null;

    if (fallbackNode) {
        fallbackNode.hidden = false;
    }
}

async function setImageSourceAndWait(imageNode, source, timeoutMs = 1800) {
    await new Promise(resolve => {
        let settled = false;
        const finalize = () => {
            if (settled) {
                return;
            }

            settled = true;
            resolve();
        };

        imageNode.addEventListener('load', finalize, { once: true });
        imageNode.addEventListener('error', finalize, { once: true });
        imageNode.setAttribute('src', source);
        imageNode.src = source;

        if (imageNode.complete) {
            finalize();
            return;
        }

        setTimeout(finalize, timeoutMs);
    });
}

function stripImagesForSafeCloneCapture(cloneRoot) {
    cloneRoot.querySelectorAll('svg image').forEach(imageNode => {
        imageNode.setAttribute('opacity', '0');
        revealBadgeFallbackInClone(imageNode);
    });

    cloneRoot.querySelectorAll('img').forEach(imageNode => {
        hideImageNodeForCloneCapture(imageNode);
    });
}

function isTaintedCanvasError(error) {
    const errorMessage = error && typeof error.message === 'string' ? error.message : '';
    return Boolean(error && (error.name === 'SecurityError' || /tainted canvases/i.test(errorMessage)));
}

async function renderHtmlElementToPngBlob(element) {
    let lastError = null;

    for (const scale of EXPORT_SCALE_CANDIDATES) {
        try {
            const canvas = await window.html2canvas(element, {
                backgroundColor: null,
                scale,
                useCORS: true,
                allowTaint: false,
                logging: false
            });

            const context = canvas.getContext('2d');
            if (context) {
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';
            }

            return await canvasToPngBlob(canvas, 'Unable to generate PNG image data for card export.');
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error('Unable to render card as PNG.');
}

async function saveAssetsToUserLocation(assets, directoryHandle) {
    if (directoryHandle) {
        try {
            const hasPermission = await ensureDirectoryWritePermission(directoryHandle);
            if (hasPermission) {
                for (const asset of assets) {
                    const fileHandle = await directoryHandle.getFileHandle(asset.fileName, { create: true });
                    const writable = await fileHandle.createWritable();
                    await writable.write(asset.blob);
                    await writable.close();
                }

                return { method: 'directory' };
            }
        } catch (error) {
            console.warn('Unable to write to selected directory. Falling back to browser downloads.', error);
        }
    }

    for (const asset of assets) {
        triggerBlobDownload(asset.blob, asset.fileName);
        await waitForExportTick(120);
    }

    return { method: 'downloads' };
}

async function ensureDirectoryWritePermission(directoryHandle) {
    if (!directoryHandle || typeof directoryHandle.queryPermission !== 'function') {
        return true;
    }

    const options = { mode: 'readwrite' };
    const currentPermission = await directoryHandle.queryPermission(options);
    if (currentPermission === 'granted') {
        return true;
    }

    if (typeof directoryHandle.requestPermission === 'function') {
        const requestedPermission = await directoryHandle.requestPermission(options);
        return requestedPermission === 'granted';
    }

    return false;
}

async function exportAllCharts(format, triggerButton) {
    maybeWarnFileProtocolExportLimitations();

    await ensureExportContextReady();
    const svgElements = getExportableSvgElements();

    if (!svgElements.length) {
        return;
    }

    const originalLabel = triggerButton ? triggerButton.textContent : '';

    if (triggerButton) {
        triggerButton.disabled = true;
        triggerButton.textContent = `Preparing ${format.toUpperCase()}...`;
    }

    try {
        for (const svgElement of svgElements) {
            if (format === 'png') {
                await downloadSvgAsPng(svgElement);
            } else {
                await downloadSvgAsSvg(svgElement);
            }

            await waitForExportTick(90);
        }
    } catch (error) {
        console.error(`Unable to export ${format.toUpperCase()} charts`, error);
        alert(`Unable to export ${format.toUpperCase()} charts. Open the console for details.`);
    } finally {
        if (triggerButton) {
            triggerButton.disabled = false;
            triggerButton.textContent = originalLabel;
        }
    }
}

function getExportableSvgElements() {
    return EXPORTABLE_SVG_IDS
        .map(id => document.getElementById(id))
        .filter(Boolean);
}

function getExportFileNameBase(svgElement) {
    const exportNameMap = {
        'scatterplot-svg': '01_my_emotional_season',
        'pitch-svg': '02_match_insights_pitch',
        'analysis-scatter-svg': '04_engagement_vs_goals',
        'engagement-by-emotion-svg': '05_avg_engagement_by_emotion',
        'engagement-by-fantasy-svg': '06_engagement_by_fantasy_players',
        'fantasy-per-goals-svg': '07_fantasy_players_per_goals'
    };

    if (exportNameMap[svgElement.id]) {
        return exportNameMap[svgElement.id];
    }

    return String(svgElement.id || 'chart')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'chart';
}

async function serializeSvgForExport(svgElement) {
    const clone = svgElement.cloneNode(true);
    const { width, height } = getSvgRenderSize(svgElement);

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    clone.setAttribute('width', `${Math.max(1, Math.round(width))}`);
    clone.setAttribute('height', `${Math.max(1, Math.round(height))}`);

    if (!clone.getAttribute('viewBox')) {
        clone.setAttribute('viewBox', `0 0 ${Math.max(1, Math.round(width))} ${Math.max(1, Math.round(height))}`);
    }

    absolutizeSvgImageLinks(clone);
    await inlineSvgImageDataUrls(clone);
    inlineSvgComputedStyles(svgElement, clone);

    const serializer = new XMLSerializer();
    return serializer.serializeToString(clone);
}

async function inlineSvgImageDataUrls(svgClone) {
    const imageNodes = Array.from(svgClone.querySelectorAll('image'));

    for (const imageNode of imageNodes) {
        const href = getImageNodeHref(imageNode);
        if (!href || /^data:/i.test(href)) {
            continue;
        }

        const absoluteHref = toAbsoluteUrl(href);

        try {
            const dataUrl = await imageUrlToDataUrl(absoluteHref);
            imageNode.setAttribute('href', dataUrl);
            imageNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', dataUrl);
        } catch (error) {
            console.warn('Unable to inline SVG image for export. Keeping absolute URL.', absoluteHref, error);
            imageNode.setAttribute('href', absoluteHref);
            imageNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', absoluteHref);
        }
    }
}

async function imageUrlToDataUrl(url) {
    if (isFileProtocolContext()) {
        throw new Error('Local file protocol prevents safe image inlining for export.');
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Image request failed with status ${response.status}`);
        }

        const blob = await response.blob();
        return blobToDataUrl(blob);
    } catch (fetchError) {
        if (isFileProtocolContext()) {
            throw fetchError;
        }

        const image = await loadImageFromUrl(url, false);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, image.naturalWidth || image.width || 512);
        canvas.height = Math.max(1, image.naturalHeight || image.height || 512);

        const context = canvas.getContext('2d');
        if (!context) {
            throw fetchError;
        }

        context.drawImage(image, 0, 0);
        return canvas.toDataURL('image/png');
    }
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
                return;
            }

            reject(new Error('Unable to convert image blob to data URL.'));
        };
        reader.onerror = () => reject(new Error('Unable to read image blob for export.'));
        reader.readAsDataURL(blob);
    });
}

async function waitForSvgReadyForExport(svgElement) {
    if (!svgElement) {
        return;
    }

    await waitForExportTick(110);
    await waitForSvgImagesLoaded(svgElement);

    if (svgElement.id === 'pitch-svg') {
        await waitForPitchBadgesVisibility(svgElement);
    }
}

async function waitForSvgImagesLoaded(svgElement) {
    const imageNodes = Array.from(svgElement.querySelectorAll('image'));
    if (!imageNodes.length) {
        return;
    }

    const urls = Array.from(new Set(
        imageNodes
            .map(node => getImageNodeHref(node))
            .filter(Boolean)
            .map(href => toAbsoluteUrl(href))
    ));

    if (!urls.length) {
        return;
    }

    await Promise.all(
        urls.map(url => loadImageFromUrl(url).catch(() => null))
    );
}

async function waitForElementImagesLoaded(element, timeoutMs = 3200) {
    const imageNodes = Array.from(element.querySelectorAll('img'));
    if (!imageNodes.length) {
        return;
    }

    const pendingNodes = imageNodes.filter(node => !(node.complete && node.naturalWidth > 0));
    if (!pendingNodes.length) {
        return;
    }

    await Promise.race([
        Promise.all(
            pendingNodes.map(node => new Promise(resolve => {
                node.addEventListener('load', () => resolve(), { once: true });
                node.addEventListener('error', () => resolve(), { once: true });
            }))
        ),
        waitForExportTick(timeoutMs)
    ]);
}

async function waitForPitchBadgesVisibility(svgElement, timeoutMs = 3600) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
        const badgeImages = Array.from(svgElement.querySelectorAll('#badge-home image, #badge-away image'));

        if (!badgeImages.length || badgeImages.every(imageNode => isSvgImageVisible(imageNode))) {
            return;
        }

        await waitForExportTick(90);
    }
}

function isSvgImageVisible(imageNode) {
    const attrOpacity = imageNode.getAttribute('opacity');
    const inlineOpacity = imageNode.style ? imageNode.style.opacity : '';
    const computedOpacity = window.getComputedStyle(imageNode).opacity;

    const candidate = [attrOpacity, inlineOpacity, computedOpacity]
        .find(value => value !== null && value !== undefined && value !== '');

    if (candidate === undefined) {
        return true;
    }

    const numeric = Number(candidate);
    if (Number.isNaN(numeric)) {
        return true;
    }

    return numeric > 0.01;
}

function getImageNodeHref(imageNode) {
    return imageNode.getAttribute('href') || imageNode.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
}

function toAbsoluteUrl(url) {
    if (!url || /^(data:|blob:|https?:)/i.test(url)) {
        return url;
    }

    return new URL(url, window.location.href).href;
}

function getSvgRenderSize(svgElement) {
    const rect = svgElement.getBoundingClientRect();
    let width = rect.width;
    let height = rect.height;

    if (!width || !height) {
        const viewBox = svgElement.getAttribute('viewBox');
        if (viewBox) {
            const parts = viewBox.split(/\s+/).map(Number);
            if (parts.length === 4 && parts.every(value => !Number.isNaN(value))) {
                width = parts[2];
                height = parts[3];
            }
        }
    }

    if (!width) {
        width = Number(svgElement.getAttribute('width')) || 800;
    }

    if (!height) {
        height = Number(svgElement.getAttribute('height')) || 450;
    }

    return { width, height };
}

function absolutizeSvgImageLinks(svgClone) {
    const images = svgClone.querySelectorAll('image');

    images.forEach(imageNode => {
        const href = getImageNodeHref(imageNode);

        if (!href || /^(data:|blob:|https?:)/i.test(href)) {
            return;
        }

        const absoluteHref = toAbsoluteUrl(href);
        imageNode.setAttribute('href', absoluteHref);
        imageNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', absoluteHref);
    });
}

function inlineSvgComputedStyles(sourceSvg, targetSvg) {
    const sourceNodes = sourceSvg.querySelectorAll('*');
    const targetNodes = targetSvg.querySelectorAll('*');
    const trackedProperties = [
        'fill',
        'stroke',
        'stroke-width',
        'stroke-linecap',
        'stroke-linejoin',
        'stroke-dasharray',
        'stroke-dashoffset',
        'opacity',
        'font-family',
        'font-size',
        'font-weight',
        'font-style',
        'letter-spacing',
        'text-anchor'
    ];

    for (let index = 0; index < sourceNodes.length; index++) {
        const sourceNode = sourceNodes[index];
        const targetNode = targetNodes[index];
        if (!sourceNode || !targetNode) {
            continue;
        }

        const computed = window.getComputedStyle(sourceNode);

        trackedProperties.forEach(property => {
            const value = computed.getPropertyValue(property);
            if (value && value !== 'none' && value !== 'normal' && value !== 'auto') {
                targetNode.style.setProperty(property, value);
            }
        });
    }
}

async function svgElementToSvgBlob(svgElement) {
    await waitForSvgReadyForExport(svgElement);
    const content = await serializeSvgForExport(svgElement);
    return new Blob([content], { type: 'image/svg+xml;charset=utf-8' });
}

async function downloadSvgAsSvg(svgElement) {
    const blob = await svgElementToSvgBlob(svgElement);
    const fileName = `${getExportFileNameBase(svgElement)}.svg`;
    triggerBlobDownload(blob, fileName);
}

async function svgElementToPngBlob(svgElement) {
    await waitForSvgReadyForExport(svgElement);
    try {
        const content = await serializeSvgForExport(svgElement);
        const svgBlob = new Blob([content], { type: 'image/svg+xml;charset=utf-8' });
        const objectUrl = URL.createObjectURL(svgBlob);

        try {
            const image = await loadImageFromUrl(objectUrl);
            const { width, height } = getSvgRenderSize(svgElement);
            let lastScaleError = null;

            for (const scale of EXPORT_SCALE_CANDIDATES) {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(width * scale));
                    canvas.height = Math.max(1, Math.round(height * scale));

                    const context = canvas.getContext('2d');
                    if (!context) {
                        throw new Error('Canvas context not available for PNG export.');
                    }

                    context.imageSmoothingEnabled = true;
                    context.imageSmoothingQuality = 'high';
                    context.setTransform(scale, 0, 0, scale, 0, 0);
                    context.drawImage(image, 0, 0, width, height);

                    return await canvasToPngBlob(canvas, 'Unable to generate PNG image data.');
                } catch (scaleError) {
                    lastScaleError = scaleError;
                }
            }

            throw lastScaleError || new Error('Unable to generate PNG image data.');
        } finally {
            URL.revokeObjectURL(objectUrl);
        }
    } catch (error) {
        if (svgElement && svgElement.id === 'pitch-svg') {
            try {
                return await captureElementAsPngBlob(svgElement);
            } catch (fallbackError) {
                console.warn('Pitch PNG fallback capture failed after SVG rasterization error.', fallbackError);
            }
        }

        throw error;
    }
}

async function downloadSvgAsPng(svgElement) {
    const pngBlob = await svgElementToPngBlob(svgElement);
    const fileName = `${getExportFileNameBase(svgElement)}.png`;
    triggerBlobDownload(pngBlob, fileName);
}

function canvasToPngBlob(canvas, emptyBlobMessage = 'Unable to generate PNG image data.') {
    return new Promise((resolve, reject) => {
        try {
            canvas.toBlob(blob => {
                if (!blob) {
                    reject(new Error(emptyBlobMessage));
                    return;
                }

                resolve(blob);
            }, 'image/png');
        } catch (error) {
            reject(error);
        }
    });
}

function triggerBlobDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 500);
}

function loadImageFromUrl(url, useAnonymousCors = true) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        if (useAnonymousCors) {
            image.crossOrigin = 'anonymous';
        }
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Unable to load SVG data into image for export.'));
        image.src = url;
    });
}

function waitForExportTick(milliseconds) {
    return new Promise(resolve => {
        setTimeout(resolve, Math.max(0, milliseconds));
    });
}
