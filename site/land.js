// An example Mac, seen from above. Every field is something on the disk. An eagle flies over once, and what could be
// cleaned turns gold. Nothing is cleared until the visitor says so, which is how the app works too.

/** Folder, then what is in it: name, size in GB, and `job` for what the app's four cleanups would take. */
export const MAC = [
    ['Free space', [['Free space', 40, { free: true }]]],
    ['System', [['macOS', 22, { safe: true }]]],
    ['Applications', [['Apps', 15], ['', 9], ['', 7], ['', 5], ['', 4]]],
    ['Pictures', [['Photos', 34], ['Music', 9]]],
    ['Library', [['Browser cache', 4.2, { job: 'everyday' }], ['App data', 9], ['App caches', 5.6, { job: 'everyday' }], ['Logs', 1.7, { job: 'everyday' }], ['Temporary files', 2.3, { job: 'everyday' }]]],
    ['Private', [['Messages', 7, { safe: true }], ['Passwords', 2, { safe: true }], ['iCloud', 11, { safe: true }]]],
    ['Documents', [['Documents', 17], ['Mail', 5], ['', 4]]],
    ['Downloads', [['Old installers', 6.4, { job: 'installers' }], ['Downloads', 5], ['Old installers', 3.1, { job: 'installers' }]]],
    ['Projects', [['Build folders', 8.3, { job: 'projects' }], ['Code', 6], ['Package caches', 5.2, { job: 'projects' }]]]
];

export const size = (job) => MAC.flatMap(([, items]) => items).filter(([, , kind]) => kind?.job === job).reduce((sum, [, gb]) => sum + gb, 0);

/** Splits a box into boxes as square as possible (the squarified treemap of Bruls, Huizing and van Wijk). */
function split(items, box) {
    const all = items.reduce((sum, item) => sum + item.weight, 0);
    const rest = items.map((item) => ({ ...item, area: (item.weight / all) * box.w * box.h })).sort((a, b) => b.area - a.area);
    const out = [];
    let { x, y, w, h } = box;
    while (rest.length) {
        const side = Math.min(w, h);
        const row = [];
        let sum = 0, worst = Infinity;
        while (rest.length) {
            const next = sum + rest[0].area;
            const areas = [...row.map((r) => r.area), rest[0].area];
            const worse = Math.max(...areas.map((a) => Math.max((side * side * a) / (next * next), (next * next) / (side * side * a))));
            if (worse > worst) break;
            worst = worse;
            sum = next;
            row.push(rest.shift());
        }
        const deep = sum / side;
        let along = 0;
        for (const item of row) {
            const long = item.area / deep;
            out.push({ ...item, box: w >= h ? { x, y: y + along, w: deep, h: long } : { x: x + along, y, w: long, h: deep } });
            along += long;
        }
        if (w >= h) { x += deep; w -= deep; } else { y += deep; h -= deep; }
    }
    return out;
}

/** Real fields are never square. Every corner and edge is moved by the same smooth waves, so neighbours still fit. */
const bent = (x, y, by) => [
    x + (Math.sin(y / 61 + 1.3) * 0.6 + Math.sin(x / 97 + y / 143) * 0.7) * by,
    y + (Math.sin(x / 73 + 0.4) * 0.7 + Math.sin(x / 151 - y / 89 + 2) * 0.6) * by
];

const chance = (n) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };

function field({ box: { x, y, w, h }, ...item }, index, by, seen) {
    const path = new Path2D();
    const gap = 2.4;
    const edge = [];
    const go = (ax, ay, bx, by2) => { const n = Math.max(Math.ceil(Math.hypot(bx - ax, by2 - ay) / 14), 1); for (let i = 0; i < n; i++) edge.push([ax + ((bx - ax) * i) / n, ay + ((by2 - ay) * i) / n]); };
    const [l, t, r, b] = [x + gap, y + gap, x + w - gap, y + h - gap];
    go(l, t, r, t); go(r, t, r, b); go(r, b, l, b); go(l, b, l, t);
    edge.forEach(([px, py], i) => path[i ? 'lineTo' : 'moveTo'](...bent(px, py, by)));
    path.closePath();
    // Furrows run along the field, a little off, as a tractor would leave them.
    const lines = new Path2D();
    const step = 7 + chance(index) * 4;
    const upright = chance(index + 40) > 0.5;
    const lean = (chance(index + 80) - 0.5) * 0.5;
    for (let at = -h - w; at < w + h; at += step) {
        for (let k = 0; k <= 10; k++) {
            const s = k / 10;
            const p = upright ? [x + at + lean * s * h, y + s * h] : [x + s * w, y + at + lean * s * w];
            lines[k ? 'lineTo' : 'moveTo'](...bent(...p, by));
        }
    }
    // The name goes in the middle of the part that can be seen.
    const [x0, x1, y0, y1] = [Math.max(x, 0), Math.min(x + w, seen.w), Math.max(y, 0), Math.min(y + h, seen.h)];
    const [cx, cy] = bent((x0 + x1) / 2, (y0 + y1) / 2, by);
    return { ...item, index, path, lines, cx, cy, w: x1 - x0, h: y1 - y0, shade: Math.floor(chance(index + 7) * 5), gold: 0, bare: 0, found: false, trees: Array.from({ length: Math.round((w + h) / 90) }, (_, i) => { const s = chance(index * 9 + i); const edgeAt = edge[Math.floor(s * edge.length)]; return [...bent(...edgeAt, by), 2.6 + chance(index + i * 5) * 2.6]; }) };
}

