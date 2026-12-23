// "Cells: the 37 trillion tiny workers inside you" | ZIMSEC O Level Biology (cells) | 1920x1080 landscape
// Same engine as config.interstellar-probe.js: paper-comic scenes + blueprint scenes (SVG, word-synced)
// and cinematic scenes (CPU-only 3D on <canvas>). Every reveal fires on a spoken word (w) with a time fallback (t).
// Voice: your own, cloned by Chatterbox. Config can be an async function (voice is prepared here).

const VOICE_URL = 'https://files.catbox.moe/k65tha.aac';

// Download the voice once, trim silence, even out loudness, mono WAV. Falls back to the URL if anything is missing
// (no ffmpeg at the planning step, Studio preview, offline). Logs go to STDERR: stdout feeds $GITHUB_ENV.
async function prepareVoice() {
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
        execFileSync('ffmpeg', ['-y', '-i', raw, '-af',
            'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70,loudnorm=I=-18:TP=-2',
            '-t', '20', '-ac', '1', '-ar', '24000', wav], { stdio: 'ignore' });
        console.error('[voice] prepared ' + wav);
        return wav;
    } catch (e) {
        console.error('[voice] using URL directly: ' + e.message);
        return VOICE_URL;
    }
}

// ── helpers copied from config.interstellar-probe.js ──
const THEME = {
    paper: '#efe6d3', ink: '#231b12', accent: '#b5402c', accent2: '#2c6b5a',
    shadow: 'rgba(20,16,10,0.4)', highlight: '#ffe08a',
    bpLine: '#dff0ff', bpSoft: '#8fbcff', bpHi: '#ffd23f',
    fire: '#ff7a1a', fireHi: '#ffd23f', cold: '#4dd0ff', metal: '#c9ced6'
};
const FI = "Impact,'Arial Black',sans-serif";
const FM = "'Courier New',Courier,monospace";

// ── tiny helpers ────────────────────────────────────────────────
function T(x, y, str, size = 30, fill = THEME.ink, anchor = 'middle', font = FI, extra = '') {
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-family="${font}" font-weight="900" ${extra}>${str}</text>`;
}
const M = (x, y, str, size = 26, fill = THEME.bpLine, anchor = 'middle') =>
    T(x, y, str, size, fill, anchor, FM, 'font-weight="bold"');
const ORG = { top: '50% 0%', bottom: '50% 100%', left: '0% 50%', right: '100% 50%', center: '50% 50%' };
// animation attribute: class + timing vars. o = 'top'|'bottom'|... or [x,y] pivot in local coords
function an(cls, d = 2, dl = 0, o = 'center', extra = '') {
    const org = Array.isArray(o)
        ? `transform-box:view-box;transform-origin:${o[0]}px ${o[1]}px;`
        : `transform-box:fill-box;transform-origin:${ORG[o] || o};`;
    return `class="a ${cls}" style="--d:${d}s;--dl:${dl}s;${org}${extra}"`;
}
// blueprint line that "draws itself"
function dr(d, dl = 0, dur = 1.6, sw = 5, col = THEME.bpLine) {
    return `<path d="${d}" pathLength="1000" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${an('draw', dur, dl, 'center', '--n:1;')}/>`;
}

function stickman(x, groundY, leftArm, rightArm, opts = {}) {
    const color = opts.color || THEME.ink, hy = groundY - 128, sy = groundY - 98;
    let s = `<g stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <line x1="${x}" y1="${groundY - 110}" x2="${x}" y2="${groundY - 60}"/>
        <line x1="${x}" y1="${groundY - 60}" x2="${x - 18}" y2="${groundY}"/>
        <line x1="${x}" y1="${groundY - 60}" x2="${x + 18}" y2="${groundY}"/>
        <line x1="${x}" y1="${sy}" x2="${x + leftArm[0]}" y2="${sy + leftArm[1]}"/>
        ${opts.wave ? '' : `<line x1="${x}" y1="${sy}" x2="${x + rightArm[0]}" y2="${sy + rightArm[1]}"/>`}
    </g>`;
    if (opts.wave) s += `<g ${an('wave', .7, 0, [x, sy])}><line x1="${x}" y1="${sy}" x2="${x + rightArm[0]}" y2="${sy + rightArm[1]}" stroke="${color}" stroke-width="6" stroke-linecap="round"/></g>`;
    s += `<circle cx="${x}" cy="${hy}" r="18" fill="#fff" stroke="${color}" stroke-width="6"/>`;
    s += `<circle cx="${x - 6}" cy="${hy - 1}" r="2.5" fill="#231b12"/><circle cx="${x + 6}" cy="${hy - 1}" r="2.5" fill="#231b12"/>`;
    s += opts.sad ? `<path transform="translate(${x} ${hy})" d="M-7 8 Q0 3 7 8" stroke="#231b12" stroke-width="3" fill="none"/>`
        : `<path transform="translate(${x} ${hy})" d="${opts.wide ? 'M-8 4 Q0 14 8 4' : 'M-7 5 Q0 11 7 5'}" stroke="#231b12" stroke-width="3" fill="none"/>`;
    if (opts.hat) s += `<path d="M${x - 19} ${hy - 6} A19 17 0 0 1 ${x + 19} ${hy - 6} Z" fill="#ffcc00" stroke="#231b12" stroke-width="3"/><line x1="${x - 24}" y1="${hy - 6}" x2="${x + 24}" y2="${hy - 6}" stroke="#231b12" stroke-width="4"/>`;
    if (opts.ears) s += `<circle cx="${x - 19}" cy="${hy}" r="7" fill="#e63946" stroke="#231b12" stroke-width="2"/><circle cx="${x + 19}" cy="${hy}" r="7" fill="#e63946" stroke="#231b12" stroke-width="2"/>`;
    if (opts.sweat) s += `<path d="M${x + 22} ${hy - 14} q5 8 0 14 q-5 -6 0 -14" fill="#4dd0ff" opacity=".85"/>`;
    return `<g>${s}</g>`;
}
function sfx(x, y, text, rot, fill, fs = 40, stroke = THEME.ink) {
    return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-size="${fs}" font-family="${FI}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" paint-order="stroke" font-style="italic" text-anchor="middle">${text}</text>`;
}
function arrow(x1, y1, x2, y2, color = THEME.ink, w = 8) {
    const dx = x2 - x1, dy = y2 - y1, ang = Math.atan2(dy, dx), cx = x1 + dx / 2 - dy * .15, cy = y1 + dy / 2 + dx * .15, h = 24;
    return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${an('flow dash', 1)}/>
      <line x1="${x2}" y1="${y2}" x2="${x2 - h * Math.cos(ang - .5)}" y2="${y2 - h * Math.sin(ang - .5)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>
      <line x1="${x2}" y1="${y2}" x2="${x2 - h * Math.cos(ang + .5)}" y2="${y2 - h * Math.sin(ang + .5)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}
function flameSvg(len = 100, w = 26, d = .16) {
    return `<g ${an('flicker', d, 0, 'top')}><path d="M${-w} 0 Q${-w * .8} ${len * .6} 0 ${len} Q${w * .8} ${len * .6} ${w} 0Z" fill="${THEME.fire}"/><path d="M${-w * .55} 0 Q${-w * .4} ${len * .4} 0 ${len * .62} Q${w * .4} ${len * .4} ${w * .55} 0Z" fill="${THEME.fireHi}"/></g>`;
}
// rocket drawn with base at y=0, centred on x=0, pointing up
function rocket(h = 320, w = 44, o = {}) {
    const c = o.color || '#f6f3ec', ink = o.ink || THEME.ink, sw = o.sw || 5; let s = '';
    if (o.fins !== false) s += `<path d="M${-w} ${-h * .18} L${-w * 1.9} 0 L${-w} 0Z M${w} ${-h * .18} L${w * 1.9} 0 L${w} 0Z" fill="${THEME.accent}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    if (o.legs) s += `<path d="M${-w} ${-h * .12} L${-w * 2.1} 26 M${w} ${-h * .12} L${w * 2.1} 26" stroke="${ink}" stroke-width="${sw + 1}" stroke-linecap="round" fill="none"/>`;
    s += `<path d="M${-w} 0 V${-h * .8} Q${-w} ${-h * .95} 0 ${-h} Q${w} ${-h * .95} ${w} ${-h * .8} V0Z" fill="${c}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<line x1="${-w}" y1="${-h * .42}" x2="${w}" y2="${-h * .42}" stroke="${ink}" stroke-width="${sw * .6}"/><line x1="${-w}" y1="${-h * .8}" x2="${w}" y2="${-h * .8}" stroke="${ink}" stroke-width="${sw * .6}"/>`;
    s += `<circle cx="0" cy="${-h * .62}" r="${w * .32}" fill="${THEME.cold}" stroke="${ink}" stroke-width="${sw * .7}"/>`;
    s += `<path d="M${-w * .55} 0 L${-w * .75} 22 H${w * .75} L${w * .55} 0Z" fill="#555" stroke="${ink}" stroke-width="${sw * .7}"/>`;
    if (o.flame) s += `<g transform="translate(0 22)">${flameSvg(o.flame, w * .6)}</g>`;
    return s;
}
function cloud(x, y, s = 1, col = '#fff', op = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}" opacity="${op}"><circle r="30"/><circle cx="34" cy="-12" r="36"/><circle cx="72" cy="0" r="28"/><rect x="-30" y="0" width="130" height="28" rx="14"/></g>`;
}
function puff(x, y, r, dl = 0, dy = -260, d = 2.6, col = 'rgba(255,255,255,.6)') {
    return `<circle ${an('rise', d, dl, 'center', `--dy:${dy}px;--sc:2.2;`)} cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
}
function stars(n = 40, seed = 3) {
    let r = seed, o = ''; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (let i = 0; i < n; i++) {
        const x = Math.round(rnd() * 1920 - 40), y = Math.round(rnd() * 950), s = 1.5 + rnd() * 2.5;
        o += `<circle ${an('twinkle', (1.2 + rnd() * 2.5).toFixed(1), (rnd() * 2).toFixed(1))} cx="${x}" cy="${y}" r="${s.toFixed(1)}" fill="#fff"/>`;
    }
    return o;
}
function sparks(x, y, n = 8, col = THEME.fireHi, len = 22, d = .5) {
    let o = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + .3;
        o += `<line ${an('blink', d, i * .07)} x1="${x + Math.cos(a) * 8}" y1="${y + Math.sin(a) * 8}" x2="${x + Math.cos(a) * len}" y2="${y + Math.sin(a) * len}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
    }
    return o;
}


