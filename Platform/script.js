// ================================================================
// EMOTIONS IN 22 PEOPLE AROUND A BALL — SCRIPT
// ================================================================

// === SECTION: DATA ===

const matches = [
  { id:0,  home:"Lecce",    away:"Inter",       date:"21/02/2026", goalsHome:0, goalsAway:2, fantacalcioHome:0, fantacalcioAway:1, involvement:6,  emotion:"Happy"      },
  { id:1,  home:"Milan",    away:"Parma",       date:"22/02/2026", goalsHome:0, goalsAway:1, fantacalcioHome:1, fantacalcioAway:1, involvement:9,  emotion:"Happy"      },
  { id:2,  home:"Inter",    away:"Bodo Glimt",  date:"24/02/2026", goalsHome:1, goalsAway:2, fantacalcioHome:0, fantacalcioAway:0, involvement:8,  emotion:"Sad"        },
  { id:3,  home:"Juventus", away:"Galatasaray", date:"25/02/2026", goalsHome:3, goalsAway:2, fantacalcioHome:0, fantacalcioAway:0, involvement:10, emotion:"Happy"      },
  { id:4,  home:"Inter",    away:"Genoa",       date:"28/02/2026", goalsHome:2, goalsAway:0, fantacalcioHome:1, fantacalcioAway:0, involvement:7,  emotion:"Happy"      },
  { id:5,  home:"Roma",     away:"Juve",        date:"01/03/2026", goalsHome:3, goalsAway:3, fantacalcioHome:2, fantacalcioAway:4, involvement:10, emotion:"Entertained"},
  { id:6,  home:"Sassuolo", away:"Atalanta",    date:"01/03/2026", goalsHome:2, goalsAway:1, fantacalcioHome:1, fantacalcioAway:0, involvement:7,  emotion:"Entertained"},
  { id:7,  home:"Torino",   away:"Lazio",       date:"01/03/2026", goalsHome:2, goalsAway:1, fantacalcioHome:1, fantacalcioAway:1, involvement:6,  emotion:"Sad"        },
  { id:8,  home:"Inter",    away:"Como",        date:"03/03/2026", goalsHome:0, goalsAway:0, fantacalcioHome:0, fantacalcioAway:0, involvement:3,  emotion:"Neutral"    },
  { id:9,  home:"Juventus", away:"Pisa",        date:"07/03/2026", goalsHome:4, goalsAway:0, fantacalcioHome:4, fantacalcioAway:1, involvement:8,  emotion:"Entertained"},
  { id:10, home:"Cagliari", away:"Como",        date:"07/03/2026", goalsHome:1, goalsAway:2, fantacalcioHome:1, fantacalcioAway:1, involvement:4,  emotion:"Sad"        }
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
  "Cagliari": "cagliari.png", "Pisa": "pisa.png"
};

// Scale multiplier per team to compensate for extra padding in source images (1 = default)
// All images are now normalised to 512x512 with uniform padding, so no overrides needed.
const badgeScale = {};

let currentMatchId = null;

// Helper function to get match label (without date)
function matchLabel(match) {
    return `${match.home} vs ${match.away}`;
}

// === SECTION: INITIALIZATION ===

