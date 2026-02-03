
// -- Constants --
// Copied from previous logic to match parsing rules
const CSV_RAW_LOCAL = CSV_RAW; // Use the global variable data.js provided

// -- State --
let products = [];
let scanAudio = null; // Can add audio later if requested

// -- Initialization --
document.addEventListener('DOMContentLoaded', () => {
    parseData();
    populateFilters();

    // Event Listeners
    const input = document.getElementById('product-input');
    const sizeFilter = document.getElementById('size-filter');
    const posFilter = document.getElementById('pos-filter');

    input.addEventListener('input', runScanner);
    sizeFilter.addEventListener('change', runScanner);
    posFilter.addEventListener('change', runScanner);

    // Focus input on load
    input.focus();

    // Start Tet Effects
    startTetEffects();
});

function showNotification(msg, duration = 3000) {
    const box = document.getElementById('app-notification');
    const content = document.getElementById('notif-content');
    if (box && content) {
        content.innerText = msg;
        box.style.display = 'block';
        setTimeout(() => {
            box.style.display = 'none';
        }, duration);
    }
}

// -- TET EFFECTS (Fireworks & Blossoms) --
function startTetEffects() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // --- FIREWORKS ---
    const fireworks = [];
    const particles = [];

    function random(min, max) { return Math.random() * (max - min) + min; }

    class Firework {
        constructor(sx, sy, tx, ty) {
            this.x = sx; this.y = sy;
            this.sx = sx; this.sy = sy;
            this.tx = tx; this.ty = ty;
            this.distanceToTarget = Math.sqrt(Math.pow(tx - sx, 2) + Math.pow(ty - sy, 2));
            this.distanceTraveled = 0;
            this.coordinates = [];
            this.coordinateCount = 3;
            while (this.coordinateCount--) { this.coordinates.push([this.x, this.y]); }
            this.angle = Math.atan2(ty - sy, tx - sx);
            this.speed = 2;
            this.acceleration = 1.05;
            this.brightness = random(50, 70);
            this.targetRadius = 1;
        }
        update(index) {
            this.coordinates.pop();
            this.coordinates.unshift([this.x, this.y]);
            if (this.targetRadius < 8) this.targetRadius += 0.3; else this.targetRadius = 1;
            this.speed *= this.acceleration;
            const vx = Math.cos(this.angle) * this.speed;
            const vy = Math.sin(this.angle) * this.speed;
            this.distanceTraveled = Math.sqrt(Math.pow(this.sx - this.x, 2) + Math.pow(this.sy - this.y, 2));
            if (this.distanceTraveled >= this.distanceToTarget) {
                createParticles(this.tx, this.ty);
                fireworks.splice(index, 1);
            } else {
                this.x += vx;
                this.y += vy;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = `hsl(${random(0, 360)}, 100%, ${this.brightness}%)`;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(this.tx, this.ty, this.targetRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    class Particle {
        constructor(x, y) {
            this.x = x; this.y = y;
            this.coordinates = [];
            this.coordinateCount = 5;
            while (this.coordinateCount--) { this.coordinates.push([this.x, this.y]); }
            this.angle = random(0, Math.PI * 2);
            this.speed = random(1, 10);
            this.friction = 0.95;
            this.gravity = 1;
            this.hue = random(0, 360);
            this.brightness = random(50, 80);
            this.alpha = 1;
            this.decay = random(0.015, 0.03);
        }
        update(index) {
            this.coordinates.pop();
            this.coordinates.unshift([this.x, this.y]);
            this.speed *= this.friction;
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed + this.gravity;
            this.alpha -= this.decay;
            if (this.alpha <= this.decay) particles.splice(index, 1);
        }
        draw() {
            ctx.beginPath();
            ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = `hsla(${this.hue}, 100%, ${this.brightness}%, ${this.alpha})`;
            ctx.stroke();
        }
    }

    function createParticles(x, y) {
        let count = 30;
        while (count--) particles.push(new Particle(x, y));
    }

    // --- BLOSSOMS ---
    const blossoms = [];
    const blossomImg = new Image();
    // Simplified: Draw simple colored circles as petals for performance and no external asset dependency
    class Blossom {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height - height;
            this.size = Math.random() * 5 + 3;
            this.speed = Math.random() * 1 + 0.5;
            this.angle = Math.random() * Math.PI * 2;
            this.spin = Math.random() * 0.05 - 0.025;
            // Yellow (Apricot) or Pink (Peach)
            this.color = Math.random() > 0.5 ? '#fde047' : '#f9a8d4';
        }
        update() {
            this.y += this.speed;
            this.x += Math.sin(this.angle) * 0.5;
            this.angle += this.spin;
            if (this.y > height) {
                this.y = -10;
                this.x = Math.random() * width;
            }
        }
        draw() {
            ctx.save();
            ctx.fillStyle = this.color;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            ctx.beginPath();
            // Draw a simple petal shape
            ctx.ellipse(0, 0, this.size, this.size / 1.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < 30; i++) blossoms.push(new Blossom());

    // --- MOUSE TRAIL ---
    let mouse = { x: 0, y: 0, active: false };
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    });

    const sparkles = [];
    class Sparkle {
        constructor(x, y) {
            this.x = x; this.y = y;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.life = 1;
            this.decay = Math.random() * 0.05 + 0.02;
            this.color = `hsl(${Math.random() * 50 + 30}, 100%, 70%)`; // Gold/Yellow hue
        }
        update(index) {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= this.decay;
            if (this.life <= 0) sparkles.splice(index, 1);
        }
        draw() {
            ctx.globalAlpha = this.life;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    // --- LOOP ---
    let limiterTotal = 5;
    let limiterTick = 0;
    let timerTotal = 40; // Auto firework frequency
    let timerTick = 0;

    function loop() {
        requestAnimationFrame(loop);

        // Composite to create trails
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trail fade
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'lighter';

        // Mouse Sparkles
        if (mouse.active) {
            // Emit sparkles
            for (let k = 0; k < 2; k++) {
                sparkles.push(new Sparkle(mouse.x, mouse.y));
            }
        }

        let j = sparkles.length;
        while (j--) {
            sparkles[j].draw();
            sparkles[j].update(j);
        }

        // Fireworks
        let i = fireworks.length;
        while (i--) {
            fireworks[i].draw();
            fireworks[i].update(i);
        }
        i = particles.length;
        while (i--) {
            particles[i].draw();
            particles[i].update(i);
        }

        if (timerTick >= timerTotal) {
            fireworks.push(new Firework(width / 2, height, random(0, width), random(0, height / 2)));
            timerTick = 0;
        } else {
            timerTick++;
        }

        // Blossoms (Draw on top normally)
        ctx.globalCompositeOperation = 'source-over';
        blossoms.forEach(b => {
            b.update();
            b.draw();
        });
    }

    loop();
}

// -- TOGGLE UI --
function toggleGreeting() {
    const layout = document.querySelector('.split-layout');
    layout.classList.toggle('hide-festive');

    // Resize fireworks just in case, though they are fixed
    const canvas = document.getElementById('fireworks-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
}

async function pasteInput() {
    try {
        const text = await navigator.clipboard.readText();
        const input = document.getElementById('product-input');
        input.value = text;
        input.focus();
        // Trigger search logic manually
        runScanner();
    } catch (err) {
        console.error('Failed to read clipboard', err);
        alert("PERMISSION DENIED: ENABLE CLIPBOARD ACCESS");
    }
}


// -- Filter Population (Same as before) --
function populateFilters() {
    const sizeSet = new Set();
    const posSet = new Set();

    products.forEach(p => {
        p.rows.forEach(r => {
            if (r.size && r.size.trim() !== '-') sizeSet.add(r.size.trim());
            if (r.pos && r.pos.trim() !== '-') posSet.add(r.pos.trim());
        });
    });

    const sizeSelect = document.getElementById('size-filter');
    const posSelect = document.getElementById('pos-filter');

    // Sort and append
    Array.from(sizeSet).sort().forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.innerText = s;
        sizeSelect.appendChild(opt);
    });

    Array.from(posSet).sort().forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.innerText = p;
        posSelect.appendChild(opt);
    });
}


// -- SCANNER LOGIC (New Search) --
function runScanner() {
    const input = document.getElementById('product-input');
    const sizeFilter = document.getElementById('size-filter');
    const posFilter = document.getElementById('pos-filter');
    const statusText = document.getElementById('scanner-status');
    const container = document.getElementById('results-container');

    const rawInput = input.value.trim();
    let query = rawInput.toLowerCase();

    // Auto-Parse Logic
    let parsedSize = null;
    let parsedPos = null;

    if (rawInput.includes('/')) {
        const parsed = parseInputString(rawInput);
        if (parsed.name) query = parsed.name.toLowerCase();
        if (parsed.size) parsedSize = parsed.size;
        if (parsed.code) parsedPos = parsed.code; // Code maps to position
    }

    // Manual overrides from dropdowns take precedence if set, otherwise use parsed
    const selectedSize = sizeFilter.value || parsedSize;
    // For position, we might want to do fuzzy matching if it came from the code
    const selectedPos = posFilter.value || parsedPos;

    // Visual feedback of what we parsed
    if (parsedSize || parsedPos) {
        console.log(`Parsed: Name="${query}", Size="${parsedSize}", Pos="${parsedPos}"`);
    }

    container.innerHTML = '';

    if (!query && !selectedSize && !selectedPos) {
        statusText.style.display = "flex"; // Flex for centering
        statusText.innerHTML = `
            <div class="empty-state-icon">🔍</div>
            <h3>Sẵn Sàng Tra Cứu</h3>
            <p>Nhập tên sản phẩm hoặc dán dữ liệu để xem thông số.</p>
        `;
        return;
    }

    statusText.style.display = "none";

    // Search & Score
    const scoredMatches = products.map(p => {
        const normName = p.name.toLowerCase();
        let score = 0;
        let isMatch = false;

        // 1. Name Match
        if (query) {
            // Check if matches any distinct product in the grouped name
            // The CSV has names like "A + B + C". We should check if query matches A, B, or C.
            // Split by '+' and trim
            const subNames = normName.split('+').map(s => s.trim());

            // Check full string first
            if (normName === query || normName.includes(query)) score += 50;

            // Check individual sub-names
            for (const sub of subNames) {
                if (sub === query) { score += 100; break; }
                if (sub.includes(query)) { score += 70; break; }
            }

            // Fallback word match
            const queryWords = query.split(/\s+/);
            if (queryWords.every(w => normName.includes(w))) score += 20;

            if (score > 0) isMatch = true;
        } else {
            isMatch = true;
            score = 10;
        }

        // 2. Filter Pre-check
        // Does this product even contain the requested size/pos?
        let hasSize = !selectedSize;
        let hasPos = !selectedPos;

        if (selectedSize) {
            // Loose match for size (e.g. "M" matches "M" or "S-M")
            hasSize = p.rows.some(r => {
                if (!r.size) return false;
                const s = r.size.trim(); // Case sensitive for Size? Usually uppercase in CSV
                // Try exact match or inclusion
                return s === selectedSize || s.includes(selectedSize);
            });
        }

        if (selectedPos) {
            // Fuzzy match for Position code
            // e.g. Input "Chest-Arm" -> Matches "Chest" OR "Arm"
            const searchPos = selectedPos.toLowerCase();
            hasPos = p.rows.some(r => {
                if (!r.pos) return false;
                const pPos = r.pos.toLowerCase();
                // Check if the row position is contained in the search code or vice versa
                // Ex: Row="Chest", Code="Chest-Arm" -> Match!
                // Ex: Row="Middle", Code="Chest-Arm" -> No
                return searchPos.includes(pPos) || pPos.includes(searchPos);
            });
        }

        if (!hasSize || !hasPos) {
            score = 0;
        }

        return { product: p, score: score };
    }).filter(m => m.score > 0);

    // Sort by score
    scoredMatches.sort((a, b) => b.score - a.score);

    if (scoredMatches.length === 0) {
        statusText.style.display = "flex";
        statusText.innerHTML = `
             <div class="empty-state-icon">🚫</div>
            <h3>Không tìm thấy kết quả</h3>
            <p>Hãy thử kiểm tra lại tên sản phẩm.</p>
        `;
        return;
    }

    // STRICT SINGLE RESULT
    // Always take the Top 1
    const target = scoredMatches[0].product;

    renderBlueprint(target, selectedSize, selectedPos);
}

function parseInputString(text) {
    // Expected format: "Product Name \n Color / Size / Code"
    // OR "Product Name Color / Size / Code"

    // 1. Split by Newline if present
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l);

    let namePart = "";
    let dataPart = "";

    if (lines.length >= 2) {
        // Multi-line assumption
        namePart = lines[0]; // "Embroidered Quarter Zip Pullover Sweatshirt"
        dataPart = lines[1]; // "Black / M / Chest-Arm" (or similar)
    } else {
        // Single line assumption
        // "Embroidered Quarter Zip Pullover Sweatshirt Black / M / Chest-Arm"
        // We rely on the slashes to find the data part
        const full = lines[0];
        // Heuristic: The data part usually starts after the last slash group
        // But names don't usually have slashes.
        // Let's assume the last two slashes define the structure: "Color / Size / Code"
        // So we look for the "/" and work backwards.

        // Let's try to just split by '/'
        // parts = ["Embroidered... Black ", " M ", " Chest-Arm"]
        const parts = full.split('/');
        if (parts.length >= 3) {
            const code = parts[parts.length - 1].trim();
            const size = parts[parts.length - 2].trim();
            // The first part contains Name + Color.
            // "Embroidered Quarter Zip Pullover Sweatshirt Black "
            // It's hard to separate Name from Color without a dictionary.
            // But we only need Name for searching.
            // We can just use the whole string as the name query.
            // The search score might be lower if "Black" is included, but "includes" check will pass.
            // However, removing the last word might be safer if "Color" is always one word.
            // For now, let's just use the whole pre-slash chunk.
            namePart = parts[0].trim();
            // Optional: try to strip the last word (Color) from namePart if it looks like a color?
            // "Black", "White", "Navy"... too risky.
            // Let's rely on the search scoring. "Embroidered ... Sweatshirt Black" matched against "Embroidered ... Sweatshirt" might fail exact match but pass "includes".

            return {
                name: namePart,
                size: size,
                code: code
            };
        } else {
            // Not enough slashes, treat as just name
            return { name: lines[0], size: null, code: null };
        }
    }

    // Process Data Part (from Multi-line)
    // "Black / M / Chest-Arm"
    const parts = dataPart.split('/');
    let size = null;
    let code = null;

    if (parts.length >= 3) {
        // Color / Size / Code
        size = parts[1].trim();
        code = parts[2].trim();
    } else if (parts.length === 2) {
        // Maybe "Size / Code"? or "Color / Size"?
        // Assume Size / Code if it looks like it?
        // Let's assume standard format matches user request: "Black / M / Chest-Arm" -> 3 parts
        // If 2 parts, verify index.
        size = parts[0].trim(); // Danger
        code = parts[1].trim();
    }

    return {
        name: namePart,
        size: size,
        code: code
    };
}