const REVEAL_JS = `
  var seen = {};
  function show(id){ if (seen[id]) return; seen[id] = 1; var el = document.getElementById(id); if (el) el.classList.add('on'); }
  function hide(id){ var el = document.getElementById(id); if (el) { el.classList.remove('on'); el.classList.add('fadeout'); } }
  function wire(map, hideMap, fb, hideFb){
    window.addEventListener('apexframe', function(e){
      var d = e.detail, w = (d.word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (map[w]) map[w].forEach(show);
      if (hideMap[w]) hideMap[w].forEach(hide);
      for (var i = 0; i < fb.length; i++) if (d.t > fb[i][1]) show(fb[i][0]);
      for (var j = 0; j < hideFb.length; j++) if (d.t > hideFb[j][1]) hide(hideFb[j][0]);
    });
    document.body.setAttribute('data-ready', '1');
  }
`;
const CSS_ANIM = `
  .a{animation-duration:var(--d,2s);animation-delay:var(--dl,0s);animation-iteration-count:var(--n,infinite);
     animation-direction:var(--dir,alternate);animation-timing-function:var(--e,ease-in-out);animation-fill-mode:var(--fm,both);animation-play-state:paused}
  .revealgrp.on .a,.always .a{animation-play-state:running}
  .float{animation-name:float}.bob{animation-name:bob}.pulse{animation-name:pulse}.shake{animation-name:shake;--e:linear}
  .spin{animation-name:spin;--dir:normal;--e:linear}.flicker{animation-name:flicker}
  .flow{animation-name:flow;--dir:normal;--e:linear}.dash{stroke-dasharray:16 12}
  .rise{animation-name:rise;--dir:normal;--e:ease-out}.drift{animation-name:drift;--dir:normal;--e:linear}
  .move{animation-name:move}.moveonce{animation-name:move;--n:1;--dir:normal}
  .grow{animation-name:grow;--n:1;--dir:normal;--e:cubic-bezier(.2,1.4,.4,1)}
  .growx{animation-name:growx;--n:1;--dir:normal}.growy{animation-name:growy;--n:1;--dir:normal}
  .draw{animation-name:draw;--n:1;--dir:normal;--e:ease-out;stroke-dasharray:1000;stroke-dashoffset:1000}
  .rot{animation-name:rot}.rotonce{animation-name:rot;--n:1;--dir:normal}
  .twinkle{animation-name:twinkle}.wobble{animation-name:wobble}.wave{animation-name:wave}
  .blink{animation-name:blink;--e:steps(1,end)}.ring{animation-name:ring;--dir:normal;--e:ease-out}
  .vanish{animation-name:vanish;--n:1;--dir:normal}.cnt{animation-name:cnt;--dir:normal;--e:linear;--fm:forwards}.fadein{animation-name:fadein;--n:1;--dir:normal}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
  @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.12);opacity:.85}}
  @keyframes shake{0%{transform:translate(0,0)}25%{transform:translate(-3px,2px)}50%{transform:translate(3px,-2px)}75%{transform:translate(-2px,-3px)}100%{transform:translate(2px,3px)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes flicker{0%{transform:scale(1,.85)}50%{transform:scale(1.07,1.15)}100%{transform:scale(.95,.92)}}
  @keyframes flow{to{stroke-dashoffset:-56}}
  @keyframes rise{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translateY(var(--dy,-260px)) scale(var(--sc,1.8));opacity:0}}
  @keyframes drift{from{transform:translateX(0)}to{transform:translateX(var(--dx,200px))}}
  @keyframes move{from{transform:translate(0,0)}to{transform:translate(var(--dx,0px),var(--dy,0px))}}
  @keyframes grow{from{transform:scale(0)}to{transform:scale(1)}}
  @keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes draw{to{stroke-dashoffset:0}}
  @keyframes rot{from{transform:rotate(var(--r0,0deg))}to{transform:rotate(var(--r1,90deg))}}
  @keyframes twinkle{0%,100%{opacity:.2}50%{opacity:1}}
  @keyframes wobble{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
  @keyframes wave{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(25deg)}}
  @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:.12}}
  @keyframes ring{0%{transform:scale(.2);opacity:.9}100%{transform:scale(2.8);opacity:0}}
  @keyframes cnt{0%{opacity:1}18%{opacity:1}20%,100%{opacity:0}}
  @keyframes fadein{from{opacity:0}to{opacity:1}}
  @keyframes vanish{from{opacity:1}to{opacity:0}}
`;
const THEMES = {
    paper: `background:${THEME.paper}`,
    night: `background:linear-gradient(#050818,#16224f 70%,#0b1233)`,
    sky: `background:linear-gradient(#7ec8f5,#cfeeff 70%,#f5e3b5)`,
    blue: `background-color:#0f3d7a;background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.17) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.17) 2px,transparent 2px);background-size:24px 24px,24px 24px,120px 120px,120px 120px`
};

// ── landscape scene wrappers (same logic as the portrait ones) ──
function comicScene({ badge, badgeColor, theme = 'paper', groups }) {
    const rm = {}, hm = {}, fb = [], hfb = [];
    groups.forEach(g => {
        if (g.always) return;
        if (g.w) (rm[g.w] = rm[g.w] || []).push(g.id);
        if (g.t !== undefined) fb.push([g.id, g.t]);
        if (g.hw) (hm[g.hw] = hm[g.hw] || []).push(g.id);
        if (g.ht !== undefined) hfb.push([g.id, g.ht]);
    });
    const bc = badgeColor || (theme === 'blue' ? THEME.bpHi : THEME.accent);
    const bt = theme === 'blue' ? '#0f3d7a' : '#fff';
    const gh = groups.map(g => `<g transform="translate(${g.x || 0} ${g.y || 0})"><g transform="scale(${g.s || 1})"><g id="${g.id}" class="${g.always ? 'always' : 'revealgrp'}">${g.svg}</g></g></g>`).join('\n');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1920px;height:1080px;overflow:hidden;${THEMES[theme]};font-family:Georgia,'Times New Roman',serif;color:${THEME.ink}}
  .badge{position:absolute;top:30px;left:50%;transform:translateX(-50%) rotate(-1.5deg);background:${bc};color:${bt};
    font:900 56px Impact,'Arial Black',sans-serif;padding:4px 34px;box-shadow:6px 6px 0 ${THEME.shadow};white-space:nowrap;z-index:10;opacity:0;transition:opacity .4s ease}
  .badge.on{opacity:1}
  svg#stage{position:absolute;left:0;top:120px;width:1920px;height:950px;overflow:visible}
  .revealgrp{opacity:0;transform:scale(.85);transform-box:fill-box;transform-origin:center;transition:opacity .45s ease,transform .45s cubic-bezier(.2,1.4,.4,1)}
  .revealgrp.on{opacity:1;transform:scale(1)}
  .revealgrp.fadeout{opacity:0 !important;transform:scale(.7) !important;pointer-events:none}
  ${CSS_ANIM}
</style></head><body>
  <div class="badge" id="badge">${badge}</div>
  <svg id="stage" viewBox="0 0 1920 950" xmlns="http://www.w3.org/2000/svg">
    ${gh}
  </svg>
<script>${REVEAL_JS}
  wire(${JSON.stringify(rm)}, ${JSON.stringify(hm)}, ${JSON.stringify(fb)}, ${JSON.stringify(hfb)});
  window.addEventListener('apexframe', function(){ document.getElementById('badge').classList.add('on'); }, { once: true });
</script></body></html>`;
    return { type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1920, height: 1080 }, x: 0, y: 0, width: 1920, height: 1080, fit: 'cover' };
}
function cinematicScene(code) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1920px;height:1080px;overflow:hidden;background:#000}
  canvas{position:absolute;left:0;top:0;width:1920px;height:1080px}
</style></head><body><canvas id="c" width="1920" height="1080"></canvas>
<script>${ENGINE3D}
${code}
boot();
</script></body></html>`;
    return { type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1920, height: 1080 }, x: 0, y: 0, width: 1920, height: 1080, fit: 'cover' };
}

// ── cue helpers: the narration decides WHEN things appear ──
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function tAt(tts, w) {            // late fallback time; the spoken word normally fires first
    const i = tts.split(/\s+/).map(norm).filter(Boolean).indexOf(w);
    if (i < 0) { console.error('[cue] "' + w + '" is not in the narration: ' + tts.slice(0, 40)); return 2; }
    return +(i / 1.8 + 0.6).toFixed(1);
}
const scene = (bg, text, layer, tr = 'fade', ex = 0.45, cfg = 0.22) => ({
    transition: tr, captions: false,
    tts: { text, pauseAfter: .5, exaggeration: ex, cfgWeight: cfg },
    layers: [{ type: 'background', color: bg }, layer]
});
function comic(key, badge, o, mk) {
    const tts = TTS[key];
    const g = (id, w, svg, x = {}) => Object.assign({ id, w, t: w ? tAt(tts, w) : .2, svg }, x);
    return scene(o.bg || THEME.paper, tts, comicScene({ badge, badgeColor: o.bc, theme: o.theme, groups: mk(g) }), o.tr, o.ex, o.cfg);
}
function cine(key, labels, code, o = {}) {
    const tts = TTS[key];
    const L = 'var LABELS=[{id:\'t1\',t:.4},' + labels.map(([id, w]) => `{id:'${id}',w:'${w}',t:${tAt(tts, w)}}`).join(',') + '];\n';
    return scene('#000', tts, cinematicScene(L + code), o.tr, o.ex, o.cfg);
}