document.addEventListener('DOMContentLoaded', () => {
    populateMatchSelector();
    setupMatchSelector();
    displayAverageInvolvement();
    createScatterplot();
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
    yTitle.setAttribute('x', 14);
    yTitle.setAttribute('y', margin.top + h / 2);
    yTitle.setAttribute('text-anchor', 'middle');
    yTitle.setAttribute('font-family', 'Bebas Neue');
    yTitle.setAttribute('font-size', '12');
    yTitle.setAttribute('fill', 'rgba(245,240,232,0.6)');
    yTitle.setAttribute('letter-spacing', '0.1em');
    yTitle.setAttribute('transform', `rotate(-90, 14, ${margin.top + h / 2})`);
    yTitle.textContent = 'ENGAGEMENT';
    yTitle.classList.add('scatter-label');
    yTitle.style.animationDelay = '0.85s';
    axesGroup.appendChild(yTitle);

    // --- Draw data points ---
    matches.forEach((match, i) => {
        const cx = xScale(i);
        const cy = yScale(match.involvement);
        const color = emotionColors[match.emotion];
        const totalGoals = match.goalsHome + match.goalsAway;
        const delay = 1.2 + i * 0.12;

        // Wrapper group — handles click and holds circle + ball sprites
        const g = document.createElementNS(ns, 'g');
        g.classList.add('scatter-dot-group');
        g.dataset.matchId = match.id;
        g.style.cursor = 'pointer';
        g.addEventListener('click', () => showMatch(match.id));

        // Background circle
        const circle = document.createElementNS(ns, 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', '11');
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

        // Mini ball sprites — one per goal, using the same football sprite as the pitch
        const ballPositions = getBallPositions(totalGoals);
        ballPositions.forEach(([dx, dy]) => {
            const ball = createFootball(cx + dx, cy + dy, 2.2, color);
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
    const dots = document.querySelectorAll('.scatter-dot');
    dots.forEach(dot => {
        if (parseInt(dot.dataset.matchId) === matchId) {
            dot.setAttribute('r', '13');
            dot.setAttribute('stroke-width', '3');
            dot.setAttribute('opacity', '1');
        } else {
            dot.setAttribute('r', '11');
            dot.setAttribute('stroke-width', '1.5');
            dot.setAttribute('opacity', '0.85');
        }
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
    
    console.log('Emotion counts:', emotionCounts);
    console.log('Most frequent emotion:', mostFrequentEmotion);
    
    // Apply most frequent emotion to the field
    const overlay = document.getElementById('emotionOverlay');
    if (overlay && mostFrequentEmotion) {
        overlay.style.fill = emotionTints[mostFrequentEmotion];
        overlay.style.opacity = "1";
        console.log('Applied emotion:', mostFrequentEmotion, 'with fill:', emotionTints[mostFrequentEmotion]);
    }
    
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
    const datalist = document.getElementById('match-list');
    matches.forEach(match => {
        const option = document.createElement('option');
        option.value = matchLabel(match);
        option.dataset.matchId = match.id;
        datalist.appendChild(option);
    });
}

function setupMatchSelector() {
    const input = document.getElementById('match-input');
    const clearBtn = document.getElementById('match-clear');

    input.addEventListener('change', (e) => {
        const selectedValue = e.target.value;
        const match = matches.find(m => matchLabel(m) === selectedValue);
        if (match) {
            showMatch(match.id);
        }
    });

    clearBtn.addEventListener('click', () => {
        input.value = '';
        currentMatchId = null;
        updateScatterplotSelection(-1);
        displayAverageInvolvement();
    });
}

// === SECTION: MAIN VISUALIZATION FUNCTION ===

function showMatch(matchId) {
    currentMatchId = matchId;
    const match = matches[matchId];
    const emotion = match.emotion;
    const emotionColor = emotionColors[emotion];
    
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

function generatePlayerPositions(count) {
    const positions = [];
    
    // Top area of the field: y between 60 and 120
    // Horizontal spacing across the width between x=80 and x=640
    const xMin = 80;
    const xMax = 640;
    const yMin = 70;
    const yMax = 110;
    
    if (count === 1) {
        // Single player in the center top
        positions.push({ x: 360, y: 90 });
    } else if (count === 2) {
        // Two players spread horizontally
        positions.push({ x: 240, y: 85 });
        positions.push({ x: 480, y: 85 });
    } else if (count === 3) {
        // Three players in a row
        positions.push({ x: 200, y: 85 });
        positions.push({ x: 360, y: 85 });
        positions.push({ x: 520, y: 85 });
    } else {
        // Multiple players: distribute evenly across the top
        const spacing = (xMax - xMin) / (count - 1);
        
        for (let i = 0; i < count; i++) {
            const x = xMin + i * spacing;
            // Alternate y position slightly to avoid overlap
            const y = yMin + (i % 2) * (yMax - yMin);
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

    const initials = getTeamInitials(teamName);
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
    const badgeFile = badgeMap[teamName];
    if (badgeFile) {
        const imgSize = RADIUS * 2;
        const image = document.createElementNS(ns, 'image');
        image.setAttribute('x', x - imgSize / 2);
        image.setAttribute('y', y - imgSize / 2);
        image.setAttribute('width', imgSize);
        image.setAttribute('height', imgSize);
        image.setAttribute('href', `images/${badgeFile}`);
        image.setAttribute('opacity', 0);
        image.setAttribute('filter', 'url(#badge-shadow)');
        image.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        image.addEventListener('load', () => {
            circle.style.opacity = 0;
            text.style.opacity = 0;
            image.setAttribute('opacity', 1);
        });

        image.addEventListener('error', () => {
            console.log(`Badge not found: ${badgeFile}`);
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
    const words = teamName.split(' ');
    if (words.length === 1) {
        return teamName.substring(0, 2).toUpperCase();
    }
    return words.map(w => w[0]).join('').toUpperCase().substring(0, 3);
}

// === SECTION: TIMELINE ===

function createTimeline() {
    const dotsGroup = document.getElementById('timeline-dots');
    const labelsContainer = document.getElementById('timeline-labels');
    
    const totalMatches = matches.length;
    const spacing = 800 / (totalMatches - 1);
    
    matches.forEach((match, index) => {
        const x = 50 + index * spacing;
        const y = 40;
        
        // Calculate dot size based on involvement
        const baseRadius = 9;
        const maxAdditional = 14;
        const radius = baseRadius + (match.involvement / 10) * maxAdditional;
        
        // Create dot
        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        dot.setAttribute('r', radius);
        dot.setAttribute('fill', emotionColors[match.emotion]);
        dot.setAttribute('stroke', 'rgba(255,255,255,0.25)');
        dot.setAttribute('stroke-width', 2);
        dot.classList.add('timeline-dot');
        dot.dataset.matchId = match.id;
        
        dot.addEventListener('click', () => {
            showMatch(match.id);
            // Update input field
            document.getElementById('match-input').value = matchLabel(match);
        });
        
        dotsGroup.appendChild(dot);
        
        // Create label
        const label = document.createElement('div');
        label.classList.add('timeline-label');
        label.textContent = `${getShortName(match.home)} vs ${getShortName(match.away)}`;
        labelsContainer.appendChild(label);
    });
}

function updateTimelineSelection(matchId) {
    const dots = document.querySelectorAll('.timeline-dot');
    dots.forEach(dot => {
        if (parseInt(dot.dataset.matchId) === matchId) {
            dot.classList.add('selected');
        } else {
            dot.classList.remove('selected');
        }
    });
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