// -- MASTER DATABASE VIEW --
function showMasterDatabase() {
    const container = document.getElementById('results-container');
    const statusText = document.getElementById('scanner-status');
    const input = document.getElementById('product-input');

    // Clear Input to signify "All Mode"
    input.value = "";
    statusText.style.display = "none";
    container.innerHTML = "";

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-header"><h3 class="card-title">Cơ Sở Dữ Liệu Gốc (${products.length} Bản ghi)</h3></div>`;

    const table = document.createElement('table');
    table.className = 'cyber-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>TÊN SẢN PHẨM</th>
                <th>VỊ TRÍ</th>
                <th>COST</th>
                <th>SIZE</th>
                <th>CHIỀU CAO (H)</th>
                <th>CHIỀU NGANG (W)</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');

    products.forEach(p => {
        p.rows.forEach(row => {
            if (row.special_note) return; // Skip notes in master view for cleanliness

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight:600; color:var(--primary);">${p.name.substring(0, 50)}${p.name.length > 50 ? '...' : ''}</td>
                <td>${row.pos || '-'}</td>
                <td>${row.cost || '-'}</td>
                <td><span class="size-badge">${row.size || '-'}</span></td>
                <td class="dim-cell">${row.h || '-'}<span class="dim-cell-unit">mm</span></td>
                <td class="dim-cell">${row.w || '-'}<span class="dim-cell-unit">mm</span></td>
            `;
            tbody.appendChild(tr);
        });
    });

    card.appendChild(table);
    container.appendChild(card);
}

// -- SUMMARY VIEW --
function showSummaryTable() {
    const container = document.getElementById('results-container');
    const statusText = document.getElementById('scanner-status');
    const input = document.getElementById('product-input');

    // Clear Input
    input.value = "";
    statusText.style.display = "none";
    container.innerHTML = "";

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-header"><h3 class="card-title">Tổng Hợp Danh Mục Sản Phẩm (${products.length})</h3></div>`;

    const table = document.createElement('table');
    table.className = 'data-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th width="40%">LOẠI ÁO (PRODUCT NAME)</th>
                <th width="30%">CÁC SIZE HIỆN CÓ</th>
                <th width="30%">CÁC VỊ TRÍ</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');

    products.forEach(p => {
        // Aggregate Sizes and Positions
        const sizes = new Set();
        const positions = new Set();

        p.rows.forEach(r => {
            if (r.size && r.size.trim() !== '-' && r.size.trim().toLowerCase() !== 'all') sizes.add(r.size.trim());
            if (r.pos && r.pos.trim() !== '-') positions.add(r.pos.trim());
        });

        // Convert sets to sorted strings
        // Sort sizes naturally? S, M, L... logic is hard, just alpha sort for now or keep csv order if possible.
        // Set iteration order is insertion order, so likely CSV order.
        let sizeStr = Array.from(sizes).join(', ');
        if (!sizeStr) sizeStr = "All Sizes"; // If only 'All' was present and filtered out, or just empty.

        // Re-check for 'All' case logic if needed, but let's stick to what we gathered.
        if (sizeStr === "") sizeStr = "ALL / UNSPECIFIED";

        let posStr = Array.from(positions).join(', ');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600; color:var(--primary);">${p.name}</td>
            <td>${sizeStr}</td>
            <td style="color:var(--secondary);">${posStr}</td>
        `;
        tbody.appendChild(tr);
    });

    card.appendChild(table);
    container.appendChild(card);
}


function renderBlueprint(product, filterSize, filterPos) {
    const container = document.getElementById('results-container');

    // Create Blueprint Card
    // Create Blueprint Card
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-header"><h3 class="card-title">${product.name}</h3></div>`;

    // Check data
    if (product.rows.length === 0) {
        card.innerHTML += "<div style='padding:1.5rem; color:var(--danger);'>Lỗi: Không tìm thấy dữ liệu thông số kỹ thuật</div>";
        container.appendChild(card);
        return;
    }

    // Create Table
    const table = document.createElement('table');
    table.className = 'cyber-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>VỊ TRÍ</th>
                <th>COST</th>
                <th>SIZE</th>
                <th>CHIỀU CAO (H)</th>
                <th>CHIỀU NGANG (W)</th>
                <th>ĐƠN VỊ</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector('tbody');

    product.rows.forEach(row => {
        if (row.special_note) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="6" style="color:var(--secondary); font-style:italic; text-align:center; background:#fefce8; color:#b45309;">Ghi chú: ${row.special_note}</td>`;
            tbody.appendChild(tr);
            return;
        }

        // Highlighting Logic
        let active = true;
        // Match Size: Exact or Contains
        // If parsed "M", match "M" or "S-M" or "M-L"
        let sizeMatch = (!filterSize) || (row.size === filterSize);
        // If strict match failed, try containment (e.g. filter "M" matches "S-M")
        if (!sizeMatch && row.size && filterSize) {
            // Be careful not to match "M" in "Small" (not an issue here) or "M" in "2XL" (no)
            // But "S-M" has "M". 
            // Tokenize row size by - or space
            const tokens = row.size.split(/[\-\s]+/);
            if (tokens.includes(filterSize)) sizeMatch = true;
        }
        if (!sizeMatch) active = false;

        // Match Position: Fuzzy
        // If filter "Chest-Arm", match "Chest" or "Arm"
        let posMatch = (!filterPos) || (row.pos === filterPos);
        if (!posMatch && row.pos && filterPos) {
            const fPos = filterPos.toLowerCase();
            const rPos = row.pos.toLowerCase();
            if (fPos.includes(rPos) || rPos.includes(fPos)) posMatch = true;

            // specific check for "chest-arm" vs separate rows
            if (fPos.includes("chest") && rPos.includes("chest")) posMatch = true;
            if (fPos.includes("arm") && rPos.includes("arm")) posMatch = true;
        }
        if (!posMatch) active = false;

        const tr = document.createElement('tr');
        tr.className = active ? 'row-active' : 'row-dimmed';
        tr.innerHTML = `
                <td>${row.pos || '-'}</td>
                <td>${row.cost || '-'}</td>
                <td><span class="size-badge">${row.size || '-'}</span></td>
            <td class="dim-cell">${row.h || '-'}<span class="dim-cell-unit">mm</span></td>
            <td class="dim-cell">${row.w || '-'}<span class="dim-cell-unit">mm</span></td>
        `;
        tbody.appendChild(tr);
    });

    card.appendChild(table);
    container.appendChild(card);
}

// -- Text Tools (Same as before but linked to new IDs if needed) --
// IDs are same in new HTML: 'editable-content', etc.
function transformText(type) {
    const el = document.getElementById('editable-content');
    const text = el.innerText; // Simple content manip

    if (type === 'uppercase') el.innerText = text.toUpperCase();
    if (type === 'lowercase') el.innerText = text.toLowerCase();
    if (type === 'capitalize') {
        el.innerText = text.toLowerCase().replace(/(?:^|\s)\S/g, function (a) { return a.toUpperCase(); });
    }
}

function adjustSize(delta) {
    const el = document.getElementById('editable-content');
    const style = window.getComputedStyle(el, null).getPropertyValue('font-size');
    const currentSize = parseFloat(style);
    el.style.fontSize = (currentSize + delta) + 'px';
}

function copyText() {
    const el = document.getElementById('editable-content');
    const text = el.innerText;
    navigator.clipboard.writeText(text).then(() => {
        // Flash effect
        el.style.backgroundColor = "#dcfce7"; // Success green light
        setTimeout(() => {
            el.style.backgroundColor = ""; // Reset
        }, 200);
    });
}

function pasteToEditor() {
    navigator.clipboard.readText().then(text => {
        const el = document.getElementById('editable-content');
        el.innerText = text; // Or insert at cursor if we want advanced logic, but overwrite/append is safer for now
    }).catch(err => {
        console.error('Failed to read clipboard', err);
    });
}

// -- Parsing Logic (Copied from previous version) --
function parseData() {
    if (!CSV_RAW_LOCAL) return;

    const lines = CSV_RAW_LOCAL.split(/\r?\n/);
    let currentProduct = null;
    let lastLeftPos = "", lastLeftCost = "";
    let lastRightPos = "", lastRightCost = "";

    // Iterate lines
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        if (!line) continue;
        const cells = parseCSVLine(line);
        const isHeaderRow = cells.some(c => c && c.includes("Vị trí"));

        if (isHeaderRow) {
            lastLeftPos = ""; lastLeftCost = "";
            lastRightPos = ""; lastRightCost = "";
            continue;
        }

        const leftSize = cells[3];
        const rightSize = cells[10];

        const isDataRow = (leftSize && leftSize.trim() !== "") || (rightSize && rightSize.trim() !== "") || (lastLeftPos && cells[2]) || (lastRightPos && cells[9]);

        if (!isDataRow) {
            let titleText = cells[1] || cells[0];
            // Simple heuristic for title
            if (titleText && titleText.length > 3) {
                currentProduct = {
                    name: titleText.replace(/['"]+/g, ''),
                    rows: []
                };
                products.push(currentProduct);
                lastLeftPos = ""; lastLeftCost = "";
                lastRightPos = ""; lastRightCost = "";
            }
            continue;
        }

        if (!currentProduct) {
            currentProduct = { name: "Unspecified", rows: [] };
            products.push(currentProduct);
        }

        // Left Side
        if (cells[3]) {
            let pos = cells[1];
            let cost = cells[2];

            if (pos) lastLeftPos = pos; else pos = lastLeftPos;
            if (cost) lastLeftCost = cost; else cost = lastLeftCost;

            if (cells[3]) {
                currentProduct.rows.push({
                    pos: pos,
                    cost: cost,
                    size: cells[3],
                    h: cells[4],
                    w: cells[5],
                    unit: cells[6]
                });
            }
        }

        // Right Side
        if (cells[10] || (cells[8] && cells[8].includes("Chiều cao"))) {
            if (cells[8] && cells[8].includes("Chiều cao")) {
                currentProduct.rows.push({ special_note: cells[8] });
            } else if (cells[10]) {
                let pos = cells[8];
                let cost = cells[9];
                if (pos) lastRightPos = pos; else pos = lastRightPos;
                if (cost) lastRightCost = cost; else cost = lastRightCost;

                currentProduct.rows.push({
                    pos: pos,
                    cost: cost,
                    size: cells[10],
                    h: cells[11],
                    w: cells[12],
                    unit: cells[13]
                });
            }
        }
    }
}

function parseCSVLine(text) {
    let result = [];
    let cell = '';
    let quote = false;
    for (let i = 0; i < text.length; i++) {
        let char = text[i];
        if (char === '"') {
            quote = !quote;
        } else if (char === ',' && !quote) {
            result.push(cell);
            cell = '';
        } else {
            cell += char;
        }
    }
    result.push(cell);
    return result;
}