// ── extra building blocks (landscape) ──
const card = (x, y, w, h, fill = '#fff', sw = 5, rx = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${THEME.ink}" stroke-width="${sw}"/>`;
const bpFrame = sheet => `${dr('M20 20 H1900 V930 H20Z', 0, 2.2, 4)}${M(1700, 905, sheet, 24)}`;
const ground = `<rect x="-40" y="800" width="2000" height="200" fill="#8a7f6f"/><rect x="-40" y="800" width="2000" height="14" fill="#5d6b3a"/>`;
function bub(x, y, w, lines, o = {}) {
    const s = o.size || 34, h = lines.length * (s + 10) + 30, fill = o.fill || '#fff';
    let p = '';
    if (o.tail !== undefined) p += `<polygon points="${o.tail - 20},${y + h - 2} ${o.tail + 20},${y + h - 2} ${o.tail + (o.tdx || 0)},${y + h + (o.th || 44)}" fill="${fill}" stroke="${THEME.ink}" stroke-width="5" stroke-linejoin="round"/>`;
    p += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${fill}" stroke="${THEME.ink}" stroke-width="5"/>`;
    p += lines.map((l, i) => T(x + w / 2, y + s + 14 + i * (s + 10), l, s, o.col || THEME.ink, 'middle', o.font || FI)).join('');
    return p;
}
const xmark = (x, y, r = 22, c = '#e63946') => `<g stroke="${c}" stroke-width="9" stroke-linecap="round"><line x1="${x - r}" y1="${y - r}" x2="${x + r}" y2="${y + r}"/><line x1="${x + r}" y1="${y - r}" x2="${x - r}" y2="${y + r}"/></g>`;
const tick = (x, y, r = 24, c = THEME.accent2) => `<polyline points="${x - r},${y} ${x - r * .3},${y + r * .8} ${x + r},${y - r * .8}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
function goat(x, y, s = 1, o = {}) {
    const ink = THEME.ink, f = '#f2efe6';
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-86 -66 q-30 -6 -36 -36" fill="none"/>
    <line x1="-62" y1="-8" x2="-64" y2="56"/><line x1="-30" y1="-8" x2="-28" y2="56"/><line x1="42" y1="-8" x2="44" y2="56"/><line x1="70" y1="-8" x2="72" y2="56"/>
    <ellipse cx="0" cy="-46" rx="96" ry="52" fill="${f}"/>
    <g ${an(o.chew ? 'wobble' : 'bob', o.chew ? .3 : 1.6)}>
      <path d="M108 -98 q-14 -42 18 -52 M132 -98 q6 -40 34 -38" fill="none" stroke-width="7"/>
      <ellipse cx="126" cy="-72" rx="40" ry="31" fill="${f}"/>
      <path d="M104 -92 l-30 10 l22 14z" fill="${f}"/>
      <circle cx="136" cy="-82" r="5" fill="${ink}" stroke="none"/>
      <path d="M128 -56 l8 30 l10 -30" fill="${f}"/>
      <path d="M146 -64 q10 6 16 0" fill="none"/>
    </g></g>`;
}
function note(x, y, r = 0, s = 1, half = false) {
    const body = half
        ? `<path d="M-60 -30 H8 L-4 -12 L12 4 L0 18 L10 30 H-60 Z" fill="#6fbf73"/>`
        : `<rect x="-60" y="-30" width="120" height="60" rx="6" fill="#6fbf73"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" stroke="${THEME.ink}" stroke-width="4" stroke-linejoin="round">${body}<circle cx="-24" cy="0" r="15" fill="#cfeccc"/><text x="-24" y="8" font-size="22" font-family="${FI}" text-anchor="middle" fill="${THEME.ink}" stroke="none">$</text></g>`;
}
const row = (id, y, label, val, col, w, t) => ({ id, y, w, t, svg: `${card(0, 0, 1000, 110, '#fff')}${T(40, 70, label, 34, THEME.ink, 'start', FM, 'font-weight="bold"')}${T(960, 74, val, 40, col, 'end')}` });
// ── cinematic 3D engine (copied; patched to 1920x1080) ──
const ENGINE3D = `var W=1920,H=1080,cvs=document.getElementById('c'),ctx=cvs.getContext('2d');
var V={add:function(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]},sub:function(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]},mul:function(a,s){return[a[0]*s,a[1]*s,a[2]*s]},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},cross:function(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},len:function(a){return Math.hypot(a[0],a[1],a[2])},norm:function(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:function(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}};
function rng(s){var a=s>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function lerp(a,b,t){return a+(b-a)*t}
function rgba(c,a){return 'rgba('+Math.round(clamp(c[0],0,255))+','+Math.round(clamp(c[1],0,255))+','+Math.round(clamp(c[2],0,255))+','+(a==null?1:clamp(a,0,1))+')'}
function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
var cam=null;
function setCam(pos,target,focal,cx,cy){var f=V.norm(V.sub(target,pos)),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f);cam={pos:pos,f:f,r:r,u:u,focal:focal,cx:cx,cy:cy}}
function proj(p){var d=V.sub(p,cam.pos),z=V.dot(d,cam.f);if(z<0.05)return null;return{x:cam.cx+cam.focal*V.dot(d,cam.r)/z,y:cam.cy-cam.focal*V.dot(d,cam.u)/z,z:z}}
// ---- geometry ----
function basis(a){var t=Math.abs(a[1])<0.9?[0,1,0]:[1,0,0];var e1=V.norm(V.cross(a,t));return[e1,V.cross(a,e1)]}
function boxF(c,s){var x=s[0]/2,y=s[1]/2,z=s[2]/2;function P(a,b,e){return[c[0]+a*x,c[1]+b*y,c[2]+e*z]}return[
 {v:[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],n:[0,0,1]},{v:[P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1)],n:[0,0,-1]},{v:[P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1)],n:[1,0,0]},
 {v:[P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1)],n:[-1,0,0]},{v:[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)],n:[0,1,0]},{v:[P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1)],n:[0,-1,0]}]}
function planeF(c,hu,hv,nu,nv){var F=[],n=V.norm(V.cross(hu,hv));for(var i=0;i<nu;i++)for(var j=0;j<nv;j++){(function(i,j){function P(a,b){return V.add(c,V.add(V.mul(hu,-1+2*(i+a)/nu),V.mul(hv,-1+2*(j+b)/nv)))}F.push({v:[P(0,0),P(1,0),P(1,1),P(0,1)],n:n})})(i,j)}return F}
function cylF(p0,p1,r,seg){seg=seg||16;var a=V.norm(V.sub(p1,p0)),bs=basis(a),e1=bs[0],e2=bs[1];function R(k,p){var t=2*Math.PI*k/seg;return V.add(p,V.add(V.mul(e1,r*Math.cos(t)),V.mul(e2,r*Math.sin(t))))}var F=[];
 for(var k=0;k<seg;k++){var t=2*Math.PI*(k+.5)/seg;F.push({v:[R(k,p0),R(k+1,p0),R(k+1,p1),R(k,p1)],n:V.add(V.mul(e1,Math.cos(t)),V.mul(e2,Math.sin(t)))})}
 var c1=[],c0=[];for(var k=0;k<seg;k++){c1.push(R(k,p1));c0.push(R(seg-k,p0))}F.push({v:c1,n:a});F.push({v:c0,n:V.mul(a,-1)});return F}
function coneF(b,tip,r,seg){seg=seg||16;var a=V.norm(V.sub(tip,b)),bs=basis(a),e1=bs[0],e2=bs[1];function R(k){var t=2*Math.PI*k/seg;return V.add(b,V.add(V.mul(e1,r*Math.cos(t)),V.mul(e2,r*Math.sin(t))))}var F=[];
 for(var k=0;k<seg;k++){var t=2*Math.PI*(k+.5)/seg;F.push({v:[R(k),R(k+1),tip],n:V.norm(V.add(V.add(V.mul(e1,Math.cos(t)),V.mul(e2,Math.sin(t))),V.mul(a,0.4)))})}
 var c0=[];for(var k=0;k<seg;k++)c0.push(R(seg-k));F.push({v:c0,n:V.mul(a,-1)});return F}
// ---- draw list (painter) ----
var items=[];
function mesh(F,o){for(var i=0;i<F.length;i++){var fc=F[i],pts=[],ok=true,cz=0,cen=[0,0,0];
  for(var j=0;j<fc.v.length;j++){var q=proj(fc.v[j]);if(!q){ok=false;break}pts.push(q);cz+=q.z;cen=V.add(cen,fc.v[j])}
  if(!ok)continue;cen=V.mul(cen,1/fc.v.length);var n=fc.n,tc=V.norm(V.sub(cam.pos,cen));
  if(n&&V.dot(n,tc)<=0){if(o.dbl)n=V.mul(n,-1);else if(o.closed)continue}
  var col=o.base;
  if(!o.emissive){var L=V.norm(V.sub(o.light,cen)),df=n?Math.max(0,V.dot(n,L)):0.6,amb=o.amb==null?0.1:o.amb,k=amb+(1-amb)*df*(o.int||1);col=[o.base[0]*k,o.base[1]*k,o.base[2]*k];
   if(o.spec&&n){var Hh=V.norm(V.add(L,tc)),s=Math.pow(Math.max(0,V.dot(n,Hh)),o.shin||50)*o.spec;col=[col[0]+255*s,col[1]+250*s,col[2]+235*s]}}
  var fill=rgba(col,o.alpha==null?1:o.alpha);
  items.push({k:'p',pts:pts,depth:cz/pts.length-(o.bias||0),fill:fill,stroke:o.edge||fill,sw:o.edgeW||0.8})}}
function line(a,b,col,w,o){o=o||{};var A=proj(a),B=proj(b);if(!A||!B)return;items.push({k:'l',A:A,B:B,depth:(A.z+B.z)/2-(o.bias||0),col:col,w:w,add:o.add})}
function disk(c3,r3,fn,bias){var q=proj(c3);if(!q)return;items.push({k:'d',x:q.x,y:q.y,r:cam.focal*r3/q.z,depth:q.z-(bias||0),fn:fn})}
function flush(){items.sort(function(a,b){return b.depth-a.depth});
 for(var i=0;i<items.length;i++){var it=items[i];
  if(it.k==='p'){ctx.beginPath();ctx.moveTo(it.pts[0].x,it.pts[0].y);for(var j=1;j<it.pts.length;j++)ctx.lineTo(it.pts[j].x,it.pts[j].y);ctx.closePath();ctx.fillStyle=it.fill;ctx.fill();ctx.strokeStyle=it.stroke;ctx.lineWidth=it.sw;ctx.lineJoin='round';ctx.stroke()}
  else if(it.k==='l'){ctx.save();if(it.add)ctx.globalCompositeOperation='lighter';ctx.strokeStyle=it.col;ctx.lineWidth=it.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(it.A.x,it.A.y);ctx.lineTo(it.B.x,it.B.y);ctx.stroke();ctx.restore()}
  else{ctx.save();it.fn(ctx,it.x,it.y,it.r);ctx.restore()}}
 items.length=0}
// ---- stars, nebula, post ----
function mkStars(seed,n){var r=rng(seed),a=[];for(var i=0;i<n;i++){var x=r()*2-1,y=r()*2-1,z=r()*2-1,l=Math.hypot(x,y,z);if(l>1||l<.1){i--;continue}x/=l;y/=l;z/=l;var m=Math.pow(r(),3.2),tp=r(),col=tp<.15?[170,200,255]:tp<.6?[255,255,255]:tp<.85?[255,240,200]:[255,200,150];a.push({d:[x,y,z],b:.25+.75*m,c:col,s:.6+1.9*m,ph:r()*6.28})}return a}
function drawStars(st,t){for(var i=0;i<st.length;i++){var s=st[i],p=proj(V.add(cam.pos,V.mul(s.d,800)));if(!p||p.x<-5||p.x>W+5||p.y<-5||p.y>H+5)continue;var tw=0.82+0.18*Math.sin(t*1.7+s.ph);ctx.fillStyle=rgba(s.c,s.b*tw);ctx.beginPath();ctx.arc(p.x,p.y,s.s,0,6.283);ctx.fill();if(s.s>2.1){ctx.fillStyle=rgba(s.c,s.b*0.18);ctx.beginPath();ctx.arc(p.x,p.y,s.s*3.2,0,6.283);ctx.fill()}}}
function nebula(seed,t,amt){var r=rng(seed);ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<5;i++){var x=r()*W,y=r()*H,rad=300+r()*500,hue=r()<.5?[40,60,140]:[90,40,120],g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,rgba(hue,.10*(amt==null?1:amt)));g.addColorStop(1,rgba(hue,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}ctx.restore()}
var grainC=null;
function grainInit(){grainC=document.createElement('canvas');grainC.width=grainC.height=256;var g=grainC.getContext('2d'),im=g.createImageData(256,256),r=rng(99);for(var i=0;i<im.data.length;i+=4){var v=r()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)}
function post(t,vig){var g=ctx.createRadialGradient(960,540,360,960,540,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(vig==null?.6:vig)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!grainC)grainInit();ctx.save();ctx.globalAlpha=.06;ctx.globalCompositeOperation='overlay';var ox=Math.floor(t*24*37)%256,oy=Math.floor(t*24*91)%256;for(var x=-256;x<W;x+=256)for(var y=-256;y<H;y+=256)ctx.drawImage(grainC,x+ox,y+oy);ctx.restore()}
// ---- HUD ----
function txt(s,x,y,sz,col,al,a,font){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font=(font||'bold')+' '+sz+'px "Courier New",monospace';ctx.fillStyle=col||'#dff0ff';ctx.textAlign=al||'center';ctx.fillText(s,x,y);ctx.restore()}
function big(s,x,y,sz,col,a){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font='900 '+sz+'px Impact,"Arial Black",sans-serif';ctx.textAlign='center';ctx.shadowColor=col;ctx.shadowBlur=30;ctx.fillStyle='#fff';ctx.fillText(s,x,y);ctx.shadowBlur=0;ctx.lineWidth=3;ctx.strokeStyle=col;ctx.strokeText(s,x,y);ctx.restore()}
function hl(x0,y0,x1,y1,col,w,a,dash){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.strokeStyle=col;ctx.lineWidth=w||2;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore()}
function callout(ax,ay,tx,ty,title,sub,a,col){col=col||'#9fe0ff';a=clamp(a,0,1);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,7,0,6.283);ctx.stroke();
 ctx.font='bold 34px "Courier New",monospace';var w=Math.max(ctx.measureText(title).width,sub?ctx.measureText(sub).width*0.9:0),dir=tx<ax?-1:1;if(dir>0&&tx+w+16>1870)tx=1870-w-16;if(dir<0&&tx-w-16<50)tx=50+w+16;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(tx,ty);ctx.strokeStyle=col;ctx.stroke();hl(tx,ty,tx+dir*(w+10),ty,col,2,1);
 ctx.fillStyle='#fff';ctx.textAlign=dir<0?'right':'left';ctx.fillText(title,tx+dir*4,ty-10);if(sub){ctx.font='bold 22px "Courier New",monospace';ctx.fillStyle=col;ctx.fillText(sub,tx+dir*4,ty+26)}ctx.restore()}
function tagbox(s,x,y,sz,col,a){ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.font='bold '+sz+'px "Courier New",monospace';var w=ctx.measureText(s).width+36,h=sz+24;ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.strokeRect(x-w/2,y-h/2,w,h);ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(s,x,y+sz*0.34);ctx.restore()}
function glow(x,y,r,col,a){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(0.35,rgba(col,a*0.35));g.addColorStop(1,rgba(col,0));ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
// ---- timeline / word sync ----
var rev={};
function trig(word,t){for(var i=0;i<LABELS.length;i++){var l=LABELS[i];if(rev[l.id]!==undefined)continue;if((l.w&&l.w===word)||(l.t!==undefined&&t>l.t))rev[l.id]=t}}
function age(id,t){return rev[id]===undefined?-1:t-rev[id]}
function vis(id,t,hold){var a=age(id,t);if(a<0)return 0;return clamp(a/.5,0,1)*(hold?clamp(1-(a-hold)/.8,0,1):1)}
function fade(id,t,d){var a=age(id,t);return a<0?0:clamp(a/(d||0.5),0,1)}
var baseT=0,baseAt=performance.now(),lastEv=-1,dtSum=0,evN=0;
function frame(t){ctx.save();render(t);ctx.restore()}
window.addEventListener('apexframe',function(e){var d=e.detail||{},w=(d.word||'').toLowerCase().replace(/[^a-z0-9]/g,''),t=+d.t||0;if(lastEv>=0){dtSum+=Math.abs(t-lastEv);evN++}lastEv=t;baseT=t;baseAt=performance.now();trig(w,t);frame(t)});
function loop(){var frequent=evN>6&&dtSum/evN<0.12;if(!frequent){var t=baseT+Math.min(0.6,(performance.now()-baseAt)/1000);trig('',t);frame(t)}requestAnimationFrame(loop)}
function boot(){if(typeof init==='function')init();frame(0);document.body.setAttribute('data-ready','1');requestAnimationFrame(loop)}
`;

