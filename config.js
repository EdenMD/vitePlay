// config.chido-ad.js — "The Story of Chido" | website ad for Zimbabwean businesses
// Format: 9:16 portrait (WhatsApp status / TikTok / Reels). Same look + illustration library as the books.co.zw ads.
// Voice: your cloned voice via Chatterbox, with per-scene emotion (sad → hopeful → excited).
// TIMING: every animation (CSS keyframes + reveals) is driven by apexframe's video time `t`, never the real clock
//         (same idea as apply-seek-patch.js), so nothing runs fast on slow CI machines.

const VOICE_URL = 'https://files.catbox.moe/k65tha.aac';
async function prepareVoice() {   // logs go to STDERR: stdout feeds $GITHUB_ENV
    try {
        const fs = require('fs'), path = require('path');
        const { execFileSync } = require('child_process');
        const dir = path.join(__dirname, 'voices');
        const raw = path.join(dir, 'my-voice.aac'), wav = path.join(dir, 'my-voice.wav');
        if (fs.existsSync(wav) && fs.statSync(wav).size > 50000) return wav;
        fs.mkdirSync(dir, { recursive: true });
        const res = await fetch(VOICE_URL, { signal: AbortSignal.timeout(60000) });
        if (!res.ok) throw new Error('voice download HTTP ' + res.status);
        fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
        execFileSync('ffmpeg', ['-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70,loudnorm=I=-18:TP=-2', '-t', '20', '-ac', '1', '-ar', '24000', wav], { stdio: 'ignore' });
        console.error('[voice] prepared ' + wav);
        return wav;
    } catch (e) { console.error('[voice] using URL directly: ' + e.message); return VOICE_URL; }
}

const THEME = {
    paper: '#fbf6ea', ink: '#1d2b25', green: '#25d366', green2: '#128c7e', deep: '#075e54',
    mint: '#d9fdd3', white: '#ffffff', sand: '#efe3c8', peach: '#ffd9bf', sun: '#ffd166',
    coral: '#ff7a59', blue: '#53bdeb', sky: '#6c8cff', dark: '#0f2f28', muted: '#6b7a72',
    shadow: 'rgba(29,43,37,0.14)'
};
const SKIN = { deep: '#7a4a2e', dark: '#5a3622', mid: '#a06a45' };
const FI = "'Poppins','Nunito','Segoe UI','Helvetica Neue',Arial,sans-serif";
const FM = "'JetBrains Mono','SF Mono','Courier New',Courier,monospace";

// ── helpers ─────────────────────────────────────────────────────
function T(x, y, str, size = 30, fill = THEME.ink, anchor = 'middle', font = FI, extra = '') {
    const w = /font-weight/.test(extra) ? '' : 'font-weight="800" ';
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-family="${font}" ${w}${extra}>${str}</text>`;
}
const M = (x, y, str, size = 26, fill = THEME.ink, anchor = 'middle') =>
    T(x, y, str, size, fill, anchor, FM, 'font-weight="bold"');
// The engine speeds visuals up when compiling to video, so every animation is slowed x1.5 here.
const SLOW = 1;   // seek-driven timing: no speed compensation needed
const ORG = { top: '50% 0%', bottom: '50% 100%', left: '0% 50%', right: '100% 50%', center: '50% 50%' };
function an(cls, d = 2, dl = 0, o = 'center', extra = '') {
    const org = Array.isArray(o)
        ? `transform-box:view-box;transform-origin:${o[0]}px ${o[1]}px;`
        : `transform-box:fill-box;transform-origin:${ORG[o] || o};`;
    return `class="a ${cls}" style="--d:${(d * SLOW).toFixed(2)}s;--dl:${(dl * SLOW).toFixed(2)}s;${org}${extra}"`;
}
function arrow(x1, y1, x2, y2, color = THEME.green2, w = 8) {
    const dx = x2 - x1, dy = y2 - y1, ang = Math.atan2(dy, dx), cx = x1 + dx / 2 - dy * .15, cy = y1 + dy / 2 + dx * .15, h = 24;
    return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${an('flow dash', 1)}/>
      <line x1="${x2}" y1="${y2}" x2="${x2 - h * Math.cos(ang - .5)}" y2="${y2 - h * Math.sin(ang - .5)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>
      <line x1="${x2}" y1="${y2}" x2="${x2 - h * Math.cos(ang + .5)}" y2="${y2 - h * Math.sin(ang + .5)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}
const rng = (seed) => { let r = seed; return () => { r = (r * 9301 + 49297) % 233280; return r / 233280; }; };
function sparks(x, y, n = 8, col = THEME.sun, len = 22, d = .5) {
    let o = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + .3;
        o += `<line ${an('blink', d, i * .07)} x1="${x + Math.cos(a) * 8}" y1="${y + Math.sin(a) * 8}" x2="${x + Math.cos(a) * len}" y2="${y + Math.sin(a) * len}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return o;
}
function blobs(seed = 1, n = 5) {
    const rnd = rng(seed), ids = ['blA', 'blB', 'blC']; let o = '';
    for (let i = 0; i < n; i++) {
        const r = 200 + rnd() * 220, x = Math.round(rnd() * 1000), y = Math.round(rnd() * 1480);
        o += `<circle ${an('float', (6 + rnd() * 5).toFixed(1), (rnd() * 3).toFixed(1))} cx="${x}" cy="${y}" r="${r.toFixed(0)}" fill="url(#${ids[i % 3]})"/>`;
    }
    return o;
}