const EAGLE = {
    wing: new Path2D('M0-15C12-25 32-32 52-28 67-25 80-15 89-2L93 9 82 4 85 17 75 9 76 24 65 13 63 27 54 15C40 20 20 18 0 21Z'),
    band: new Path2D('M0-13C12-22 32-28 51-24 62-21 71-15 78-6 60-12 30-10 0-1Z'),
    body: new Path2D('M0-26C8-24 10-8 9 6 8 18 4 28 0 32-4 28-8 18-9 6-10-8-8-24 0-26Z'),
    tail: new Path2D('M-5 25-15 47Q0 54 15 47L5 25Z'),
    head: new Path2D('M0-37C6-37 8.5-31 8-25 7-18 4-15 0-14-4-15-7-18-8-25-8.5-31-6-37 0-37Z'),
    beak: new Path2D('M-3.6-35.5Q0-45 3.6-35.5 0-33 -3.6-35.5Z')
};

export function createLand(ground, sky, { onFound, onPick, onPoint, wood }) {
    const g = ground.getContext('2d'), s = sky.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const dark = matchMedia('(prefers-color-scheme: dark)');
    let W = 0, H = 0, dpr = 1, fields = [], picked = new Set(), dirty = true, colors = {};
    let trees = [], reach = 0;
    let bird = null, scanning = false, last = 0, seen = true, over = null;

    const read = () => {
        const style = getComputedStyle(ground);
        const get = (name) => style.getPropertyValue(name).trim();
        colors = { green: [0, 1, 2, 3, 4].map((i) => get(`--field-${i}`)), gold: get('--gold'), dim: get('--gold-off'), bare: get('--bare'), hedge: get('--hedge'), line: get('--furrow'), tree: get('--tree'), wood: [0, 1, 2].map((i) => get(`--wood-${i}`)), ink: get('--label'), goldInk: get('--label-gold'), safe: get('--safe') };
        dirty = true;
    };

    function layout() {
        W = ground.clientWidth; H = ground.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
        for (const c of [ground, sky]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        const old = fields;
        const by = W < 700 ? 5 : 9;
        // Drawn a little past every side, so the bent edge never shows a gap. Small things get some extra room to be seen.
        // On a wide screen the plan stands on the right, over a wood, so it never covers a field.
        const wide = W - (W > 760 ? wood() : 0);
        const box = { x: -14, y: -14, w: wide + 28, h: H + (W > 760 ? 28 : -14) };
        const weigh = (gb) => gb ** 0.8;
        const groups = split(MAC.map(([folder, items]) => ({ folder, items, weight: items.reduce((sum, [, gb]) => sum + weigh(gb), 0) })), box);
        fields = groups.flatMap(({ items, folder, box: inside }) => split(items.map(([name, gb, kind = {}], i) => ({ name, gb, folder, key: `${folder}${i}`, ...kind, weight: weigh(gb) })), inside)).map((item, i) => field(item, i, by, { w: wide, h: box.y + box.h }));
        for (const f of fields) { const was = old.find((o) => o.key === f.key); if (was) Object.assign(f, { gold: was.gold, bare: was.bare, found: was.found, cleared: was.cleared }); }
        trees = Array.from({ length: wide < W ? Math.round(((W - wide) * H) / 420) : 0 }, (_, i) => [wide + 4 + chance(i) * (W - wide), chance(i + 0.37) * H, 9 + chance(i + 0.71) * 10, i % 3]);
        reach = wide;
        read();
        if (!bird) bird = { x: -120, y: H * 0.34, turn: 0, heading: Math.PI / 2, way: [], flap: 0 };
        if (still.matches || (!scanning && !bird.way.length)) circle();
    }

    const circle = () => { bird.round = true; };

    /** One flight over the whole Mac. */
    function scan() {
        for (const f of fields) Object.assign(f, { found: false, cleared: false });
        if (still.matches) { for (const f of fields) if (f.job) found(f); scanning = false; Object.assign(bird, { x: W * 0.8, y: H * 0.3, heading: -0.9 }); onFound(null); return; }
        scanning = true;
        bird.round = false;
        const rows = W < 700 ? [0.2, 0.55, 0.86] : [0.24, 0.74];
        if (!bird.flown) Object.assign(bird, { x: -110, y: H * rows[0], heading: Math.PI / 2 });
        bird.flown = true;
        bird.since = performance.now();
        bird.way = rows.flatMap((y, i) => (i % 2 ? [[reach * 0.86, H * y], [reach * 0.12, H * y]] : [[reach * 0.16, H * y], [reach * 0.9, H * y]]));
    }

    function found(f) { f.found = true; onFound(f.job); }

    function fly(dt, now) {
        let speed, to;
        if (bird.way.length) {
            speed = Math.max(reach * 0.8, 400);
            to = bird.way[0];
            // It turns in a curve, so it leaves for the next point before it reaches this one.
            if (Math.hypot(to[0] - bird.x, to[1] - bird.y) < (speed / 5.5) * 1.15) bird.way.shift();
            const eye = W < 700 ? 105 : Math.max(H * 0.36, 170);
            for (const f of fields) if (f.job && !f.found && Math.hypot(f.cx - bird.x, f.cy - bird.y) < eye) found(f);
            // However slow the device is, the plan is ready after five seconds.
            if (now - bird.since > 5000) bird.way = [];
            if (!bird.way.length) { for (const f of fields) if (f.job && !f.found) found(f); scanning = false; onFound(null); bird.round = true; }
        }
        if (!to) {
            speed = W < 700 ? 44 : 74;
            const a = now / (W < 700 ? 6500 : 9000);
            to = [reach * (0.5 + Math.cos(a) * 0.36), H * (0.48 + Math.sin(a * 2) * 0.26)];
        }
        bird.speed = (bird.speed ?? speed) + (speed - (bird.speed ?? speed)) * Math.min(dt * 2.4, 1);
        const want = Math.atan2(to[0] - bird.x, -(to[1] - bird.y));
        const off = Math.atan2(Math.sin(want - bird.heading), Math.cos(want - bird.heading));
        // Still fast after the scan, it turns tightly, so it stays over the fields.
        const most = scanning ? 5.5 : Math.max(0.8, bird.speed / (Math.min(reach, H) * 0.24));
        const turn = Math.max(-most, Math.min(most, off * (scanning ? 5 : 3)));
        bird.turn += (turn - bird.turn) * Math.min(dt * (scanning ? 9 : 5), 1);
        bird.heading += bird.turn * dt;
        bird.x += Math.sin(bird.heading) * bird.speed * dt;
        bird.y -= Math.cos(bird.heading) * bird.speed * dt;
        // It beats its wings when it hurries and now and then on a long glide.
        const beating = scanning || now % 7000 < 1500;
        bird.flap += ((beating ? 1 : 0) - bird.flap) * Math.min(dt * 3, 1);
    }

    function drawBird(now) {
        const scale = W < 700 ? 0.62 : 1;
        const beat = Math.sin(now / 95) * bird.flap;
        const bank = Math.max(-0.5, Math.min(0.5, bird.turn * 0.2));
        const wings = (flat) => {
            for (const side of [1, -1]) {
                s.save();
                s.scale(side * (0.97 - 0.13 * (beat + 1) * 0.5 - Math.abs(bank) * 0.16 + side * bank * 0.1), 1);
                s.fill(EAGLE.wing);
                if (!flat) { s.fillStyle = '#3d2c22'; s.fill(EAGLE.band); s.fillStyle = '#241812'; }
                s.restore();
            }
        };
        const put = (x, y, k) => { s.setTransform(dpr, 0, 0, dpr, 0, 0); s.translate(x, y); s.rotate(bird.heading); s.scale(k, k); };
        s.setTransform(1, 0, 0, 1, 0, 0);
        s.clearRect(0, 0, sky.width, sky.height);
        put(bird.x + 30 * scale, bird.y + 46 * scale, scale * 0.92);
        s.fillStyle = 'rgb(6 18 44 / .26)';
        s.beginPath();
        wings(true); s.fill(EAGLE.tail);
        put(bird.x, bird.y, scale);
        s.fillStyle = '#f7f5ef'; s.fill(EAGLE.tail);
        s.fillStyle = '#241812'; wings(false); s.fill(EAGLE.body);
        s.fillStyle = '#f2a41c'; s.fill(EAGLE.beak);
        s.fillStyle = '#fffdf7'; s.fill(EAGLE.head);
    }

    function label(f) {
        if (!f.name) return;
        const small = W < 700;
        const px = small ? 11 : 14;
        g.font = `600 ${px}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        const words = f.name.split(' ');
        const whole = g.measureText(f.name).width;
        const lines = whole < f.w - 14 ? [f.name] : words;
        const wide = Math.max(...lines.map((l) => g.measureText(l).width));
        const high = lines.length * px * 1.2 + (f.safe ? px * 1.5 : 0);
        if (wide > f.w - 10 || high > f.h - 6) return;
        const x = f.cx, y = f.cy - high / 2;
        g.fillStyle = f.gold > 0.5 && !f.cleared ? colors.goldInk : colors.ink;
        g.textAlign = 'center'; g.textBaseline = 'top';
        if (f.safe) {
            const k = px / 14;
            g.save(); g.translate(x, y + 7 * k); g.scale(k, k);
            g.beginPath(); g.roundRect(-6.5, -1, 13, 10, 2.5); g.fill();
            g.lineWidth = 2; g.strokeStyle = g.fillStyle; g.beginPath(); g.arc(0, -1.5, 4, Math.PI, 0); g.stroke(); g.restore();
        }
        lines.forEach((l, i) => g.fillText(l, x, y + (f.safe ? px * 1.5 : 0) + i * px * 1.2));
    }

    function drawGround() {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.fillStyle = colors.hedge;
        g.fillRect(0, 0, W, H);
        for (const f of fields) {
            g.fillStyle = f.free ? colors.bare : colors.green[f.shade];
            g.fill(f.path);
            if (f.gold > 0.01) { g.globalAlpha = f.gold; g.fillStyle = picked.has(f.job) ? colors.gold : colors.dim; g.fill(f.path); g.globalAlpha = 1; }
            if (!f.free) { g.save(); g.clip(f.path); g.strokeStyle = colors.line; g.lineWidth = 1.6; g.stroke(f.lines); g.restore(); }
            if (f.bare > 0.01) { g.globalAlpha = f.bare; g.fillStyle = colors.bare; g.fill(f.path); g.globalAlpha = 1; }
            if (f.safe) { g.strokeStyle = colors.safe; g.lineWidth = W < 700 ? 2 : 3; g.stroke(f.path); }
            if (over === f && !f.free) { g.globalAlpha = 0.16; g.fillStyle = '#fff'; g.fill(f.path); g.globalAlpha = 1; }
        }
        for (const [x, y, r, tone] of trees) { g.fillStyle = colors.wood[tone]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        g.fillStyle = colors.tree;
        for (const f of fields) for (const [x, y, r] of f.trees) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        fields.forEach(label);
    }

    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (!seen && !scanning) return;
        for (const f of fields) {
            for (const [key, aim] of [['gold', f.found && !f.cleared ? 1 : 0], ['bare', f.cleared ? 1 : 0]]) {
                if (f[key] === aim) continue;
                const step = (still.matches ? 1 : dt * 3.2);
                f[key] = aim > f[key] ? Math.min(f[key] + step, 1) : Math.max(f[key] - step, 0);
                dirty = true;
            }
        }
        if (dirty) { dirty = false; drawGround(); }
        if (!still.matches) fly(dt, now);
        drawBird(now);
    }

    const at = (event) => {
        const r = ground.getBoundingClientRect();
        g.setTransform(1, 0, 0, 1, 0, 0);
        return fields.find((f) => g.isPointInPath(f.path, event.clientX - r.left, event.clientY - r.top)) ?? null;
    };
    sky.addEventListener('pointermove', (event) => {
        const f = at(event);
        if (f !== over) { over = f; dirty = true; sky.style.cursor = f?.job && f.found && !f.cleared ? 'pointer' : ''; }
        onPoint(f, event);
    });
    sky.addEventListener('pointerleave', () => { over = null; dirty = true; onPoint(null); });
    sky.addEventListener('click', (event) => { const f = at(event); if (f?.job && f.found && !f.cleared) onPick(f.job); onPoint(f, event); });
    dark.addEventListener('change', read);
    new ResizeObserver(() => { if (ground.clientWidth !== W || ground.clientHeight !== H) layout(); }).observe(ground);
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(ground);
    layout();
    requestAnimationFrame((now) => { last = now; frame(now); });

    return {
        scan,
        pick(jobs) { picked = new Set(jobs); dirty = true; },
        clear(jobs) { for (const f of fields) if (jobs.includes(f.job) && f.found) f.cleared = true; }
    };
}