// ── narration: slow, simple words, every analogy starts with a connector (Think of / Picture / Imagine) ──
const TTS = {
  hook: "Here is a strange fact. Right now, you are not one thing. You are about thirty seven trillion tiny things, all living together inside your skin. Think of a stadium with thirty seven trillion people, and nobody in charge. So how does it work? Who runs the show? Stay with me, and you will answer ZIMSEC cell questions like a boss.",
  map: "First, a secret. Examiners are very predictable. It is like your mother asking, where are you going? Every year, the same five questions come back. One, the parts of a cell, and their jobs. Two, plant cell versus animal cell. Three, specialised cells. Four, magnification sums. Five, cells, tissues, organs and systems. Learn these, and you are safe.",
  def: "So, what is a cell? A cell is the basic structural and functional unit of a living organism. That sounds scary, so think of a brick. A house is built from bricks, and your body is built from cells. But here is the twist. A brick is dead, and a cell is alive. It eats, it breathes, and it gets rid of waste. The study of cells is called cytology.",
  anim1: "Let us walk into an animal cell. Think of it as a small school. At the gate is the cell membrane. Like a security guard, it only lets in students with a pass. So we say it is selectively permeable. Inside, the cytoplasm is like a pot of porridge, where everything floats and cooks. And in the middle sits the nucleus, the headmaster's office. It holds the instructions that control the whole cell.",
  anim2: "Next, every school needs electricity. Think of the mitochondria as tiny generators. They burn sugar with oxygen, and release energy. We call this respiration. And scattered around, the ribosomes are like little cooks. Picture them building proteins, following a recipe. No energy, no cooking, no life.",
  plant1: "Now, a plant cell. Picture the same school, but with extras. Outside the membrane is a cell wall. Think of a strong brick fence, made of cellulose. It protects the cell, and gives it a fixed shape. But the wall lets everything through, so the membrane is still the guard. And look at those green bags. These are chloroplasts. Think of them as solar kitchens. They trap sunlight, and make food by photosynthesis.",
  plant2: "One more extra, the vacuole. Think of a big water tank in the middle of the school. It holds a sugary liquid called cell sap. When the tank is full, it pushes against the wall, like air inside a football. The cell becomes firm. We call this turgid. When the water runs out, the plant wilts, like a football that has lost its air.",
  compare: "Time for a face off. Animal cell on the left. Plant cell on the right. Only the plant cell has a cell wall, chloroplasts, and a large vacuole. Now look at the shape. The animal cell is round and floppy, but the plant cell is fixed and boxy. And both have a membrane, a nucleus, cytoplasm, and mitochondria. In the exam, always write both sides.",
  exam1: "Exam time. Question one. Which structure is found in plant cells, but not in animal cells? Is it the nucleus? No, both have it. Is it the chloroplast? Yes! Question two. Which structure is selectively permeable? Do not pick the cell wall. Think of the wall as a fence with big holes. The answer is the cell membrane.",
  diff: "So, how can one body have so many types of cells? Think of a school again. Every child starts the same. Then they train to become doctors, teachers, or farmers. Cells do this too, and it is called differentiation. A specialised cell has a shape that fits its job. In the exam, always say, it is adapted to its function.",
  rbc: "Meet the red blood cell. Its job is to carry oxygen. Think of a delivery truck, with the engine removed to fit more cargo. A red blood cell has no nucleus, so there is more room for haemoglobin, the stuff that carries oxygen. And its doughnut shape gives a large surface area. Picture a flat pizza. It heats faster than a ball of dough.",
  plantsp: "Now, two plant stars. The palisade cell is tall, with lots of chloroplasts near the top. Think of solar panels on a roof, catching the most sunlight. The root hair cell has a long, thin tip. Picture a straw. It reaches between the soil, with a huge surface area, to soak up water and minerals.",
  sperm: "Now, the pair that makes new life. The sperm cell is a tiny swimmer. It has a long tail, like a propeller. The middle is packed with mitochondria. Think of a battery pack. The head has an acrosome, full of enzymes. Picture a can opener for the egg. The egg cell is the opposite. It is huge, with a big food store. Think of a packed lunch for the baby.",
  nerve: "The nerve cell is the messenger. Think of a phone wire. It has branches at one end, called dendrites, that receive the message. Then a very long fibre, the axon, carries the signal. One long wire is better than many short ones. And muscle cells? Picture a spring. They shorten to pull, so they change shape.",
  recap: "Quick summary. Match the cell to its trick. The red blood cell has no nucleus, and carries oxygen. The palisade cell has many chloroplasts, and makes food. The root hair has a long tip, and soaks up water. The sperm has a tail, and swims. And the nerve cell has a long fibre, and carries messages. Say it with me: structure fits function.",
  micro: "How do we see all this? With a microscope. Think of it as two magnifying glasses working as a team. The eyepiece lens often magnifies ten times. The objective lens, near the slide, may magnify forty times. To get the total, multiply them. Ten times forty gives four hundred times bigger.",
  mag1: "Now the maths. Do not panic, it is easy. Think of a photo of your friend. How many times bigger is the photo than your friend? That is magnification. So, magnification equals image size, divided by actual size. In the exam, write the triangle first. Cover what you want, and the triangle tells you what to do.",
  mag2: "Let us try one. The image is thirty millimetres. The magnification is times three thousand. Actual size equals image, divided by magnification. Thirty divided by three thousand is zero point zero one millimetres. Trap! Examiners love micrometres. One millimetre is one thousand micrometres. So the cell is ten micrometres. Always check your units, like checking your change at the tuckshop.",
  levels: "Cells do not work alone. Think of a company. One worker is a cell. A team of the same workers is a tissue, like muscle tissue. Different teams in one department make an organ, like the heart. Departments working together make a system, like the circulatory system. And the whole company is the organism. That is you.",
  traps: "Before you go, avoid these five traps. One, the cell wall is not the membrane. Two, plant cells do have mitochondria. Three, root cells have no chloroplasts, because there is no light. Four, red blood cells have no nucleus. Five, magnification has no units. Avoid these, and you keep your marks.",
  quick: "Quick fire round. Shout the answer before I do. What do we call the study of cells? Cytology. Which part controls the cell? The nucleus. Where is energy released? In the mitochondria. Where does photosynthesis happen? In the chloroplasts. And which cell has a tail for swimming? The sperm cell.",
  verdict: "So, who runs the show? The nucleus gives the orders, the membrane guards the gate, and the mitochondria pay the electricity bill. That is teamwork. Now go and answer those exam questions. Next time: how cells drink, diffusion and osmosis. Subscribe for more!"
};

const S = {};
const pill = (n, label, col, w = 1100) => `${card(0, 0, w, 120, '#fff')}<circle cx="70" cy="60" r="40" fill="${col}" stroke="${THEME.ink}" stroke-width="5"/>${T(70, 78, n, 48, '#fff')}${T(140, 78, label, 44, THEME.ink, 'start')}`;

// MAP — paper
S.map = comic('map', 'THE EXAM MAP', { bc: THEME.accent }, g => [
  { id: 'gr', always: true, svg: ground },
  { id: 'man', always: true, svg: stickman(260, 800, [-34, 12], [44, -40]) },
  g('mum', 'mother', `${bub(40, 470, 440, ['WHERE ARE YOU', 'GOING?'], { size: 40, fill: '#ffd6d6', tail: 260, tdx: 0, th: 80 })}`),
  g('c1', 'parts', pill(1, 'PARTS OF A CELL + JOBS', THEME.accent), { x: 700, y: 30 }),
  g('c2', 'versus', pill(2, 'PLANT vs ANIMAL CELL', THEME.accent2), { x: 700, y: 170 }),
  g('c3', 'specialised', pill(3, 'SPECIALISED CELLS', '#2c6bd5'), { x: 700, y: 310 }),
  g('c4', 'magnification', pill(4, 'MAGNIFICATION SUMS', '#d98b00'), { x: 700, y: 450 }),
  g('c5', 'tissues', pill(5, 'CELL → TISSUE → ORGAN → SYSTEM', '#7a3fb0'), { x: 700, y: 590 }),
  g('ok', 'safe', `<g ${an('pulse', .9)}>${sfx(1250, 800, 'YOU ARE SAFE!', -3, THEME.accent2, 80, '#fff')}</g>`)
]);

// DEF — paper
S.def = comic('def', 'WHAT IS A CELL?', { bc: THEME.accent2 }, g => {
  const brick = (x, y, w = 130, h = 56, c = '#c4572a') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${THEME.ink}" stroke-width="4"/>`;
  const wall = [0, 1, 2, 3].map(r => [0, 1, 2].map(c => brick(80 + c * 130 + (r % 2) * 65, 560 + r * 56)).join('')).join('');
  return [
    { id: 'gr', always: true, svg: ground },
    g('house', 'brick', `${wall}<path d="M60 560 L335 400 L610 560Z" fill="#8b6a43" stroke="${THEME.ink}" stroke-width="6" stroke-linejoin="round"/>${T(335, 880, 'HOUSE = BRICKS', 40, THEME.ink)}`, { x: 20, y: -80 }),
    g('d1', 'structural', `${card(780, 40, 1040, 130, '#fff')}${T(1300, 125, 'STRUCTURAL = BUILDING BLOCK', 52, THEME.accent2)}`),
    g('d2', 'functional', `${card(780, 200, 1040, 130, '#fff')}${T(1300, 285, 'FUNCTIONAL = DOES THE WORK', 52, THEME.accent)}`),
    g('al', 'alive', `<g transform="translate(1000 460)"><g ${an('bob', .9)}><rect x="0" y="0" width="190" height="100" fill="#c4572a" stroke="${THEME.ink}" stroke-width="5"/><circle cx="55" cy="38" r="11" fill="#fff" stroke="${THEME.ink}" stroke-width="3"/><circle cx="135" cy="38" r="11" fill="#fff" stroke="${THEME.ink}" stroke-width="3"/><path d="M60 70 Q95 100 130 70" fill="none" stroke="${THEME.ink}" stroke-width="5"/><line x1="40" y1="100" x2="30" y2="150" stroke="${THEME.ink}" stroke-width="6"/><line x1="150" y1="100" x2="160" y2="150" stroke="${THEME.ink}" stroke-width="6"/></g>${sfx(100, -20, 'I AM ALIVE!', -5, THEME.accent, 60, '#fff')}</g>`),
    g('dead', 'twist', `${T(1000, 640, 'BRICK = DEAD', 44, '#6b6b6b', 'start')}${T(1000, 700, 'CELL = EATS · BREATHES · WASTE OUT', 36, THEME.accent2, 'start')}`),
    g('cy', 'cytology', `<g ${an('pulse', 1)}>${card(1180, 620, 640, 140, THEME.highlight, 6)}${T(1500, 700, 'CYTOLOGY', 60, THEME.accent)}${T(1500, 740, '= STUDY OF CELLS', 32, THEME.ink)}</g>`, { y: 130 })
  ];
});