// ══ ILLUSTRATION LIBRARY ════════════════════════════════════════
// Flat vector, no outlines, soft shadows. Every item is centred on 0,0 unless noted,
// returns an SVG string, and is safe to drop into any group's `svg`.
const mix = (a, b, t) => {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const shade = (c, t = .18) => mix(c, '#000000', t);
const tint = (c, t = .35) => mix(c, '#ffffff', t);

// UI blocks
function card(w, h, fill = '#fff', r = 36) {
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${fill}" filter="url(#sh)"/>`;
}
function pill(w, h, fill, label, size = 34, col = '#fff') {
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" filter="url(#sh)"/>${T(0, size * .36, label, size, col)}`;
}
function bubble(w, h, fill, side = 'left') {
    const l = -w / 2, r = w / 2, b = h / 2;
    const tail = side === 'left'
        ? `<path d="M${l + 6} ${b - 36} L${l - 22} ${b + 6} Q${l + 8} ${b + 6} ${l + 38} ${b - 10}Z" fill="${fill}"/>`
        : `<path d="M${r - 6} ${b - 36} L${r + 22} ${b + 6} Q${r - 8} ${b + 6} ${r - 38} ${b - 10}Z" fill="${fill}"/>`;
    return `<g filter="url(#sh)"><rect x="${l}" y="${-h / 2}" width="${w}" height="${h}" rx="34" fill="${fill}"/>${tail}</g>`;
}
const typing = () => [-30, 0, 30].map((x, i) => `<circle cx="${x}" cy="0" r="10" fill="${THEME.muted}" ${an('bob', .7, i * .15)}/>`).join('');
const sparkle = (col = THEME.sun, s = 1) =>
    `<path transform="scale(${s})" d="M0 -24 Q4 -4 24 0 Q4 4 0 24 Q-4 4 -24 0 Q-4 -4 0 -24Z" fill="${col}"/>`;
const checkBadge = (r = 30) =>
    `<circle r="${r}" fill="${THEME.green}"/><path d="M${-r * .38} 0 l${r * .26} ${r * .28} l${r * .5} ${-r * .56}" fill="none" stroke="#fff" stroke-width="${r * .26}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Characters — origin = neck base. head centre (0,-94). Use with desk() or inside an avatar() circle.
function person({ skin = SKIN.deep, hair = '#1a1411', style = 'short', top = THEME.green2, collar = '#fff', mood = 'happy', arms = 'none' } = {}) {
    const sk2 = shade(skin, .16), eye = '#24150e';
    const back = style === 'afro' ? `<circle cx="0" cy="-104" r="86" fill="${hair}"/>`
        : style === 'bun' ? `<circle cx="0" cy="-184" r="30" fill="${hair}"/>`
        : style === 'braids' ? [-62, -44, -26, 26, 44, 62].map(x => `<path d="M${x} -110 Q${x * 1.25} -40 ${x * 1.1} 20" stroke="${hair}" stroke-width="15" stroke-linecap="round" fill="none"/>`).join('') : '';
    const front = {
        short: `<path d="M-58 -98 Q-66 -172 0 -170 Q66 -172 58 -98 Q46 -132 0 -130 Q-46 -132 -58 -98Z" fill="${hair}"/>`,
        afro: `<path d="M-54 -108 Q-30 -146 0 -142 Q30 -146 54 -108 Q30 -128 0 -126 Q-30 -128 -54 -108Z" fill="${hair}"/>`,
        bun: `<path d="M-58 -98 Q-66 -166 0 -166 Q66 -166 58 -98 Q40 -140 0 -138 Q-40 -140 -58 -98Z" fill="${hair}"/>`
    };
    const armSvg = arms === 'desk'
        ? `<path d="M-100 78 Q-122 150 -66 168" stroke="${top}" stroke-width="46" fill="none" stroke-linecap="round"/><path d="M100 78 Q122 150 66 168" stroke="${top}" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="-62" cy="168" r="24" fill="${skin}"/><circle cx="62" cy="168" r="24" fill="${skin}"/>` : '';
    const brows = mood === 'worry'
        ? `<path d="M-34 -108 L-10 -118 M34 -108 L10 -118" stroke="${eye}" stroke-width="5" stroke-linecap="round"/>`
        : `<path d="M-32 -112 Q-21 -118 -10 -112 M10 -112 Q21 -118 32 -112" stroke="${eye}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const mouth = mood === 'worry'
        ? `<path d="M-14 -60 Q0 -70 14 -60" stroke="${eye}" stroke-width="5" stroke-linecap="round" fill="none"/>`
        : `<path d="M-20 -68 Q0 -42 20 -68Z" fill="#3a1712"/><path d="M-12 -62 Q0 -52 12 -62Z" fill="#ff8a7a"/>`;
    return `<g>${back}
      <path d="M-112 240 V74 Q-112 -2 -46 -6 H46 Q112 -2 112 74 V240Z" fill="${top}"/>${armSvg}
      <path d="M-24 -50 H24 V-2 Q0 26 -24 -2Z" fill="${sk2}"/><path d="M-34 -6 L0 50 L34 -6Z" fill="${collar}"/>
      <ellipse cx="-57" cy="-88" rx="11" ry="15" fill="${skin}"/><ellipse cx="57" cy="-88" rx="11" ry="15" fill="${skin}"/>
      <ellipse cx="0" cy="-94" rx="56" ry="64" fill="${skin}"/>${front[style] || front.short}
      <ellipse cx="-21" cy="-92" rx="6.5" ry="8.5" fill="${eye}"/><ellipse cx="21" cy="-92" rx="6.5" ry="8.5" fill="${eye}"/>
      <circle cx="-19" cy="-95" r="2.4" fill="#fff"/><circle cx="23" cy="-95" r="2.4" fill="#fff"/>${brows}
      <path d="M-5 -80 Q0 -72 5 -80" stroke="${shade(skin, .3)}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="-34" cy="-70" rx="11" ry="7" fill="#ff7d6b" opacity=".22"/><ellipse cx="34" cy="-70" rx="11" ry="7" fill="#ff7d6b" opacity=".22"/>${mouth}</g>`;
}
const desk = (w = 780, y = 176) =>
    `<g filter="url(#sh)"><rect x="${-w / 2}" y="${y}" width="${w}" height="40" rx="14" fill="#f3d9b4"/></g><rect x="${-w / 2 + 30}" y="${y + 40}" width="${w - 60}" height="130" rx="10" fill="#e6c598"/><rect x="${-w / 2 + 8}" y="${y + 3}" width="${w - 16}" height="8" rx="4" fill="#fff" opacity=".4"/>`;
// round avatar: backdrop circle r150 + person cropped by the circle
const avatar = (id, bg, p) =>
    `<defs><clipPath id="${id}"><circle r="150"/></clipPath></defs><circle r="150" fill="${bg}" filter="url(#sh)"/><g clip-path="url(#${id})"><g transform="translate(0 58)">${p}</g></g>`;

// Props
function paper({ w = 150, h = 200, head = THEME.green2, lines = 5, badge = 'PDF', tick = false, title = '' } = {}) {
    let o = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="#fff" filter="url(#sh)"/>`;
    o += `<path d="M${-w / 2} ${-h / 2 + 14} Q${-w / 2} ${-h / 2} ${-w / 2 + 14} ${-h / 2} H${w / 2 - 14} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 14} V${-h / 2 + 46} H${-w / 2}Z" fill="${head}"/>`;
    o += title ? T(-w / 2 + 16, -h / 2 + 31, title, 16, '#fff', 'start') : `<rect x="${-w / 2 + 16}" y="${-h / 2 + 16}" width="${w * .42}" height="8" rx="4" fill="#fff" opacity=".9"/>`;
    for (let i = 0; i < lines; i++) {
        const y = -h / 2 + 70 + i * ((h - (badge ? 150 : 110)) / Math.max(1, lines - 1));
        o += `<rect x="${-w / 2 + 16}" y="${y}" width="${(i % 3 === 2 ? .5 : .8) * (w - (tick ? 76 : 32))}" height="8" rx="4" fill="#e3e8e4"/>`;
        if (tick) o += `<path d="M${w / 2 - 34} ${y + 4} l6 6 l13 -15" fill="none" stroke="${THEME.green}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (badge) o += `<rect x="${w / 2 - 62}" y="${h / 2 - 42}" width="48" height="26" rx="8" fill="${THEME.coral}"/>${T(w / 2 - 38, h / 2 - 23, badge, 15, '#fff')}`;
    return o;
}
function book(color = THEME.green2, w = 110, h = 150) {
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="${color}" filter="url(#sh)"/><rect x="${-w / 2}" y="${-h / 2}" width="16" height="${h}" rx="8" fill="${shade(color, .2)}"/><rect x="${-w / 2 + 30}" y="${-h / 2 + 28}" width="${w - 60}" height="10" rx="5" fill="#fff" opacity=".85"/><rect x="${-w / 2 + 30}" y="${-h / 2 + 48}" width="${(w - 60) * .6}" height="8" rx="4" fill="#fff" opacity=".6"/>`;
}
const OPENBOOK = `<path d="M-62 -34 Q-31 -50 0 -30 Q31 -50 62 -34 V42 Q31 26 0 46 Q-31 26 -62 42Z" fill="#fff"/><path d="M0 -30 V46" stroke="${THEME.green2}" stroke-width="5"/><path d="M-44 -14 Q-28 -22 -12 -12 M12 -12 Q28 -22 44 -14 M-44 4 Q-28 -4 -12 6 M12 6 Q28 -4 44 4" stroke="${tint(THEME.green2, .6)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const MARK = (s = 1) => `<g transform="scale(${s})" filter="url(#sh)"><rect x="-70" y="-70" width="140" height="140" rx="40" fill="url(#gg)"/><g transform="translate(0 4) scale(.86)">${OPENBOOK}</g><g transform="translate(46 -46)">${sparkle('#fff', .45)}</g></g>`;
const laptopBack = (w = 300, h = 190) =>
    `<g filter="url(#sh)"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="16" fill="${THEME.dark}"/></g><rect x="${-w / 2 + 10}" y="${-h + 10}" width="${w - 20}" height="${h - 20}" rx="10" fill="#17463b"/><g transform="translate(0 ${-h / 2}) scale(.5)"><circle r="40" fill="url(#gg)"/>${sparkle('#fff', 1)}</g><path d="M${-w / 2 - 24} 0 H${w / 2 + 24} L${w / 2 + 8} 16 H${-w / 2 - 8}Z" fill="#cfd8d2"/>`;
const BELL = `<path d="M0 -70 Q-56 -64 -56 0 V30 L-72 52 H72 L56 30 V0 Q56 -64 0 -70Z" fill="${THEME.sun}" filter="url(#sh)"/><circle cy="-76" r="10" fill="#e8ab1e"/><path d="M-20 60 Q0 86 20 60Z" fill="#e8ab1e"/><path d="M-34 -30 Q-40 -10 -40 10" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".5"/>`;
const ENVELOPE = `<rect x="-95" y="-65" width="190" height="130" rx="20" fill="#fff" filter="url(#sh)"/><path d="M-95 -45 Q-95 -65 -75 -65 H75 Q95 -65 95 -45 L0 14Z" fill="#dff3e6"/><path d="M-95 60 L-30 4 M95 60 L30 4" stroke="#e3e8e4" stroke-width="6" stroke-linecap="round"/>`;
const AI_ORB = `<circle r="70" fill="url(#gg)" filter="url(#sh)"/><g ${an('spin', 8, 0, [0, 0])}><circle r="94" fill="none" stroke="${THEME.green}" stroke-width="6" stroke-dasharray="4 24" stroke-linecap="round"/></g><g transform="scale(1.7)">${sparkle('#fff')}</g><g transform="translate(34 -36)">${sparkle('#fff', .6)}</g>`;

// Icon glyphs (≈ ±16, white, drawn on a coloured circle)
const GL = {
    maths: `<path d="M-11 0 H11 M0 -11 V11" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    physics: [0, 60, 120].map(r => `<ellipse rx="16" ry="7" fill="none" stroke="#fff" stroke-width="3" transform="rotate(${r})"/>`).join('') + `<circle r="3.5" fill="#fff"/>`,
    chem: `<path d="M-5 -15 H5 V-4 L15 13 Q17 17 13 17 H-13 Q-17 17 -15 13 L-5 -4Z" fill="#fff"/>`,
    bio: `<path d="M-13 12 Q-15 -13 13 -15 Q15 13 -13 12Z" fill="#fff"/>`,
    acc: `<circle r="14" fill="none" stroke="#fff" stroke-width="3.5"/>${T(0, 7, '$', 18, '#fff')}`,
    more: [-11, 0, 11].map(x => `<circle cx="${x}" cy="0" r="3.8" fill="#fff"/>`).join(''),
    cap: `<path d="M0 -13 L26 -2 L0 9 L-26 -2Z" fill="#fff"/><path d="M-14 5 V16 Q0 24 14 16 V5 L0 11Z" fill="#fff" opacity=".85"/>`,
    bag: `<path d="M-14 -4 H14 L12 18 H-12Z" fill="#fff"/><path d="M-7 -4 V-9 Q0 -18 7 -9 V-4" stroke="#fff" stroke-width="3.5" fill="none"/>`,
    monitor: `<rect x="-16" y="-14" width="32" height="22" rx="4" fill="#fff"/><rect x="-8" y="11" width="16" height="4" rx="2" fill="#fff"/>`,
    wrench: `<g transform="rotate(-45)"><rect x="-4" y="-14" width="8" height="32" rx="3" fill="#fff"/><circle cy="-15" r="9" fill="#fff"/></g>`,
    qpaper: `<path d="M-11 -16 H4 L12 -8 V16 H-11Z" fill="#fff"/><path d="M-5 -2 H6 M-5 5 H6" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linecap="round"/>`,
    notes: `<rect x="-13" y="-16" width="26" height="32" rx="5" fill="#fff"/><path d="M-6 -6 H7 M-6 1 H7 M-6 8 H2" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linecap="round"/>`,
    plan: `<rect x="-15" y="-13" width="30" height="28" rx="5" fill="#fff"/><rect x="-15" y="-13" width="30" height="9" rx="4" fill="rgba(0,0,0,.25)"/><path d="M-8 3 H8 M-8 9 H2" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linecap="round"/>`,
    txt: T(0, 9, 'Aa', 24, '#fff')
};
const dot = (color, glyph, r = 30, s = 1) => `<circle r="${r}" fill="${color}"/><g transform="scale(${s})">${glyph}</g>`;

// ── library additions (v2): shelves, search, upload, timer, notebook ──
function shelf(w = 860, rows = 2, seed = 3, gap = 0, rowH = 210) {
    const rnd = rng(seed), cols = [THEME.green2, THEME.coral, THEME.sky, THEME.sun, THEME.deep, THEME.green, '#b78cf0', '#ff9f68'];
    const H = rows * rowH + 24;
    let o = `<g filter="url(#sh)"><rect x="${-w / 2}" y="${-H / 2}" width="${w}" height="${H}" rx="28" fill="#f7e8c9"/></g><rect x="${-w / 2 + 8}" y="${-H / 2 + 8}" width="${w - 16}" height="${H - 16}" rx="22" fill="none" stroke="#dcb985" stroke-width="16"/>`;
    for (let r = 0; r < rows; r++) {
        const by = -H / 2 + 12 + (r + 1) * rowH;
        let x = -w / 2 + 34;
        for (;;) {
            const bw = 34 + Math.floor(rnd() * 28), bh = 100 + Math.floor(rnd() * (rowH - 150)), c = cols[Math.floor(rnd() * cols.length)];
            if (x + bw > w / 2 - 34 - gap) break;
            o += `<rect x="${x}" y="${by - bh}" width="${bw}" height="${bh}" rx="7" fill="${c}"/><rect x="${x}" y="${by - bh + 20}" width="${bw}" height="7" fill="#fff" opacity=".65"/><rect x="${x + bw * .25}" y="${by - bh + 44}" width="${bw * .5}" height="${Math.min(40, bh - 70)}" rx="4" fill="#fff" opacity=".25"/>`;
            x += bw + 7;
        }
        o += `<rect x="${-w / 2 + 14}" y="${by}" width="${w - 28}" height="16" rx="8" fill="#dcb985"/>`;
    }
    return o;
}
const MAGNIFIER = (col = '#fff') => `<circle cx="-5" cy="-5" r="15" fill="none" stroke="${col}" stroke-width="5"/><line x1="7" y1="7" x2="18" y2="18" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`;
const CLOUD_UP = `<path d="M-70 36 Q-112 36 -112 -4 Q-112 -42 -72 -44 Q-60 -90 -8 -90 Q42 -90 54 -46 Q104 -46 106 -4 Q106 36 66 36Z" fill="#fff" filter="url(#sh)"/><path d="M0 18 V-38 M-24 -14 L0 -40 L24 -14" fill="none" stroke="${THEME.green2}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
const STOPWATCH = `<rect x="-11" y="-92" width="22" height="18" rx="6" fill="${THEME.green2}"/><circle r="62" fill="#fff" filter="url(#sh)"/><circle r="62" fill="none" stroke="${THEME.green2}" stroke-width="10"/>${[0, 90, 180, 270].map(a => `<line x1="0" y1="-50" x2="0" y2="-42" stroke="${THEME.muted}" stroke-width="5" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}<g ${an('spin', 2, 0, [0, 0])}><line x1="0" y1="0" x2="0" y2="-38" stroke="${THEME.coral}" stroke-width="7" stroke-linecap="round"/></g><circle r="7" fill="${THEME.ink}"/>`;
const NOTEBOOK = `<rect x="-62" y="-82" width="124" height="164" rx="16" fill="${THEME.sun}" filter="url(#sh)"/>${[-56, -28, 0, 28, 56].map(y => `<circle cx="-62" cy="${y}" r="7" fill="${shade(THEME.sun, .25)}"/>`).join('')}<rect x="-36" y="-52" width="74" height="10" rx="5" fill="#fff" opacity=".9"/>${[-24, -2, 20, 42].map((y, i) => `<rect x="-36" y="${y}" width="${i % 2 ? 54 : 74}" height="8" rx="4" fill="#fff" opacity=".6"/>`).join('')}`;
const G_TICK = `<path d="M-12 0 l8 9 l16 -18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

const ILLO = { person, desk, avatar, paper, book, MARK, OPENBOOK, laptopBack, BELL, ENVELOPE, AI_ORB, GL, dot, sparkle, checkBadge, card, pill, bubble, typing, shelf, MAGNIFIER, CLOUD_UP, STOPWATCH, NOTEBOOK };

// ── scene engine: ALL motion is a function of video time t (seek-driven) ─────────────────────
const CSS_ANIM = `
  .a{animation-duration:var(--d,2s);animation-delay:var(--dl,0s);animation-iteration-count:var(--n,infinite);
     animation-direction:var(--dir,alternate);animation-timing-function:var(--e,ease-in-out);animation-fill-mode:var(--fm,both);animation-play-state:paused}
  .float{animation-name:float}.bob{animation-name:bob}.pulse{animation-name:pulse}
  .spin{animation-name:spin;--dir:normal;--e:linear}
  .flow{animation-name:flow;--dir:normal;--e:linear}.dash{stroke-dasharray:16 12}
  .rise{animation-name:rise;--dir:normal;--e:ease-out}.drift{animation-name:drift;--dir:normal;--e:linear}
  .move{animation-name:move}.moveonce{animation-name:move;--n:1;--dir:normal}
  .growx{animation-name:growx;--n:1;--dir:normal}.growy{animation-name:growy;--n:1;--dir:normal}
  .draw{animation-name:draw;--n:1;--dir:normal;--e:ease-out;stroke-dasharray:1000;stroke-dashoffset:1000}
  .rot{animation-name:rot}.twinkle{animation-name:twinkle}.wobble{animation-name:wobble}
  .blink{animation-name:blink;--e:steps(1,end)}.ring{animation-name:ring;--dir:normal;--e:ease-out}
  .fadein{animation-name:fadein;--n:1;--dir:normal}
  .pop{animation-name:pop;--n:1;--dir:normal;--e:cubic-bezier(.2,1.6,.4,1)}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
  @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.06);opacity:.92}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes flow{to{stroke-dashoffset:-56}}
  @keyframes rise{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translateY(var(--dy,-260px)) scale(var(--sc,1.8));opacity:0}}
  @keyframes drift{from{transform:translateX(0)}to{transform:translateX(var(--dx,200px))}}
  @keyframes move{from{transform:translate(0,0)}to{transform:translate(var(--dx,0px),var(--dy,0px))}}
  @keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes draw{to{stroke-dashoffset:0}}
  @keyframes rot{from{transform:rotate(var(--r0,0deg))}to{transform:rotate(var(--r1,90deg))}}
  @keyframes twinkle{0%,100%{opacity:.2}50%{opacity:1}}
  @keyframes wobble{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
  @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:.12}}
  @keyframes ring{0%{transform:scale(.2);opacity:.9}100%{transform:scale(2.8);opacity:0}}
  @keyframes fadein{from{opacity:0}to{opacity:1}}
  @keyframes pop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}
`;
const SEEK_JS = `
  var T0={},seen={},gone={},TL=[],badgeT=null;
  function nz(w){return (w||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
  function mk(el,kf,dur,ease,t0){var a=el.animate(kf,{duration:dur,easing:ease,fill:'both'});a.pause();a.currentTime=0;TL.push({a:a,t0:t0})}
  function owner(el){while(el&&el.tagName!=='BODY'){var c=el.classList;if(c&&(c.contains('revealgrp')||c.contains('always')))return el;el=el.parentNode}return null}
  function show(id,t){if(seen[id])return;seen[id]=1;T0[id]=t;var el=document.getElementById(id);if(!el)return;
    mk(el,[{opacity:0},{opacity:1}],500,'ease',t);
    mk(el,[{transform:'translateY(34px) scale(.86)'},{transform:'none'}],900,'cubic-bezier(.2,1.5,.4,1)',t)}
  function hide(id,t){if(gone[id]||!seen[id])return;gone[id]=1;var el=document.getElementById(id);if(!el)return;
    mk(el,[{opacity:1},{opacity:0}],350,'ease',t);mk(el,[{transform:'none'},{transform:'translateY(-20px) scale(.9)'}],350,'ease',t)}
  function seek(t){
    var all=document.getAnimations();
    for(var i=0;i<all.length;i++){var a=all[i];
      if(typeof CSSAnimation!=='undefined'&&a instanceof CSSAnimation){
        var g=owner(a.effect&&a.effect.target),t0=0;
        if(g&&g.classList.contains('revealgrp'))t0=(T0[g.id]===undefined)?-1:T0[g.id];
        a.pause();a.currentTime=t0<0?0:Math.max(0,(t-t0)*1000)}}
    for(var j=0;j<TL.length;j++)TL[j].a.currentTime=Math.max(0,(t-TL[j].t0)*1000)}
  function wire(map,hideMap,fb,hideFb){
    seek(0);
    window.addEventListener('apexframe',function(e){
      var d=e.detail||{},w=nz(d.word),t=+d.t||0,i;
      if(badgeT===null){badgeT=t;mk(document.getElementById('badge'),[{opacity:0},{opacity:1}],600,'ease',t)}
      if(map[w])map[w].forEach(function(id){show(id,t)});
      for(i=0;i<fb.length;i++)if(t>=fb[i][1])show(fb[i][0],fb[i][1]);
      if(hideMap[w])hideMap[w].forEach(function(id){hide(id,t)});
      for(i=0;i<hideFb.length;i++)if(t>=hideFb[i][1])hide(hideFb[i][0],hideFb[i][1]);
      seek(t)});
    document.body.setAttribute('data-ready','1')}
`;
const THEMES = {
    cream: `background:radial-gradient(900px 700px at 12% 8%,rgba(255,214,170,.55),transparent 60%),radial-gradient(900px 800px at 92% 88%,rgba(197,240,205,.6),transparent 60%),linear-gradient(165deg,#fffaf1,#f7eedb)`,
    mint: `background:radial-gradient(900px 700px at 90% 6%,rgba(255,224,190,.6),transparent 60%),radial-gradient(900px 800px at 8% 92%,rgba(255,244,190,.5),transparent 60%),linear-gradient(170deg,#fbf7ec,#e1f5e3)`,
    peach: `background:radial-gradient(900px 800px at 10% 95%,rgba(205,242,212,.65),transparent 60%),radial-gradient(800px 600px at 90% 5%,rgba(255,236,170,.5),transparent 60%),linear-gradient(170deg,#fff7ec,#fde3cd)`,
    night: `background:radial-gradient(900px 700px at 80% 10%,rgba(120,110,230,.35),transparent 60%),linear-gradient(175deg,#0e1b38,#1b2d5a 60%,#2b2658)`
};
const DEFS = `<defs>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#1d2b25" flood-opacity=".14"/></filter>
    <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3be07f"/><stop offset="1" stop-color="#0f9d73"/></linearGradient>
    <radialGradient id="blA"><stop offset="0" stop-color="#ffd9b8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd9b8" stop-opacity="0"/></radialGradient>
    <radialGradient id="blB"><stop offset="0" stop-color="#c9f2d0" stop-opacity=".9"/><stop offset="1" stop-color="#c9f2d0" stop-opacity="0"/></radialGradient>
    <radialGradient id="blC"><stop offset="0" stop-color="#fff0b3" stop-opacity=".9"/><stop offset="1" stop-color="#fff0b3" stop-opacity="0"/></radialGradient>
  </defs>`;
function comicScene({ badge, badgeColor, theme = 'cream', groups }) {
    const rm = {}, hm = {}, fb = [], hfb = [];
    groups.forEach(g => {
        if (g.always) return;
        if (g.w) (rm[g.w] = rm[g.w] || []).push(g.id);
        if (g.t !== undefined) fb.push([g.id, +g.t.toFixed(2)]);
        if (g.hw) (hm[g.hw] = hm[g.hw] || []).push(g.id);
        if (g.ht !== undefined) hfb.push([g.id, +g.ht.toFixed(2)]);
    });
    const night = theme === 'night', bc = badgeColor || (night ? '#fff' : THEME.deep);
    const gh = groups.map(g => `<g transform="translate(${g.x || 0} ${g.y || 0})"><g transform="scale(${g.s || 1})"><g id="${g.id}" class="${g.always ? 'always' : 'revealgrp'}">${g.svg}</g></g></g>`).join('\n');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1080px;height:1920px;overflow:hidden;${THEMES[theme]};font-family:${FI};color:${THEME.ink}}
  .badge{position:absolute;top:120px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:16px;background:${night ? '#1d2f5c' : '#fff'};color:${night ? '#fff' : bc};
    font:800 44px ${FI};padding:16px 42px 16px 30px;border-radius:999px;box-shadow:0 12px 34px ${THEME.shadow};white-space:nowrap;z-index:10;opacity:0}
  .badge::before{content:'';width:20px;height:20px;border-radius:50%;background:${THEME.green}}
  svg#stage{position:absolute;left:40px;top:260px;width:1000px;height:1480px;overflow:visible}
  .revealgrp{opacity:0;transform-box:fill-box;transform-origin:center}
  ${CSS_ANIM}
</style></head><body>
  <div class="badge" id="badge">${badge}</div>
  <svg id="stage" viewBox="0 0 1000 1480" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    ${gh}
  </svg>
<script>${SEEK_JS}
  wire(${JSON.stringify(rm)}, ${JSON.stringify(hm)}, ${JSON.stringify(fb)}, ${JSON.stringify(hfb)});
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function tAt(tts, w) {       // late fallback time (seconds); the spoken word normally fires first
    const i = tts.split(/\s+/).map(norm).filter(Boolean).indexOf(w);
    if (i < 0) { console.error('[cue] "' + w + '" not in narration: ' + tts.slice(0, 40)); return 2; }
    return +(i / 1.8 + 0.6).toFixed(1);
}

// ── extra illustrations for this story ──
const sleepy = (skin = SKIN.deep) => `<ellipse cx="-21" cy="-92" rx="10" ry="12" fill="${skin}"/><ellipse cx="21" cy="-92" rx="10" ry="12" fill="${skin}"/><path d="M-31 -92 Q-21 -82 -11 -92 M11 -92 Q21 -82 31 -92" stroke="#24150e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const CHIDO = (mood = 'happy', sleep = false) => `<g>${person({ skin: SKIN.deep, style: 'braids', hair: '#1a1411', top: '#e8590c', collar: '#fff', mood })}${sleep ? sleepy() : ''}</g>`;
const MAN = (mood = 'happy', sleep = false) => `<g>${person({ skin: SKIN.mid, style: 'short', hair: '#1a1411', top: '#2c6bd5', collar: '#fff', mood })}${sleep ? sleepy(SKIN.mid) : ''}</g>`;
const WHITE = '#ffffff';

function shop({ id = 's', w = 420, h = 330, body = '#ffe9c7', stripe = THEME.coral, sign = 'SHOP', lit = true, inner = '', signCol = THEME.deep } = {}) {
    const win = { x: -w / 2 + 34, y: -h + 120, w: 250, h: 150 }, ns = 7, sw = w / ns;
    let o = `<ellipse cx="0" cy="8" rx="${w / 2 + 30}" ry="16" fill="#1d2b25" opacity=".14"/>`;
    o += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="18" fill="${body}" filter="url(#sh)"/>`;
    for (let i = 0; i < ns; i++) o += `<path d="M${-w / 2 + i * sw} ${-h + 8} h${sw} v52 a${sw / 2} ${sw / 2} 0 0 1 ${-sw} 0z" fill="${i % 2 ? '#fff' : stripe}"/>`;
    o += `<rect x="${-w / 2 + 40}" y="${-h - 54}" width="${w - 80}" height="62" rx="16" fill="${signCol}" filter="url(#sh)"/>${T(0, -h - 10, sign, 32, WHITE)}`;
    o += `<defs><clipPath id="wc_${id}"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14"/></clipPath></defs>`;
    o += `<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14" fill="${lit ? '#fff3c4' : '#c5d6e2'}"/>`;
    o += `<g clip-path="url(#wc_${id})">${inner}</g>`;
    o += `<rect x="${win.x - 6}" y="${win.y + win.h - 26}" width="${win.w + 12}" height="34" rx="8" fill="#d9ad7c"/>`;
    o += `<rect x="${w / 2 - 120}" y="-190" width="90" height="190" rx="10" fill="#9a6b45"/><rect x="${w / 2 - 108}" y="-176" width="66" height="110" rx="8" fill="${lit ? '#fff3c4' : '#c5d6e2'}"/><circle cx="${w / 2 - 48}" cy="-84" r="6" fill="#ffd166"/>`;
    return o;
}
const inWin = (p, k = .5) => `<g transform="translate(${-420 / 2 + 34 + 125} ${-330 + 120 + 118}) scale(${k})">${p}</g>`;
function browserWin(w = 520, h = 380, { url = 'www.yourshop.co.zw', accent = THEME.green2, title = 'SHOP', cart = true } = {}) {
    const l = -w / 2, t = -h / 2, hh = h * .28;
    let o = `<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="26" fill="#fff" filter="url(#sh)"/>`;
    o += `<path d="M${l} ${t + 26} Q${l} ${t} ${l + 26} ${t} H${-l - 26} Q${-l} ${t} ${-l} ${t + 26} V${t + 64} H${l}Z" fill="#eef1ef"/>`;
    [0, 1, 2].forEach(i => o += `<circle cx="${l + 34 + i * 26}" cy="${t + 32}" r="8" fill="${['#ff6b5e', '#ffc044', '#3ecf6b'][i]}"/>`);
    o += `<rect x="${l + 130}" y="${t + 16}" width="${w - 160}" height="32" rx="16" fill="#fff"/>${T(l + 148, t + 39, url, 18, THEME.muted, 'start', FI, 'font-weight="700"')}`;
    o += `<rect x="${l + 24}" y="${t + 84}" width="${w - 48}" height="${hh}" rx="16" fill="${accent}"/>${T(0, t + 84 + hh / 2 + 12, title, 34, WHITE)}`;
    const tw = (w - 48 - 32) / 3, ty = t + 84 + hh + 20, th = h - (84 + hh + 20) - 24;
    for (let i = 0; i < 3; i++) {
        const x = l + 24 + i * (tw + 16);
        o += `<rect x="${x}" y="${ty}" width="${tw}" height="${th}" rx="14" fill="#f3f6f4"/><circle cx="${x + tw / 2}" cy="${ty + th * .34}" r="${Math.min(tw, th) * .22}" fill="${[THEME.sun, THEME.peach, '#bfe6ff'][i]}"/>`;
        if (cart) o += `<rect x="${x + 14}" y="${ty + th - 38}" width="${tw - 28}" height="24" rx="12" fill="${THEME.green}"/>`;
    }
    return o;
}
function phone(w, h, inner) {
    return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="64" fill="${THEME.dark}" filter="url(#sh)"/><rect x="${-w / 2 + 16}" y="${-h / 2 + 16}" width="${w - 32}" height="${h - 32}" rx="50" fill="#fff"/><rect x="-60" y="${-h / 2 + 26}" width="120" height="14" rx="7" fill="${THEME.dark}"/><g transform="translate(${-w / 2 + 16} ${-h / 2 + 16})">${inner}</g>`;
}
const walker = (col = '#6c8cff', skin = SKIN.dark) => `<g ${an('bob', .5)}><circle cy="-110" r="24" fill="${skin}"/><rect x="-24" y="-84" width="48" height="80" rx="22" fill="${col}"/><rect x="-18" y="-8" width="14" height="48" rx="6" fill="#33403a"/><rect x="4" y="-8" width="14" height="48" rx="6" fill="#33403a"/></g>`;
const moon = (r = 54) => `<circle r="${r}" fill="#fff6cf"/><circle cx="${r * .42}" cy="${-r * .2}" r="${r * .86}" fill="#16264c"/>`;
const clockIcon = (r = 40, col = THEME.green2) => `<circle r="${r}" fill="#fff" stroke="${col}" stroke-width="7"/><path d="M0 ${-r * .6} V0 L${r * .42} ${r * .22}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const cartIcon = `<path d="M-18 -12 H-10 L-4 10 H12 L18 -6 H-7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-2" cy="18" r="4" fill="#fff"/><circle cx="12" cy="18" r="4" fill="#fff"/>`;
const chartIcon = `<rect x="-18" y="2" width="9" height="16" rx="3" fill="#fff"/><rect x="-4" y="-8" width="9" height="26" rx="3" fill="#fff"/><rect x="10" y="-18" width="9" height="36" rx="3" fill="#fff"/>`;
const pinIcon = `<path d="M0 18 C-16 0 -16 -8 -16 -12 A16 16 0 0 1 16 -12 C16 -8 16 0 0 18Z" fill="#fff"/><circle cy="-12" r="6" fill="rgba(0,0,0,.28)"/>`;
const tagIcon = `<path d="M-16 -2 L-2 -16 H16 V2 L2 16 Z" fill="#fff"/><circle cx="8" cy="-8" r="4" fill="rgba(0,0,0,.28)"/>`;
const qIcon = T(0, 12, '?', 40, '#fff');
const bigDot = (color, glyph, r = 44) => `<circle r="${r}" fill="${color}" filter="url(#sh)"/><g transform="scale(${r / 30})">${glyph}</g>`;
const orderPing = (txt = 'New order!') => `<g filter="url(#sh)"><rect x="-150" y="-42" width="300" height="84" rx="42" fill="${THEME.green}"/></g><g transform="translate(-102 0) scale(.55)">${BELL}</g>${T(30, 12, txt, 34, WHITE)}`;
const stars = (n = 26, seed = 4) => { const r = rng(seed); return [...Array(n)].map((_, i) => `<circle cx="${r() * 1000 | 0}" cy="${r() * 1300 | 0}" r="${2 + r() * 3.5}" fill="#fff" ${an('twinkle', 1.4 + r() * 2, r() * 2)}/>`).join(''); };

// ── narration (your ad copy, tuned for speech; emotion comes from punctuation + per-scene Chatterbox settings) ──
const TTS = {
  hook: "In Zimbabwe, most businesses don't have a website. And that... is a big mistake. Let me tell you about Chido.",
  shop: "Chido owned a small shop. Every day, she woke up early, opened her doors... and waited. Some people walked past. Most didn't even know her shop existed.",
  rival: "One day, her competitor across the road got a website. Suddenly, that competitor was open twenty four hours a day... even while sleeping!",
  google: "People on Google, searching for exactly what Chido sells, were finding them, not her. Orders were coming in automatically. The website was doing the marketing for them. Telling people where they are, what they sell, and why to buy. All day, every day.",
  realize: "Chido realized the problem wasn't her products. The problem was... nobody could find her.",
  fix: "So Chido got her own website. Now, while Chido is at home, her website is still working. While she's busy, it's taking orders. While she's sleeping, it's marketing her business to over a million people on Google, looking for her goods and services.",
  why: "So, why does every business need one? A website is open twenty four hours a day. It shows up when people search on Google. It takes orders while you rest. It makes you look professional, so people trust you. And it shows who is visiting, so you can make better decisions.",
  offer: "Don't be left behind, like Chido was. I can create a professional website for your business in just one day, and put it under your own professional domain, from as low as twenty dollars. Automated orders, data evaluation, and Google indexing. All done for you.",
  cta: "Message me now, and let your website do the marketing for you. Call, or WhatsApp: zero seven eight nine, five three zero, five seven five."
};
// Chatterbox emotion per scene: exaggeration up = more drama; cfgWeight down = slower, more deliberate
const EMO = { hook: [.6, .28], shop: [.4, .24], rival: [.7, .3], google: [.55, .28], realize: [.4, .22], fix: [.65, .3], why: [.5, .28], offer: [.6, .3], cta: [.7, .3] };

function ad(key, badge, theme, mk, o = {}) {
    const tts = TTS[key], [ex, cfg] = EMO[key];
    const g = (id, w, svg, x = {}) => Object.assign({ id, w, t: w ? tAt(tts, w) : .2, svg }, x);
    return {
        transition: 'fade', captions: false, lyricsTiming: 'whisperx',
        tts: { text: tts, pauseAfter: .45, exaggeration: ex, cfgWeight: cfg },
        layers: [{ type: 'background', color: theme === 'night' ? '#14234a' : THEME.paper }, comicScene({ badge, badgeColor: o.bc, theme, groups: mk(g) })]
    };
}
const S = {};
const BL = (n) => ({ id: 'bl', always: true, svg: blobs(n) });
const ROAD = (y) => `<rect x="-60" y="${y}" width="1120" height="110" rx="20" fill="#5b6560"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 190 - 20}" y="${y + 50}" width="100" height="10" rx="5" fill="#fff" opacity=".8"/>`).join('')}`;

// 0 HOOK
S.hook = ad('hook', 'Zimbabwe business', 'cream', g => [BL(3),
  g('shops', 'businesses', [['SHOP', '#2c6bd5'], ['SALON', '#c0508f'], ['REPAIRS', '#d98b00']].map((s, i) => `<g transform="translate(${170 + i * 330} 960) scale(.72)">${shop({ id: 'h' + i, sign: s[0], stripe: s[1], lit: true })}</g>`).join('') + [0, 1, 2].map(i => `<g transform="translate(${170 + i * 330} 660)"><g ${an('bob', 1.2, i * .2)}><rect x="-70" y="-26" width="140" height="52" rx="26" fill="${THEME.coral}" filter="url(#sh)"/>${T(0, 9, 'no website', 24, WHITE)}</g></g>`).join('')),
  g('web', 'website', `<g transform="translate(500 330)">${browserWin(600, 400, { url: 'www.', accent: '#9aa5a0', title: 'COMING SOON', cart: false })}<g ${an('pulse', .9)}><circle r="92" fill="${THEME.coral}" filter="url(#sh)"/><path d="M-40 -40 L40 40 M40 -40 L-40 40" stroke="#fff" stroke-width="20" stroke-linecap="round"/></g></g>`),
  g('mk', 'mistake', `<g transform="translate(500 1110)"><g ${an('wobble', .8)}><rect x="-300" y="-58" width="600" height="116" rx="58" fill="${THEME.coral}" filter="url(#sh)"/>${T(0, 20, 'A BIG MISTAKE', 60, WHITE)}</g></g>`),
  g('ch', 'chido', `<g transform="translate(330 1330) scale(.82)">${avatar('ch0', '#ffd9bf', CHIDO('happy'))}</g><g transform="translate(700 1270)"><g ${an('bob', 1.4)}>${bubble(400, 130, '#fff', 'left')}${T(0, 14, 'Meet Chido', 46, THEME.deep)}</g></g>`)
], { bc: THEME.deep });

// 1 SHOP
S.shop = ad('shop', 'The story of Chido', 'cream', g => [BL(5),
  { id: 'rd', always: true, svg: ROAD(1110) },
  g('sun', 'early', `<g transform="translate(170 150)"><g ${an('spin', 14, 0, [0, 0])}>${[...Array(10)].map((_, i) => `<rect x="-6" y="-92" width="12" height="30" rx="6" fill="${THEME.sun}" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="52" fill="${THEME.sun}"/></g><g transform="translate(330 150)">${pill(190, 76, '#fff', '5:30 am', 36, THEME.deep)}</g>`),
  g('shop', 'owned', `<g transform="translate(500 1085) scale(1.32)">${shop({ id: 'cs', sign: "CHIDO'S SHOP", inner: inWin(CHIDO('worry')) })}</g>`),
  g('open', 'doors', `<g transform="translate(790 880)"><g ${an('wobble', 1.6, 0, 'top')}><rect x="-70" y="-26" width="140" height="52" rx="14" fill="${THEME.green}" filter="url(#sh)"/>${T(0, 10, 'OPEN', 34, WHITE)}</g></g>`),
  g('wait', 'waited', `<g transform="translate(300 380)">${bubble(260, 120, '#fff', 'right')}<g transform="translate(0 4)">${typing()}</g></g>${T(300, 490, 'waiting…', 38, THEME.muted)}`),
  g('walk', 'walked', `<g transform="translate(0 1170)">${[['#6c8cff', 0], ['#e8590c', 150], ['#7a3fb0', 300]].map((c, i) => `<g transform="translate(${60 + c[1]} 0)"><g ${an('drift', 11, 0, 'center', '--dx:' + (640 - c[1] * .3) + 'px;')}>${walker(c[0])}</g></g>`).join('')}</g>`),
  g('ex', 'existed', `<g transform="translate(760 760)"><g ${an('float', 2)}>${bubble(330, 110, '#fff', 'left')}${T(0, 14, 'A shop here?', 40, THEME.ink)}</g></g>`)
]);

// 2 COMPETITOR
S.rival = ad('rival', 'Across the road', 'night', g => [
  { id: 'st', always: true, svg: stars(30, 7) + `<g transform="translate(860 150)">${moon(64)}</g>` },
  { id: 'rd', always: true, svg: `<rect x="-60" y="700" width="1120" height="90" rx="20" fill="#2d3550"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 190 - 20}" y="740" width="100" height="9" rx="4" fill="#fff" opacity=".5"/>`).join('')}` },
  { id: 'old', always: true, svg: `<g transform="translate(500 660) scale(.82)">${shop({ id: 'dim', sign: "CHIDO'S SHOP", lit: false, body: '#7b7f96', stripe: '#5f6580', signCol: '#3b4260', inner: inWin(CHIDO('worry')) })}</g>` },
  g('comp', 'competitor', `<g transform="translate(360 1260) scale(.98)">${shop({ id: 'bright', sign: 'FRESH MART', stripe: '#2c6bd5', signCol: '#173d8a', inner: inWin(MAN('happy', true)) })}</g>`),
  g('web', 'website', `<g transform="translate(790 1040) scale(.56)"><g ${an('float', 2.4)}>${browserWin(560, 420, { url: 'www.freshmart.co.zw', accent: '#2c6bd5', title: 'FRESH MART' })}</g></g>`),
  g('sud', 'suddenly', `<g transform="translate(360 820)"><g ${an('pulse', .8)}><rect x="-150" y="-40" width="300" height="80" rx="20" fill="${THEME.green}" filter="url(#sh)"/>${T(0, 14, 'OPEN NOW', 44, WHITE)}</g></g><g transform="translate(160 900)">${sparkle(THEME.sun, 1.3)}</g><g transform="translate(600 880)">${sparkle('#fff', 1)}</g>`),
  g('tw', 'twenty', `<g transform="translate(830 790)"><g ${an('pulse', 1)}><circle r="104" fill="#fff" filter="url(#sh)"/><g ${an('spin', 6, 0, [0, 0])}>${[...Array(12)].map((_, i) => `<rect x="-3" y="-90" width="6" height="14" rx="3" fill="${THEME.green2}" transform="rotate(${i * 30})"/>`).join('')}</g>${T(0, 20, '24/7', 56, THEME.deep)}</g></g>`),
  g('zz', 'sleeping', `${[0, 1, 2].map(i => `<g transform="translate(${470 + i * 34} 1000)"><text font-size="${50 - i * 8}" font-weight="800" fill="#fff" font-family="${FI}" ${an('rise', 2.4, i * .6, 'center', '--dy:-190px;--sc:1.3;')}>Z</text></g>`).join('')}${T(500, 1440, 'The owner sleeps. The shop sells.', 40, '#cfe0ff')}`)
], { bc: '#fff' });

// 3 GOOGLE
S.google = ad('google', 'Found on Google', 'mint', g => {
  const res = (y, hl, name, sub) => `<g transform="translate(0 ${y})"><rect x="22" y="0" width="444" height="130" rx="22" fill="${hl ? '#e6fbe9' : '#f3f6f4'}" ${hl ? `stroke="${THEME.green}" stroke-width="5"` : ''}/><circle cx="76" cy="65" r="30" fill="${hl ? THEME.green : '#cfd8d2'}"/>${T(130, 58, name, 32, hl ? THEME.deep : THEME.muted, 'start')}${T(130, 96, sub, 24, THEME.muted, 'start', FI, 'font-weight="600"')}</g>`;
  const bar = `<rect x="22" y="34" width="444" height="76" rx="38" fill="#eef1ef"/><g transform="translate(70 72) scale(.9)">${MAGNIFIER(THEME.muted)}</g>${T(110, 82, 'shop near me', 30, THEME.ink, 'start', FI, 'font-weight="700"')}`;
  return [BL(9),
  g('ph', 'google', `<g transform="translate(400 560)">${phone(500, 760, bar)}</g>`),
  g('r1', 'finding', `<g transform="translate(400 560)"><g transform="translate(-250 -380) translate(16 16)">${res(150, true, 'Fresh Mart', 'Open now · Order online')}</g></g>`),
  g('r2', 'finding', `<g transform="translate(400 560)"><g transform="translate(-250 -380) translate(16 16)">${res(300, false, 'Other shops', 'Also has a website')}${res(450, false, 'More shops', 'Also has a website')}</g></g>`, { t: 5.6 }),
  g('no', 'not', `<g transform="translate(400 1030)"><g ${an('pulse', .9)}><rect x="-230" y="-44" width="460" height="88" rx="44" fill="${THEME.coral}" filter="url(#sh)"/>${T(0, 14, "Chido's shop: not found", 36, WHITE)}</g></g>`),
  g('o1', 'orders', `<g transform="translate(820 420)"><g ${an('float', 2)}>${orderPing()}</g></g>`),
  g('o2', 'coming', `<g transform="translate(830 590)"><g ${an('float', 2.2, .3)}>${orderPing('New order!')}</g></g>`),
  g('o3', 'automatically', `<g transform="translate(820 760)"><g ${an('float', 2.4, .6)}>${orderPing('Paid ✓')}</g></g>`),
  g('w1', 'where', `<g transform="translate(180 1230)">${bigDot('#2c6bd5', pinIcon, 54)}${T(0, 112, 'Where', 32, THEME.ink)}</g>`),
  g('w2', 'sell', `<g transform="translate(500 1230)">${bigDot(THEME.green2, tagIcon, 54)}${T(0, 112, 'What', 32, THEME.ink)}</g>`),
  g('w3', 'why', `<g transform="translate(820 1230)">${bigDot('#d98b00', qIcon, 54)}${T(0, 112, 'Why buy', 32, THEME.ink)}</g>`),
  g('ev', 'every', `<g transform="translate(500 1410)"><g ${an('pulse', 1)}>${pill(520, 80, THEME.deep, 'All day, every day', 38, WHITE)}</g></g>`)
  ]; });

// 4 REALIZE
S.realize = ad('realize', 'The truth', 'peach', g => [BL(12),
  g('ch', 'realized', `<g transform="translate(400 400) scale(1.15)">${avatar('ch1', '#ffd9bf', CHIDO('worry'))}</g><g transform="translate(700 190)"><g ${an('bob', 1.2)}><circle r="46" fill="${THEME.sun}" filter="url(#sh)"/><rect x="-14" y="38" width="28" height="22" rx="6" fill="#c9a23a"/><g transform="translate(0 -4) scale(.9)">${sparkle('#fff', 1.2)}</g></g></g>`),
  g('pr', 'products', `<g transform="translate(500 900)">${shelf(860, 2, 5)}</g><g transform="translate(500 1170)"><g ${an('pulse', 1)}>${pill(460, 84, THEME.green, 'Great products ✓', 40, WHITE)}</g></g>`),
  g('nb', 'nobody', `<g transform="translate(800 470)"><g ${an('wobble', 1.8)}><g transform="scale(2.2)"><circle cx="-5" cy="-5" r="30" fill="#fff" stroke="${THEME.coral}" stroke-width="9"/><line x1="17" y1="17" x2="44" y2="44" stroke="${THEME.coral}" stroke-width="11" stroke-linecap="round"/>${T(-5, 8, '?', 36, THEME.coral)}</g></g></g>`),
  g('nf', 'find', `<g transform="translate(500 1330)">${pill(760, 96, THEME.deep, 'Nobody could find her', 46, WHITE)}</g>`)
], { bc: THEME.deep });

// 5 FIX
S.fix = ad('fix', 'Chido gets a website', 'mint', g => {
  const card3 = (y, left, label, sub, col) => `<g transform="translate(500 ${y})">${card(900, 250, '#fff', 44)}<g transform="translate(-300 0) scale(.62)">${left}</g><g transform="translate(70 -36)"><circle r="14" fill="${THEME.green}" ${an('pulse', .8)}/>${T(34, 10, label, 38, col, 'start')}</g>${T(70, 52, sub, 30, THEME.muted, 'start', FI, 'font-weight="700"')}</g>`;
  return [BL(14),
  g('own', 'own', `<g transform="translate(500 120)"><g ${an('pulse', 1.1)}>${pill(700, 96, THEME.deep, "Chido's own website", 44, WHITE)}</g></g>`),
  g('c1', 'home', card3(380, avatar('a1', '#c9f2d0', CHIDO('happy')), 'website working', 'Chido is at home', THEME.deep)),
  g('c2', 'busy', card3(680, avatar('a2', '#ffd9bf', CHIDO('happy')), 'taking orders', 'Chido is busy', THEME.green2)),
  g('c3', 'sleeping', card3(980, avatar('a3', '#cfe0ff', CHIDO('happy', true)), 'marketing', 'Chido is sleeping', '#2c6bd5') + `${[0, 1].map(i => `<g transform="translate(${190 + i * 36} 900)"><text font-size="${44 - i * 8}" font-weight="800" fill="#2c6bd5" font-family="${FI}" ${an('rise', 2.4, i * .7, 'center', '--dy:-120px;--sc:1.3;')}>Z</text></g>`).join('')}`),
  g('mil', 'million', `<g transform="translate(500 1290)">${card(900, 230, THEME.deep, 44)}${[...Array(24)].map((_, i) => `<circle cx="${-400 + (i % 12) * 36}" cy="${-70 + Math.floor(i / 12) * 36}" r="12" fill="${THEME.green}" opacity=".9" ${an('twinkle', 1.6, (i % 7) * .2)}/>`).join('')}${T(0, 40, '1,000,000+ people on Google', 46, WHITE)}${T(0, 86, 'looking for her goods and services', 30, '#bfe9d0', 'middle', FI, 'font-weight="700"')}</g>`)
  ]; });

// 6 WHY A WEBSITE (advantages)
S.why = ad('why', 'Why a website?', 'cream', g => {
  const rw = (id, w, y, color, glyph, title, sub) => g(id, w, `${card(900, 150, '#fff', 40)}<g transform="translate(-370 0)">${bigDot(color, glyph, 48)}</g>${T(-290, -6, title, 42, THEME.ink, 'start')}${T(-290, 40, sub, 28, THEME.muted, 'start', FI, 'font-weight="700"')}`, { x: 500, y });
  return [BL(16),
  g('hd', 'why', `<g transform="translate(500 90)">${T(0, 14, 'Why every business needs one', 50, THEME.deep)}</g>`),
  rw('a1', 'open', 280, THEME.green2, `<g transform="scale(.9)">${clockIcon(21, '#fff')}</g>`, 'Open 24 hours a day', 'Even while you sleep'),
  rw('a2', 'search', 470, '#2c6bd5', MAGNIFIER('#fff'), 'Found on Google', 'Customers find you first'),
  rw('a3', 'orders', 660, THEME.coral, cartIcon, 'Takes orders for you', 'Automatic, day and night'),
  rw('a4', 'professional', 850, '#7a3fb0', `<g transform="scale(.9)">${G_TICK}</g>`, 'Looks professional', 'People trust you'),
  rw('a5', 'visiting', 1040, '#d98b00', chartIcon, 'Shows who visits', 'Make better decisions'),
  g('cel', 'decisions', `<g transform="translate(500 1260) scale(.62)">${avatar('avw', '#c9f2d0', CHIDO('happy'))}</g><g transform="translate(250 1250)">${sparkle(THEME.sun, 1.6)}</g><g transform="translate(760 1230)">${sparkle(THEME.coral, 1.2)}</g><g transform="translate(500 1435)">${T(0, 0, 'Never be left behind', 40, THEME.deep)}</g>`)
  ]; });

// 7 OFFER
S.offer = ad('offer', 'Your website, in 1 day', 'peach', g => [BL(18),
  g('lb', 'behind', `<g transform="translate(500 110)"><g ${an('wobble', 1.4)}>${pill(780, 100, THEME.coral, "Don't be left behind", 52, WHITE)}</g></g>`),
  g('day', 'one', `<g transform="translate(270 440)">${card(400, 360, '#fff', 48)}<g transform="translate(0 -40) scale(1.5)">${STOPWATCH}</g>${T(0, 130, '1 DAY', 70, THEME.deep)}</g>`),
  g('pr', 'twenty', `<g transform="translate(730 440)"><g ${an('pulse', .9)}>${card(400, 360, THEME.green, 48)}${T(0, -60, 'from only', 36, WHITE)}${T(0, 70, '$20', 140, WHITE)}</g></g>`),
  g('dom', 'domain', `<g transform="translate(500 780)">${card(900, 120, '#fff', 60)}<g transform="translate(-380 0)"><circle r="30" fill="${THEME.green2}"/><rect x="-11" y="-4" width="22" height="18" rx="4" fill="#fff"/><path d="M-7 -4 V-11 A7 7 0 0 1 7 -11 V-4" fill="none" stroke="#fff" stroke-width="4"/></g>${T(-320, 16, 'www.yourbusiness.co.zw', 40, THEME.ink, 'start')}</g>`),
  g('f1', 'automated', `<g transform="translate(500 990)">${card(780, 100, '#fff', 50)}<g transform="translate(-330 0)">${checkBadge(30)}</g>${T(-270, 14, 'Automated orders', 42, THEME.ink, 'start')}</g>`),
  g('f2', 'data', `<g transform="translate(500 1110)">${card(780, 100, '#fff', 50)}<g transform="translate(-330 0)">${checkBadge(30)}</g>${T(-270, 14, 'Data evaluation', 42, THEME.ink, 'start')}</g>`),
  g('f3', 'indexing', `<g transform="translate(500 1230)">${card(780, 100, '#fff', 50)}<g transform="translate(-330 0)">${checkBadge(30)}</g>${T(-270, 14, 'Google indexing', 42, THEME.ink, 'start')}</g>`),
  g('dn', 'done', `<g transform="translate(500 1390)"><g ${an('pulse', .9)}>${pill(620, 96, THEME.deep, 'All done for you', 50, WHITE)}</g></g>${sparks(160, 1390, 8, THEME.sun, 28, .6)}${sparks(840, 1390, 8, THEME.coral, 28, .6)}`)
], { bc: THEME.deep });

// 8 CTA
S.cta = ad('cta', 'Message me now', 'peach', g => [BL(21),
  g('m1', 'message', `<g transform="translate(560 240)">${bubble(640, 120, THEME.mint, 'right')}${T(0, 14, 'Hi! I want a website', 44, THEME.ink)}</g>`),
  g('m2', 'marketing', `<g transform="translate(440 420)">${bubble(640, 120, '#fff', 'left')}${T(0, 14, 'Done in 1 day ✓', 46, THEME.deep)}</g>`),
  g('ch', 'let', `<g transform="translate(500 700) scale(.62)">${avatar('a5', '#c9f2d0', CHIDO('happy'))}</g><g transform="translate(700 620)">${sparkle(THEME.sun, 1.6)}</g><g transform="translate(300 640)">${sparkle(THEME.coral, 1.2)}</g>`),
  g('no', 'call', `<g transform="translate(500 990)"><g ${an('pulse', 1)}>${card(940, 250, '#fff', 56)}${T(0, -30, 'Call / WhatsApp', 40, THEME.muted)}${T(0, 80, '0789 530 575', 116, THEME.deep)}</g></g>`),
  g('wa', 'whatsapp', `<g transform="translate(500 1300)"><g ${an('pulse', .8)}>${pill(760, 120, THEME.green, 'Message me now', 60, WHITE)}</g></g>${sparks(100, 1300, 8, THEME.sun, 30, .6)}${sparks(900, 1300, 8, THEME.coral, 30, .6)}`)
], { bc: THEME.deep });

const ORDER = [S.hook, S.shop, S.rival, S.google, S.realize, S.fix, S.why, S.offer, S.cta];
const TRANS = ['fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade'];

module.exports = async () => {
    const voiceSample = await prepareVoice();
    return {
        output: { title: 'chido-website-ad', format: 'portrait', fps: 30, crf: 23, preset: 'medium' },
        defaults: {
            ttsEngine: 'chatterbox', voice: 'am_adam', transition: 'fade', transitionDuration: 0.3,
            chatterbox: { voiceSample, exaggeration: 0.55, cfgWeight: 0.28, temperature: 0.8 }
        },
        scenes: ORDER.map((s, i) => Object.assign(s, { transition: TRANS[i] || 'fade' })),
    };
};