// EXAM1 — paper
S.exam1 = comic('exam1', 'EXAM TIME!', { bc: '#e63946' }, g => {
  const opt = (y, label) => `${card(40, y, 760, 100, '#fff')}${T(80, y + 68, label, 46, THEME.ink, 'start')}`;
  return [
    g('q1', 'one', `${card(0, 0, 840, 520, '#fdf6e3', 6)}<rect x="0" y="0" width="840" height="150" rx="14" fill="${THEME.ink}"/>${T(420, 62, 'Q1 · FOUND IN PLANT CELLS,', 40, '#fff')}${T(420, 118, 'NOT IN ANIMAL CELLS?', 40, '#fff')}`, { x: 60, y: 40 }),
    g('o1', 'nucleus', `${opt(190, 'A · NUCLEUS')}${xmark(740, 240, 26)}${T(420, 330, '(both have it)', 32, '#6b6b6b')}`, { x: 60, y: 40 }),
    g('o2', 'chloroplast', `${opt(350, 'B · CHLOROPLAST')}${tick(740, 400, 30)}`, { x: 60, y: 40 }),
    g('q2', 'two', `${card(0, 0, 840, 520, '#fdf6e3', 6)}<rect x="0" y="0" width="840" height="150" rx="14" fill="${THEME.ink}"/>${T(420, 62, 'Q2 · WHICH STRUCTURE IS', 40, '#fff')}${T(420, 118, 'SELECTIVELY PERMEABLE?', 40, '#fff')}`, { x: 1020, y: 40 }),
    g('o3', 'fence', `${opt(190, 'A · CELL WALL')}${xmark(740, 240, 26)}${T(420, 330, '(a fence with big holes)', 32, '#6b6b6b')}`, { x: 1020, y: 40 }),
    g('o4', 'membrane', `${opt(350, 'B · CELL MEMBRANE')}${tick(740, 400, 30)}`, { x: 1020, y: 40 }),
    g('st', 'membrane', `<g ${an('pulse', .9)}>${sfx(960, 740, 'MEMBRANE = THE GUARD!', -3, THEME.accent2, 76, '#fff')}</g>`)
  ];
});

// DIFF — paper
S.diff = comic('diff', 'SPECIALISED CELLS', { bc: '#2c6bd5' }, g => {
  const baby = [...Array(7)].map((_, i) => `<circle cx="${90 + i * 105}" cy="150" r="38" fill="#ffd6e0" stroke="${THEME.ink}" stroke-width="5"/><circle cx="${90 + i * 105}" cy="150" r="14" fill="#a07cd8" stroke="${THEME.ink}" stroke-width="3"/>`).join('');
  return [
    { id: 'gr', always: true, svg: ground },
    g('b', 'school', `${baby}${T(420, 60, 'ALL START THE SAME', 46, THEME.ink)}${arrow(420, 220, 420, 330, THEME.ink, 8)}`, { y: 20 }),
    g('doc', 'doctors', `${stickman(260, 800, [-34, 12], [44, -30], { hat: false, wide: true })}${T(260, 880, 'DOCTOR', 36, THEME.accent2)}<rect x="248" y="690" width="24" height="8" fill="#e63946"/>`),
    g('tea', 'teachers', `${stickman(560, 800, [-34, 12], [60, -60], { wide: true })}${T(560, 880, 'TEACHER', 36, THEME.accent)}`),
    g('far', 'farmers', `${stickman(860, 800, [-34, 12], [44, -34], { hat: true })}${T(860, 880, 'FARMER', 36, '#2c6bd5')}`),
    g('dif', 'differentiation', `<g ${an('pulse', .9)}>${sfx(1330, 360, 'DIFFERENTIATION!', -3, THEME.accent, 76, '#fff')}</g>${T(1330, 440, '= CELLS BECOME SPECIAL', 38, THEME.ink)}`),
    g('ad', 'adapted', `${card(1060, 560, 780, 240, THEME.highlight, 6)}${T(1450, 640, 'EXAM ANSWER:', 40, THEME.accent)}${T(1450, 700, 'ITS STRUCTURE IS ADAPTED', 44, THEME.ink)}${T(1450, 754, 'TO ITS FUNCTION', 44, THEME.ink)}`)
  ];
});

// RECAP — blueprint
S.recap = comic('recap', 'MATCH THE CELL', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const rw = (cell, feat, job) => `${dr('M0 0 H1700 V120 H0Z', 0, 1, 4)}${T(30, 78, cell, 44, THEME.bpHi, 'start')}${T(560, 78, feat, 38, THEME.bpLine, 'start', FM, 'font-weight="bold"')}${T(1210, 78, '→ ' + job, 40, '#3ee089', 'start')}`;
  return [
    g('frame', null, bpFrame('SPECIALISED CELLS'), { t: .2 }),
    g('h', null, `${T(60, 80, 'CELL', 34, THEME.bpSoft, 'start', FM)}${T(590, 80, 'SPECIAL FEATURE', 34, THEME.bpSoft, 'start', FM)}${T(1240, 80, 'JOB', 34, THEME.bpSoft, 'start', FM)}`, { x: 40, y: 20, t: .3 }),
    g('r1', 'red', rw('RED BLOOD CELL', 'NO NUCLEUS · DOUGHNUT', 'CARRIES OXYGEN'), { x: 110, y: 130 }),
    g('r2', 'palisade', rw('PALISADE CELL', 'MANY CHLOROPLASTS', 'MAKES FOOD'), { x: 110, y: 270 }),
    g('r3', 'root', rw('ROOT HAIR CELL', 'LONG THIN TIP', 'SOAKS UP WATER'), { x: 110, y: 410 }),
    g('r4', 'sperm', rw('SPERM CELL', 'TAIL + ACROSOME', 'SWIMS, ENTERS EGG'), { x: 110, y: 550 }),
    g('r5', 'nerve', rw('NERVE CELL', 'LONG FIBRE (AXON)', 'CARRIES MESSAGES'), { x: 110, y: 690 }),
    g('fn', 'function', `<g ${an('pulse', .9)}>${sfx(960, 905, 'STRUCTURE FITS FUNCTION!', -2, THEME.bpHi, 54, THEME.ink)}</g>`)
  ];
});

// MAG1 — blueprint
S.mag1 = comic('mag1', 'MAGNIFICATION', { theme: 'blue', bg: '#0f3d7a' }, g => [
  g('frame', null, bpFrame('MATHS SHEET 1'), { t: .2 }),
  g('ph', 'photo', `<g transform="translate(60 160)">${stickman(110, 560, [-20, 8], [24, 8], { color: THEME.bpLine })}${T(110, 620, 'FRIEND', 34, THEME.bpLine)}${dr('M280 20 H760 V620 H280Z', 0, 1.6, 6, THEME.bpHi)}${T(520, 120, 'PHOTO', 44, THEME.bpHi)}<g transform="translate(520 570) scale(2.6)">${stickman(0, 0, [-20, 8], [24, 8], { color: THEME.bpLine })}</g></g>`),
  g('mg', 'magnification', `<g ${an('pulse', .9)}>${sfx(1330, 150, 'HOW MANY TIMES BIGGER?', -3, THEME.bpHi, 56, THEME.ink)}</g>`),
  g('fo', 'image', `${T(1340, 330, 'M  =  I  ÷  A', 110, '#fff')}${M(1340, 400, 'MAGNIFICATION = IMAGE ÷ ACTUAL', 30, THEME.bpLine)}`),
  g('tri', 'triangle', `${dr('M1100 820 L1340 470 L1580 820Z', 0, 1.8, 6, THEME.bpHi)}${dr('M1190 690 H1490', .6, 1, 5, THEME.bpHi)}${dr('M1340 690 V820', .8, .8, 5, THEME.bpHi)}${T(1340, 640, 'I', 90, '#fff')}${T(1245, 785, 'A', 80, '#fff')}${T(1435, 785, 'M', 80, '#fff')}`)
]);

// MAG2 — blueprint
S.mag2 = comic('mag2', 'A WORKED EXAMPLE', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const st = (n, a, b, col = THEME.bpLine) => `${dr('M0 0 H1100 V150 H0Z', 0, 1, 4)}${T(50, 95, n, 56, THEME.bpHi, 'start')}${T(150, 70, a, 42, col, 'start', FM, 'font-weight="bold"')}${T(150, 122, b, 34, '#fff', 'start', FM, 'font-weight="bold"')}`;
  return [
    g('frame', null, bpFrame('MATHS SHEET 2'), { t: .2 }),
    g('s1', 'thirty', st('1', 'GIVEN', 'IMAGE = 30 mm   ·   MAG = ×3000'), { x: 90, y: 60 }),
    g('s2', 'divided', st('2', 'FORMULA', 'ACTUAL = IMAGE ÷ MAGNIFICATION'), { x: 90, y: 240 }),
    g('s3', 'zero', st('3', 'WORK IT OUT', '30 ÷ 3000 = 0.01 mm', '#3ee089'), { x: 90, y: 420 }),
    g('tr', 'trap', `<g ${an('pulse', .7)}>${sfx(1620, 220, 'TRAP!', 6, '#ff5a4a', 110, '#fff')}</g>`),
    g('s4', 'micrometres', `${dr('M0 0 H1100 V150 H0Z', 0, 1, 4, '#ff9a8a')}${T(50, 95, '4', 56, '#ff9a8a', 'start')}${T(150, 70, 'CONVERT UNITS', 42, '#ff9a8a', 'start', FM, 'font-weight="bold"')}${T(150, 122, '1 mm = 1000 µm  →  0.01 × 1000', 34, '#fff', 'start', FM, 'font-weight="bold"')}`, { x: 90, y: 600 }),
    g('ans', 'ten', `<g ${an('pulse', .8)}>${card(1260, 520, 560, 230, THEME.highlight, 6)}${T(1540, 610, 'ANSWER', 36, THEME.ink)}${T(1540, 700, '10 µm', 100, THEME.accent)}</g>`),
    g('tk', 'tuckshop', `${bub(1220, 790, 600, ['CHECK YOUR UNITS', 'LIKE YOUR CHANGE!'], { size: 32, fill: '#fff', tail: 1700, tdx: 40, th: 20 })}`, { y: -20 })
  ];
});

// TRAPS — paper
S.traps = comic('traps', '5 EXAM TRAPS', { bc: '#e63946' }, g => {
  const tr = (n, txt) => `${card(0, 0, 1200, 120, '#fff')}<circle cx="70" cy="60" r="40" fill="#e63946" stroke="${THEME.ink}" stroke-width="5"/>${T(70, 78, n, 48, '#fff')}${T(140, 78, txt, 42, THEME.ink, 'start')}`;
  return [
    { id: 'gr', always: true, svg: ground },
    { id: 'man', always: true, svg: `${stickman(1700, 800, [-40, 10], [30, -40], { sad: true })}<line x1="1730" y1="740" x2="1790" y2="700" stroke="#e63946" stroke-width="8" stroke-linecap="round"/>` },
    g('t1', 'wall', tr(1, 'CELL WALL ≠ CELL MEMBRANE'), { x: 80, y: 30 }),
    g('t2', 'mitochondria', tr(2, 'PLANT CELLS HAVE MITOCHONDRIA TOO'), { x: 80, y: 170 }),
    g('t3', 'root', tr(3, 'ROOT CELLS: NO CHLOROPLASTS (NO LIGHT)'), { x: 80, y: 310 }),
    g('t4', 'nucleus', tr(4, 'RED BLOOD CELLS: NO NUCLEUS'), { x: 80, y: 450 }),
    g('t5', 'units', tr(5, 'MAGNIFICATION HAS NO UNITS'), { x: 80, y: 590 }),
    g('mk', 'marks', `<g ${an('pulse', .9)}>${sfx(960, 850, 'KEEP YOUR MARKS!', -3, THEME.accent2, 84, '#fff')}</g>`)
  ];
});

// QUICK — paper
S.quick = comic('quick', 'QUICK FIRE!', { bc: '#d98b00' }, g => {
  const q = (txt) => `${card(0, 0, 1500, 110, '#fff')}${T(40, 74, txt, 40, THEME.ink, 'start')}`;
  const a = (txt) => `<rect x="1020" y="12" width="460" height="86" rx="14" fill="${THEME.highlight}" stroke="${THEME.ink}" stroke-width="4"/>${T(1250, 70, txt, 40, THEME.accent)}`;
  const rows = [['study', 'cytology', 'STUDY OF CELLS?', 'CYTOLOGY'], ['controls', 'nucleus', 'PART THAT CONTROLS THE CELL?', 'THE NUCLEUS'], ['energy', 'mitochondria', 'WHERE IS ENERGY RELEASED?', 'MITOCHONDRIA'], ['photosynthesis', 'chloroplasts', 'WHERE DOES PHOTOSYNTHESIS HAPPEN?', 'CHLOROPLASTS'], ['tail', 'sperm', 'CELL WITH A TAIL FOR SWIMMING?', 'SPERM CELL']];
  const out = [{ id: 'gr', always: true, svg: ground }];
  rows.forEach((r, i) => { out.push(g('q' + i, r[0], q(r[2]), { x: 60, y: 40 + i * 150 })); out.push(g('a' + i, r[1], a(r[3]), { x: 60, y: 40 + i * 150 })); });
  out.push(g('sh', 'shout', `<g ${an('pulse', .8)}>${sfx(960, 880, 'SHOUT IT OUT LOUD!', -2, THEME.accent, 70, '#fff')}</g>`));
  return out;
});

// VERDICT — paper
S.verdict = comic('verdict', 'WHO RUNS THE SHOW?', { bc: THEME.accent }, g => [
  Object.assign(row('r1', 40, 'THE NUCLEUS', '= GIVES ORDERS', THEME.accent, 'nucleus', 0), { x: 80, t: tAt(TTS.verdict, 'nucleus') }),
  Object.assign(row('r2', 190, 'THE MEMBRANE', '= GUARDS THE GATE', THEME.accent2, 'membrane', 0), { x: 80, t: tAt(TTS.verdict, 'membrane') }),
  Object.assign(row('r3', 340, 'MITOCHONDRIA', '= PAY THE ELECTRICITY', '#d98b00', 'mitochondria', 0), { x: 80, t: tAt(TTS.verdict, 'mitochondria') }),
  g('tw', 'teamwork', `<g ${an('pulse', .9)}>${sfx(580, 640, 'TEAMWORK!', -4, THEME.accent2, 110, '#fff')}</g>`),
  g('nx', 'next', `${card(0, 0, 640, 190, '#fff')}${T(320, 80, 'NEXT TIME', 44, THEME.accent2)}${T(320, 140, 'DIFFUSION + OSMOSIS', 40, THEME.ink)}`, { x: 1180, y: 80 }),
  g('sub', 'subscribe', `<g transform="translate(1500 520)"><g ${an('pulse', .8)}><rect x="-210" y="-48" width="420" height="96" rx="18" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="7"/>${T(0, 20, 'SUBSCRIBE', 58, '#fff')}</g></g>`)
]);

// ── shared 3D helpers for the biology scenes (pseudo-3D spheres via disk(), real meshes for the rest) ──
const LIB = `
function sph(c,r,col,a,ring){disk(c,r,function(cx,x,y,rr){var g=cx.createRadialGradient(x-rr*.35,y-rr*.35,rr*.1,x,y,rr);g.addColorStop(0,rgba(mixc(col,[255,255,255],.5),a));g.addColorStop(.65,rgba(col,a));g.addColorStop(1,rgba(mixc(col,[0,0,0],.5),a));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,rr,0,6.283);cx.fill();if(ring){cx.strokeStyle=rgba(mixc(col,[255,255,255],.6),a*.8);cx.lineWidth=2;cx.stroke()}})}
function bgc(t,seed,c1,c2){var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);nebula(seed,t,.8)}
function orbit(t,r,h,ty,spd,a0,fl){var a=a0+Math.sin(t*spd*1.6)*.38;setCam([Math.sin(a)*r,h,Math.cos(a)*r],[0,ty,0],fl||1500,960,540)}
function hx(s){var n=parseInt(s.slice(1),16);return[n>>16,(n>>8)&255,n&255]}
function tourC(t,L){for(var i=0;i<L.length;i++){var q=L[i],p=proj(q.p),a=fade(q.id,t,.5);if(a>0&&p){var k=clamp(1-age(q.id,t)/2.2,0,1);if(k>0)glow(p.x,p.y,170,hx(q.cl),.5*k);callout(p.x,p.y,q.x,q.y,q.t,q.sub,a,q.cl)}}}
var LM={light:[8,16,10],amb:.45};
function MS(F,o){var d={light:LM.light,amb:LM.amb,closed:true};for(var k in o)d[k]=o[k];mesh(F,d)}
var PT=[];(function(){var r=rng(21);for(var i=0;i<90;i++){var x=r()*2-1,y=r()*2-1,z=r()*2-1;if(x*x+y*y+z*z>1){i--;continue}PT.push([x,y,z])}})();
var CH=[[-3,-1,1.5],[2.5,1.2,-1.5],[-1,1.5,1.8],[4,-1.3,1.2],[-3.8,-1.8,-1.2],[.2,-1.6,-.8],[3,1.6,1.5],[-2,.6,-1.9],[1.2,-.4,2],[4.4,.8,-1.6]];
function mito(c,s,k){var a=V.norm([Math.cos(k+1),Math.sin(k+1)*.4,Math.sin(k)*.6]),p0=V.add(c,V.mul(a,-1.1*s*2)),p1=V.add(c,V.mul(a,1.1*s*2)),rr=.55*s*1.6;MS(cylF(p0,p1,rr,12),{base:[255,140,60],edge:'rgba(120,50,10,.5)'});sph(p0,rr,[255,140,60],1);sph(p1,rr,[255,140,60],1)}
function acell(c,s,o){
 if(o.mem)sph(c,5*s,[255,160,190],.2,true);
 if(o.cyt)for(var i=0;i<PT.length;i++)sph([c[0]+PT[i][0]*4.4*s,c[1]+PT[i][1]*4.4*s,c[2]+PT[i][2]*4.4*s],.11*s,[255,235,205],.6);
 if(o.nuc){sph([c[0]+.8*s,c[1]+.5*s,c[2]],1.7*s,[110,90,215],.95);sph([c[0]+.4*s,c[1]+.5*s,c[2]+1.2*s],.5*s,[60,40,140],1)}
 if(o.mito)[[-2.3,-1.2,1.2,0],[2.2,-1.8,-.8,1],[-1.2,2.4,-1,2]].forEach(function(m){mito([c[0]+m[0]*s,c[1]+m[1]*s,c[2]+m[2]*s],s*.5,m[3])})}
function BX(cc,s,col,a,ed){mesh(boxF(cc,s),{base:col,light:[8,16,10],amb:.6,dbl:true,alpha:a,edge:ed||'rgba(255,255,255,.35)',edgeW:1.5})}
function pcell(c,o){
 if(o.wall)BX(c,[11,6.6,6.6],[120,200,110],.16,'rgba(150,255,130,.85)');
 BX(c,[10.2,5.8,5.8],[255,170,190],.07,'rgba(255,170,190,.5)');
 if(o.vac){var k=o.vk==null?1:o.vk;BX([c[0]+1,c[1],c[2]],[5.4*k,3.6*k,3.6*k],[90,170,255],.3,'rgba(160,220,255,.85)')}
 if(o.nuc)sph([c[0]-3.6,c[1]+1.4,c[2]-1],1,[110,90,215],.95);
 if(o.chl)for(var i=0;i<CH.length;i++)sph([c[0]+CH[i][0],c[1]+CH[i][1],c[2]+CH[i][2]],.5,[60,190,80],1,true);
 if(o.mito){mito([c[0]-3,c[1]-1.6,c[2]+1],.5,0);mito([c[0]+3.8,c[1]+1.5,c[2]-1.3],.5,1)}}
`;
const CODE = {};

CODE.hook = `var CR=rng(14),CS=[];for(var i=0;i<190;i++)CS.push({p:[(CR()*2-1)*30,(CR()*2-1)*15,CR()*160],c:[[255,150,170],[255,190,140],[200,150,255],[255,120,150]][i%4],r:1.8+CR()*1.4});
function render(t){bgc(t,12,'#12061f','#2a0f33');
 var z=t*5;setCam([Math.sin(t*.15)*3,Math.cos(t*.2)*1.5,z],[0,0,z+10],1300,960,540);
 for(var i=0;i<CS.length;i++){var c=CS[i],P=c.p;sph(P,c.r,c.c,.55);sph([P[0]+c.r*.15,P[1]+c.r*.1,P[2]-c.r*.2],c.r*.35,[110,70,190],.9)}
 flush();
 var a=fade('trillion',t,.7);if(a>0){big('37 TRILLION',960,260,190,'#ff9ad0',a);txt('TINY WORKERS LIVE INSIDE YOU',960,330,36,'#ffe0f0','center',a)}
 a=fade('stadium',t,.5);if(a>0)tagbox('= A STADIUM WITH NO BOSS',960,880,44,'#ffd23f',a);
 a=vis('runs',t,2.5);if(a>0)big('WHO IS IN CHARGE?',960,600,130,'#4dd0ff',a);
 a=fade('boss',t,.5);if(a>0)tagbox('ANSWER ZIMSEC CELL QUESTIONS LIKE A BOSS',960,990,38,'#7dffb0',a);
 txt('CELLS · ZIMSEC O LEVEL BIOLOGY',60,70,26,'#c9a0e0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.anim1 = `function render(t){bgc(t,3,'#0c0a24','#1b0f3a');orbit(t,21,3,0,.12,-.6);
 acell([0,0,0],1,{mem:1,cyt:age('cyt',t)>=0,nuc:age('nuc',t)>=0});flush();
 tourC(t,[{id:'mem',p:[-3.5,2.6,2.7],x:640,y:250,t:'CELL MEMBRANE',sub:'= THE SCHOOL GATE GUARD',cl:'#ff9ad0'},{id:'cyt',p:[2.6,-2.4,1.6],x:1300,y:830,t:'CYTOPLASM',sub:'= POT OF POTRIDGE',cl:'#ffe0a0'},{id:'nuc',p:[.8,.5,0],x:1300,y:260,t:'NUCLEUS',sub:'= HEADMASTER’S OFFICE',cl:'#b6a4ff'}]);
 var a=fade('selectively',t,.5);if(a>0)tagbox('SELECTIVELY PERMEABLE = LETS ONLY SOME THINGS PASS',960,980,34,'#ffd23f',a);
 txt('03 · THE ANIMAL CELL',60,70,26,'#9fb0e8','left',fade('t1',t,.6));post(t,.55)}
`.replace('POTRIDGE','PORRIDGE');

CODE.anim2 = `var GR=rng(8),PR=[];for(var i=0;i<14;i++)PR.push({y:(GR()*2-1)*3.2,z:(GR()*2-1)*2,k:GR()*10});
function render(t){bgc(t,9,'#160a1c','#2c1020');orbit(t,23,2.5,0,.1,-.3);
 var A=[-4.5,0,0],B=[4.5,0,0];
 MS(cylF(A,B,2.1,18),{base:[255,140,60],alpha:.3,dbl:true,closed:false,edge:'rgba(255,190,120,.6)'});sph(A,2.1,[255,140,60],.3);sph(B,2.1,[255,140,60],.3);
 for(var i=-3;i<=3;i++)MS(boxF([i*1.2,(i%2?.7:-.7),0],[.16,1.6,2.4]),{base:[230,90,40],alpha:.8});
 for(var i=0;i<PR.length;i++){var p=PR[i],x=-13+((t*2.4+p.k)%12);if(x>2)continue;sph([x,p.y,p.z],i%2?.32:.2,i%2?[255,220,80]:[110,190,255],1)}
 for(var i=0;i<10;i++){var a2=i*.6+.2;sph([-10+Math.cos(a2*2)*1.3,-3.5+Math.sin(a2*3)*.8,1+Math.sin(a2)*1.2],.35,[210,210,255],1)}
 var ae=age('energy',t);if(ae>=0){ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<14;i++){var ang=i*.45,r1=2.4+((ae*2.2+i*.3)%2.2),P0=[Math.cos(ang)*2,Math.sin(ang)*2,0],P1=[Math.cos(ang)*r1,Math.sin(ang)*r1,0];line(P0,P1,'rgba(255,230,120,.8)',4)}ctx.restore()}
 flush();var pc=proj([0,0,0]);if(pc&&ae>=0)glow(pc.x,pc.y,330,[255,220,120],.35+.15*Math.sin(t*6));
 tourC(t,[{id:'mito',p:[1.5,1.9,0],x:1330,y:250,t:'MITOCHONDRIA',sub:'= TINY GENERATORS',cl:'#ffb070'},{id:'ribo',p:[-10,-3.2,1],x:640,y:690,t:'RIBOSOMES',sub:'= LITTLE COOKS (PROTEINS)',cl:'#c8c8ff'}]);
 var a=fade('energy',t,.5);if(a>0)tagbox('SUGAR + OXYGEN → ENERGY',960,880,40,'#ffd23f',a);
 a=fade('respiration',t,.5);if(a>0)tagbox('THIS IS CALLED RESPIRATION',960,970,36,'#7dffb0',a);
 txt('04 · POWER STATION',60,70,26,'#e8b0a0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.plant1 = `function render(t){bgc(t,5,'#06160f','#0e2a1c');orbit(t,26,5,0,.1,-.5);
 pcell([0,0,0],{wall:age('wall',t)>=0,nuc:1,chl:age('chl',t)>=0,mito:1});flush();
 tourC(t,[{id:'wall',p:[5.6,2.6,3.3],x:1330,y:250,t:'CELL WALL',sub:'= STRONG BRICK FENCE',cl:'#9dff8a'},{id:'chl',p:[-3,-1,1.5],x:640,y:830,t:'CHLOROPLASTS',sub:'= SOLAR KITCHENS',cl:'#7dff7d'}]);
 var a=fade('guard',t,.5);if(a>0)tagbox('WALL LETS EVERYTHING THROUGH · THE MEMBRANE IS STILL THE GUARD',960,980,32,'#ffd23f',a);
 a=fade('photosynthesis',t,.5);if(a>0)tagbox('SUNLIGHT + WATER + CO2 → FOOD',960,890,36,'#ffffff',a);
 txt('05 · THE PLANT CELL',60,70,26,'#8fd8a0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.plant2 = `function render(t){bgc(t,5,'#06160f','#0e2a1c');orbit(t,26,5,0,.1,-.2);
 var vk=.7+.3*sm(age('full',t)/1.6)-.4*sm(age('wilts',t)/1.6);if(age('vacuole',t)<0)vk=.7;
 pcell([0,0,0],{wall:1,nuc:1,chl:1,vac:age('vacuole',t)>=0,vk:vk,mito:1});flush();
 tourC(t,[{id:'vacuole',p:[1,0,0],x:1330,y:250,t:'VACUOLE',sub:'= WATER TANK',cl:'#8fd0ff'},{id:'sap',p:[2.2,.9,1.8],x:1330,y:430,t:'CELL SAP',sub:'= SUGARY WATER',cl:'#bfe6ff'}]);
 var a=fade('turgid',t,.5);if(a>0&&age('wilts',t)<0)tagbox('TURGID = FIRM, FULL OF WATER',960,950,40,'#7dffb0',a);
 a=fade('wilts',t,.5);if(a>0)tagbox('WILTED = SOFT, NOT ENOUGH WATER',960,950,40,'#ff8a7a',a);
 txt('06 · THE WATER TANK',60,70,26,'#8fd8a0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.compare = `function render(t){bgc(t,6,'#0a1020','#1a1030');orbit(t,31,4,0,.07,-.25);
 var P=[9,0,0];
 acell([-9,0,0],.85,{mem:1,cyt:1,nuc:1,mito:1});pcell(P,{wall:age('wall',t)>=0,nuc:1,chl:age('chl',t)>=0,vac:age('vac',t)>=0,mito:1});flush();
 var p1=proj([-9,5.4,0]),p2=proj([9,4.4,0]);if(p1)tagbox('ANIMAL CELL',p1.x,p1.y,40,'#ff9ad0',1);if(p2)tagbox('PLANT CELL',p2.x,p2.y,40,'#7dff7d',1);
 tourC(t,[{id:'wall',p:[14.5,2.6,3.3],x:1640,y:190,t:'CELL WALL',sub:'ONLY PLANTS',cl:'#9dff8a'},{id:'chl',p:[6,-1,1.5],x:1700,y:850,t:'CHLOROPLASTS',sub:'ONLY PLANTS',cl:'#7dff7d'},{id:'vac',p:[10,0,0],x:1700,y:560,t:'LARGE VACUOLE',sub:'ONLY PLANTS',cl:'#8fd0ff'}]);
 var a=fade('shape',t,.5),q1=proj([-9,-5.4,0]),q2=proj([9,-4.2,0]);if(a>0){if(q1)tagbox('ROUND + FLOPPY',q1.x,q1.y,32,'#ffd23f',a);if(q2)tagbox('FIXED + BOXY',q2.x,q2.y,32,'#ffd23f',a)}
 a=fade('both',t,.5);if(a>0)tagbox('BOTH: MEMBRANE · NUCLEUS · CYTOPLASM · MITOCHONDRIA',960,1020,32,'#ffffff',a);
 txt('07 · FACE OFF',60,70,26,'#b0b8e8','left',fade('t1',t,.6));post(t,.5)}
`;

CODE.rbc = `var RR=rng(31),FD=[];for(var i=0;i<18;i++)FD.push({x:RR()*28,y:(RR()*2-1)*2.6,z:(RR()*2-1)*2.4,ph:RR()*6.28});
function disc(c,ax,r,h){var p0=V.sub(c,V.mul(ax,h)),p1=V.add(c,V.mul(ax,h));MS(cylF(p0,p1,r,16),{base:[210,40,55],spec:.5,shin:20,edge:'rgba(90,0,10,.5)'});var d=V.mul(ax,h+.02);MS(cylF(V.add(c,V.mul(ax,h*.2)),V.add(c,d),r*.5,14),{base:[140,18,32]});MS(cylF(V.sub(c,d),V.sub(c,V.mul(ax,h*.2)),r*.5,14),{base:[140,18,32]})}
function render(t){bgc(t,31,'#1a0508','#35101a');orbit(t,18,1.5,0,.16,.4);
 MS(cylF([-16,0,0],[16,0,0],4.6,22),{base:[200,70,80],alpha:.1,dbl:true,closed:false,edge:'rgba(255,150,150,.3)'});
 for(var i=0;i<FD.length;i++){var f=FD[i],x=((f.x+t*4)%28)-14;if(Math.abs(x)<2.6&&Math.abs(f.z)<2.2)continue;disc([x,f.y,f.z],V.norm([Math.cos(f.ph+t*.8),Math.sin(f.ph+t*.8),.3]),.9,.25)}
 disc([0,0,0],V.norm([Math.sin(t*.4),.35,Math.cos(t*.4)]),2.2,.55);flush();
 tourC(t,[{id:'nucleus',p:[0,.2,0],x:1340,y:250,t:'NO NUCLEUS',sub:'= MORE ROOM FOR CARGO',cl:'#ffb0b8'},{id:'haem',p:[-1.2,.6,1],x:600,y:270,t:'HAEMOGLOBIN',sub:'= CARRIES OXYGEN',cl:'#ff8a8a'},{id:'surface',p:[1.9,.6,.2],x:1340,y:820,t:'DOUGHNUT SHAPE',sub:'= BIG SURFACE AREA',cl:'#ffd23f'}]);
 var a=fade('engine',t,.5);if(a>0&&age('nucleus',t)<0)tagbox('DELIVERY TRUCK, ENGINE REMOVED',960,980,38,'#ffd23f',a);
 a=fade('pizza',t,.5);if(a>0)tagbox('FLAT PIZZA HEATS FASTER THAN A BALL OF DOUGH',960,980,32,'#ffffff',a);
 txt('10 · RED BLOOD CELL',60,70,26,'#e8a0a8','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.plantsp = `var SR=rng(17),SO=[],WD=[];for(var i=0;i<26;i++)SO.push([(SR()*2-1)*5.5+4,-1-SR()*6,(SR()*2-1)*3,.4+SR()*.35]);for(var i=0;i<9;i++)WD.push({s:SO[i*2],k:SR()*3});
function render(t){bgc(t,17,'#08160f','#1a2a14');orbit(t,27,3,-.5,.08,-.45);
 BX([-7,2,0],[2.4,7,2.4],[110,200,110],.18,'rgba(150,255,130,.85)');
 var r=rng(6);for(var i=0;i<14;i++)sph([-7+(r()*2-1)*.8,3.3+r()*2.4-(i>9?3:0),(r()*2-1)*.8],.34,[60,190,80],1,true);
 BX([4,2.6,0],[3.4,3.2,3.2],[110,200,110],.18,'rgba(150,255,130,.85)');
 MS(cylF([4,1,0],[4,-6.5,0],.5,12),{base:[150,210,120],alpha:.45,dbl:true,closed:false,edge:'rgba(190,255,150,.7)'});
 for(var i=0;i<SO.length;i++)sph([SO[i][0],SO[i][1],SO[i][2]],SO[i][3],[120,84,52],1);
 for(var i=0;i<WD.length;i++){var w=WD[i],u=((t*.35+w.k)%1),x=w.s[0]+(4-w.s[0])*u,y=w.s[1]+(-3-w.s[1])*u;sph([x,y+Math.sin(u*3)*0,w.s[2]*(1-u)],.2,[110,190,255],.95)}
 flush();
 tourC(t,[{id:'palisade',p:[-7,2,1.3],x:620,y:230,t:'PALISADE CELL',sub:'= TALL + LEAFY',cl:'#9dff8a'},{id:'chl',p:[-7,4.4,.5],x:620,y:430,t:'LOTS OF CHLOROPLASTS',sub:'NEAR THE TOP',cl:'#7dff7d'},{id:'root',p:[4,-2.5,.5],x:1330,y:430,t:'ROOT HAIR CELL',sub:'= LONG THIN TIP',cl:'#ffd9a0'}]);
 var a=fade('roof',t,.5);if(a>0)tagbox('SOLAR PANELS ON A ROOF',560,960,34,'#ffd23f',a);
 a=fade('straw',t,.5);if(a>0)tagbox('A STRAW: HUGE SURFACE AREA → SOAKS UP WATER',1360,960,30,'#8fd0ff',a);
 txt('11 · PLANT SPECIALISTS',60,70,26,'#8fd8a0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.sperm = `function sperm(c,s,t,ph){
 sph(c,.7*s,[225,205,235],1);sph([c[0]+.5*s,c[1],c[2]],.45*s,[255,215,90],1);
 MS(cylF([c[0]-.7*s,c[1],c[2]],[c[0]-1.9*s,c[1],c[2]],.34*s,10),{base:[255,140,60]});
 for(var i=0;i<18;i++){var x=c[0]-1.9*s-i*.42*s,y=c[1]+Math.sin(i*.55-t*9+ph)*.35*s*(i/18+.3);sph([x,y,c[2]],(.2-.006*i)*s,[225,205,235],1)}}
function render(t){bgc(t,41,'#0a0a24','#1c1040');orbit(t,25,1.5,0,.05,-.25);
 sph([9,0,0],4.5,[255,240,200],.13);sph([9,0,0],3.4,[255,238,205],.95);sph([9,0,0],2.2,[255,205,80],.9);
 for(var i=0;i<6;i++){var x=-24+((t*2.6+i*5.3)%32);if(x>4)continue;sperm([x,(i%3-1)*3.2,(i%2?-3:3)],.55,t,i)}
 sperm([-1,0,0],1.3,t,0);flush();
 tourC(t,[{id:'tail',p:[-8,.2,0],x:600,y:760,t:'LONG TAIL',sub:'= PROPELLER',cl:'#cfa8ff'},{id:'mito',p:[-2.2,0,0],x:560,y:260,t:'MITOCHONDRIA',sub:'= BATTERY PACK',cl:'#ffb070'},{id:'acro',p:[-.3,.5,0],x:820,y:170,t:'ACROSOME',sub:'= CAN OPENER (ENZYMES)',cl:'#ffe08a'},{id:'huge',p:[9,3.3,0],x:1500,y:210,t:'EGG CELL (OVUM)',sub:'= HUGE',cl:'#fff0c0'},{id:'lunch',p:[9,0,0],x:1500,y:820,t:'FOOD STORE',sub:'= BABY’S PACKED LUNCH',cl:'#ffd23f'}]);
 txt('12 · THE PAIR THAT MAKES NEW LIFE',60,70,26,'#b8a8f0','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.nerve = `var NR=rng(12),DE=[];for(var i=0;i<6;i++){var a=(i/6)*2.4-1.2,e=[-14+Math.cos(a)*-.0-3.2,Math.sin(a)*4.2,(NR()*2-1)*2];DE.push({e:e,a:a})}
function render(t){bgc(t,12,'#070c22','#141a44');var ca=-.2+Math.sin(t*.2)*.3;setCam([Math.sin(ca)*30-2,3,Math.cos(ca)*30],[-2,0,0],1500,960,540);
 sph([-10,0,0],1.7,[170,120,255],.95);sph([-10.2,.2,.6],.7,[80,50,170],1);
 for(var i=0;i<DE.length;i++){var d=DE[i],S0=[-10.8,Math.sin(d.a)*.8,0],E=[-14.6,d.e[1],d.e[2]];line(S0,E,'rgba(190,150,255,.95)',4);line(E,[E[0]-1.6,E[1]+(i%2?1:-1),E[2]],'rgba(190,150,255,.8)',3);line(E,[E[0]-1.4,E[1]+(i%2?-1.1:1.1),E[2]+.5],'rgba(190,150,255,.8)',3)}
 MS(cylF([-8.3,0,0],[10,0,0],.3,10),{base:[200,190,255]});
 for(var i=0;i<9;i++)MS(cylF([-6.8+i*1.9,0,0],[-5.4+i*1.9,0,0],.62,12),{base:[255,235,190],spec:.4,shin:16});
 for(var i=0;i<5;i++){var y=(i-2)*1.1;line([10,0,0],[12.4,y,(i%2?.6:-.6)],'rgba(190,150,255,.9)',4);sph([12.5,y,(i%2?.6:-.6)],.28,[255,200,120],1)}
 flush();var px=-8+((t*4)%18),pp=proj([px,0,0]);if(pp)glow(pp.x,pp.y,130,[255,240,140],.9);
 tourC(t,[{id:'dendrites',p:[-14.2,3,0],x:640,y:240,t:'DENDRITES',sub:'= RECEIVE THE MESSAGE',cl:'#d6b8ff'},{id:'axon',p:[2,0,0],x:1100,y:760,t:'AXON',sub:'= THE LONG FIBRE',cl:'#ffe9b0'}]);
 var a=fade('wire',t,.5);if(a>0)tagbox('NERVE CELL = PHONE WIRE',960,150,44,'#4dd0ff',a);
 a=fade('muscle',t,.5);if(a>0)tagbox('MUSCLE CELL: SHORTENS TO PULL = CHANGES SHAPE',960,980,34,'#ff9ad0',a);
 txt('13 · THE MESSENGER',60,70,26,'#9fa8e8','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.micro = `function render(t){bgc(t,23,'#0a1020','#16203a');orbit(t,22,5,4,.1,-.5);
 var G=[150,155,165],K=[40,42,50];
 MS(boxF([0,.25,0],[5.4,.5,3.8]),{base:G,spec:.4});MS(cylF([-1.9,.5,0],[-1.9,6.9,0],.42,12),{base:G,spec:.4});MS(boxF([-.95,6.9,0],[2.1,.6,.8]),{base:G});
 MS(cylF([0,7.2,0],[0,4.5,0],.72,14),{base:G,spec:.4});MS(cylF([0,8.4,0],[0,7.2,0],.45,12),{base:K});
 MS(cylF([0,4.5,0],[0,4.05,0],1.05,16),{base:K});
 [[-.7,.62,.3],[0,.9,.3],[.7,.62,.3]].forEach(function(o,i){MS(cylF([o[0],4.05,0],[o[0]*.9,4.05-o[1]*1.3,0],.26,10),{base:i==1?[210,170,60]:K,spec:.5})});
 MS(boxF([0,2.25,0],[3.8,.22,3]),{base:G,spec:.3});MS(boxF([0,2.42,0],[1.9,.06,.7]),{base:[150,200,240],alpha:.8,edge:'rgba(255,255,255,.6)'});
 sph([0,.9,0],.45,[255,235,150],1,true);
 for(var i=-1;i<=1;i++)line([i*.15,1.2,0],[i*.25,4.2,0],'rgba(255,240,180,.45)',3,{add:1});
 flush();var pl=proj([0,.9,0]);if(pl)glow(pl.x,pl.y,160,[255,235,150],.45);
 tourC(t,[{id:'eyepiece',p:[0,8.2,0],x:1330,y:200,t:'EYEPIECE LENS',sub:'OFTEN ×10',cl:'#ffd23f'},{id:'objective',p:[0,3.2,0],x:1330,y:560,t:'OBJECTIVE LENS',sub:'MAY BE ×40',cl:'#4dd0ff'},{id:'slide',p:[0,2.45,0],x:640,y:760,t:'THE SLIDE',sub:'CELLS ARE HERE',cl:'#9dff8a'}]);
 var a=fade('multiply',t,.6);if(a>0){big('×10  ×  ×40  =  ×400',960,940,90,'#7dffb0',a)}
 txt('15 · THE MICROSCOPE',60,70,26,'#9fb0e8','left',fade('t1',t,.6));post(t,.55)}
`;

CODE.levels = `function dropy(id,t){var a=age(id,t);if(a<0)return null;var k=sm(a/.8);return{k:k,dy:(1-k)*9}}
function lab(id,t,x,y,s,col){var a=fade(id,t,.5),p=proj([x,y,0]);if(a>0&&p)tagbox(s,p.x,p.y,28,col,a)}
function render(t){bgc(t,25,'#0a0e1e','#1c1a3a');var ca=Math.sin(t*.25)*.28;setCam([Math.sin(ca)*27,6,Math.cos(ca)*27],[0,0,0],1500,960,540);
 var d;
 if(d=dropy('worker',t)){sph([-14,d.dy,0],1.3,[255,150,170],d.k);sph([-13.7,d.dy+.2,.8],.45,[110,80,200],d.k)}
 if(d=dropy('tissue',t))for(var i=0;i<3;i++)for(var j=0;j<3;j++)MS(boxF([-7+(i-1)*1.25,d.dy+(j-1)*1.25,0],[1.1,1.1,1.1]),{base:[255,130,150],alpha:d.k});
 if(d=dropy('organ',t)){MS(boxF([0,d.dy,0],[2.6,2.8,1.8]),{base:[210,40,55],alpha:d.k,spec:.4});MS(boxF([-1.1,d.dy+1.9,0],[1,1.2,1]),{base:[80,120,220],alpha:d.k});MS(boxF([.9,d.dy+1.9,0],[1,1.2,1]),{base:[170,30,45],alpha:d.k})}
 if(d=dropy('system',t)){var C=[[220,60,70],[90,150,230],[120,200,120]];for(var i=0;i<3;i++){MS(boxF([7+(i-1)*2.6,d.dy+(i==1?.5:0),0],[1.5,1.8,1.3]),{base:C[i],alpha:d.k});if(i<2)MS(cylF([7+(i-1)*2.6+.8,d.dy,0],[7+i*2.6-.8,d.dy,0],.22,8),{base:[255,235,190],alpha:d.k})}}
 if(d=dropy('organism',t)){var y=d.dy;MS(boxF([14,y,0],[1.5,2.4,1]),{base:[90,150,230],alpha:d.k});sph([14,y+1.9,0],.8,[255,214,170],d.k);MS(boxF([12.7,y+.1,0],[.5,2,.5]),{base:[255,214,170],alpha:d.k});MS(boxF([15.3,y+.1,0],[.5,2,.5]),{base:[255,214,170],alpha:d.k});MS(boxF([13.5,y-2.2,0],[.6,2,.6]),{base:[60,70,140],alpha:d.k});MS(boxF([14.5,y-2.2,0],[.6,2,.6]),{base:[60,70,140],alpha:d.k})}
 flush();
 lab('worker',t,-14,-3.2,'CELL = ONE WORKER','#ff9ab0');lab('tissue',t,-7,-5.6,'TISSUE = A TEAM','#ff8aa0');lab('organ',t,0,-3.2,'ORGAN = A DEPARTMENT','#ff7a80');lab('system',t,7,-5.6,'SYSTEM = DEPARTMENTS TOGETHER','#8fc0ff');lab('organism',t,14,-7.2,'ORGANISM = YOU','#ffd23f');
 txt('16 · LEVELS OF ORGANISATION',60,70,26,'#b0b8e8','left',fade('t1',t,.6));post(t,.5)}
`;

// ── assemble: 3D scenes alternate with comic/blueprint scenes ──
const C3 = (key, labels, code, o) => cine(key, labels, LIB + code, o);
const HOOK  = C3('hook', [['trillion', 'trillion'], ['stadium', 'stadium'], ['runs', 'runs'], ['boss', 'boss']], CODE.hook, { ex: 0.6, cfg: 0.22 });
const ANIM1 = C3('anim1', [['mem', 'membrane'], ['selectively', 'selectively'], ['cyt', 'cytoplasm'], ['nuc', 'nucleus']], CODE.anim1);
const ANIM2 = C3('anim2', [['mito', 'mitochondria'], ['energy', 'energy'], ['respiration', 'respiration'], ['ribo', 'ribosomes']], CODE.anim2);
const PLANT1 = C3('plant1', [['wall', 'wall'], ['guard', 'guard'], ['chl', 'chloroplasts'], ['photosynthesis', 'photosynthesis']], CODE.plant1);
const PLANT2 = C3('plant2', [['vacuole', 'vacuole'], ['sap', 'sap'], ['full', 'full'], ['turgid', 'turgid'], ['wilts', 'wilts']], CODE.plant2);
const COMPARE = C3('compare', [['wall', 'wall'], ['chl', 'chloroplasts'], ['vac', 'vacuole'], ['shape', 'shape'], ['both', 'both']], CODE.compare);
const RBC = C3('rbc', [['engine', 'engine'], ['nucleus', 'nucleus'], ['haem', 'haemoglobin'], ['surface', 'surface'], ['pizza', 'pizza']], CODE.rbc);
const PLANTSP = C3('plantsp', [['palisade', 'palisade'], ['chl', 'chloroplasts'], ['roof', 'roof'], ['root', 'root'], ['straw', 'straw']], CODE.plantsp);
const SPERM = C3('sperm', [['tail', 'tail'], ['mito', 'mitochondria'], ['acro', 'acrosome'], ['huge', 'huge'], ['lunch', 'lunch']], CODE.sperm);
const NERVE = C3('nerve', [['wire', 'wire'], ['dendrites', 'dendrites'], ['axon', 'axon'], ['muscle', 'muscle']], CODE.nerve);
const MICRO = C3('micro', [['eyepiece', 'eyepiece'], ['objective', 'objective'], ['slide', 'slide'], ['multiply', 'multiply']], CODE.micro);
const LEVELS = C3('levels', [['worker', 'worker'], ['tissue', 'tissue'], ['organ', 'organ'], ['system', 'system'], ['organism', 'organism']], CODE.levels);

const ORDER = [HOOK, S.map, S.def, ANIM1, ANIM2, PLANT1, PLANT2, COMPARE, S.exam1, S.diff, RBC, PLANTSP, SPERM, NERVE, S.recap, MICRO, S.mag1, S.mag2, LEVELS, S.traps, S.quick, S.verdict];
const TRANS = ['fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade'];

module.exports = async () => {
    const voiceSample = await prepareVoice();
    return {
        output: { title: 'cells-zimsec-biology', format: 'landscape', width: 1920, height: 1080, fps: 30, crf: 23, preset: 'medium' },
        defaults: {
            ttsEngine: 'chatterbox', voice: 'am_adam', speed: 1.0, transition: 'fade', transitionDuration: 0.3,
            // slower, calmer delivery: low exaggeration + low cfgWeight (lower = slower, more deliberate)
            chatterbox: { voiceSample, exaggeration: 0.45, cfgWeight: 0.22, temperature: 0.8 }
        },
        scenes: ORDER.map((s, i) => Object.assign(s, { transition: TRANS[i] || 'fade' })),
    };
};
