// "How to Write a Good Composition" | ZIMSEC O Level English 4005/1 | 1920x1080 landscape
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
    return +(i / 2 + 0.5).toFixed(1);
}
const scene = (bg, text, layer, tr = 'fade', ex = 0.65, cfg = 0.4) => ({
    transition: tr, captions: false,
    tts: { text, pauseAfter: .25, exaggeration: ex, cfgWeight: cfg },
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

// ── narration (one entry per scene; written to be spoken: short, funny, one analogy each) ──
const TTS = {
  hook: "Stop! Put that pen down. You read the question, you panicked, and you started writing: one day I woke up early in the morning. My friend, the examiner has met that morning a thousand times. He is tired of it!",
  promise: "Today I will show you how to plan, start, build and finish a composition. No big scary words, I promise. If you can tell your friend what happened at the borehole, you can do this.",
  game: "First, know the game. In Paper One, Section A, you choose one topic. You write three hundred and fifty to four hundred and fifty words. It is worth thirty marks, and you should spend about fifty minutes. Playing without knowing the rules is how goalkeepers score own goals!",
  kombi: "Think of your composition as a kombi ride. You are the driver. The reader is your passenger. A good driver knows the destination before starting the engine. A bad driver says, get in, we shall see! Would you board that kombi?",
  topic: "Do not marry the first topic that smiles at you. Read all of them. Then ask, which one gives me real pictures in my head? Which one do I have the vocabulary for? Pick the one you can see, not the one that sounds clever.",
  types: "Next, know what animal you are dealing with. A narrative tells a story. A descriptive paints a picture. An argumentative takes a side and defends it. A discussion weighs both sides before judging. Feed a goat like a lion and there is trouble.",
  plan: "Now plan. Five minutes only. You would not build a house by throwing bricks into the air. The plan is your foundation. Then the introduction. Then the body. And finally the conclusion, which is your roof.",
  example: "Watch me plan. Topic: a day I will never forget. My story: the day our goat ate my examination registration money. Opening: the goat is chewing. Middle: the chase. Climax: I grab half a note. Ending: what I learnt about carelessness.",
  line: "Your first line is a fishing hook. No worm, no fish! You can start with action. With speech. With a question. Or with a surprise. Listen. Spit it out, I screamed, but the goat only chewed faster. Now you want to know more, don’t you?",
  para: "Each paragraph has one job, like plates at a wedding. You do not pour the rice, the chicken, the jelly and the tea onto one plate. When the time, place, person or idea changes, start a new paragraph.",
  show: "Do not tell me you were scared. Make me feel it. Instead of, I was very scared, write, my knees knocked together and my mouth went as dry as October soil. One sentence, and the reader is sweating with you.",
  words: "Vocabulary is relish. Plain sadza every day, and people complain. So the goat did not just go. It trotted. I did not just say. I pleaded. But be careful! A big word used wrongly is like salt in your tea.",
  tense: "Here is a silent mark killer. Tense jumping. I ran to the kraal and I see the goat and it will eat. Are we in yesterday, today, or next week? Stay in the past for a past story. Your reader did not buy a ticket for time travel.",
  punct: "Full stops are the robots on your road. Ignore them and there is a crash. I chased the goat it jumped the fence my mother shouted. Three crashes! Give every idea its own stop. For speech, put the spoken words inside inverted commas.",
  end: "Now the ending. Please, do not write, and then I woke up, it was all a dream. The examiner will want to cry. End with a lesson, a feeling, or a twist. For example, I still greet that goat politely. After all, it is carrying my money.",
  proof: "Keep five minutes to proofread. Read slowly, as if you are your strictest teacher. Check spelling. Check tense. Check full stops and capital letters. Check that you answered the topic. Cancel neatly and correct.",
  time: "So here is your fifty minutes. Five to choose and plan. Forty to write. Five to proofread. Spend thirty minutes choosing a topic, and you will be writing your conclusion on the bus home!",
  turn: "Your turn. Think! Opening A. It was a nice day and I was very happy. Opening B. The headmaster was holding my shoe, and he was not smiling. Which one makes you lean forward? And why? Pause the video and decide.",
  verdict: "B wins, because your brain shouts, why does he have that shoe? Remember the kombi. Know your route. Hook the passenger. One job per paragraph. Show, do not tell. Land the ending. Now write one today. Next time: the letter that gets you full marks. Subscribe for more!"
};

const S = {};

// 1 PROMISE — paper
S.promise = comic('promise', 'WRITE IT LIKE A BOSS', { bc: THEME.accent2 }, g => {
  const step = (n, label, col) => `${card(0, 0, 520, 190, '#fff')}<circle cx="95" cy="95" r="58" fill="${col}" stroke="${THEME.ink}" stroke-width="5"/>${T(95, 118, n, 70, '#fff')}${T(330, 120, label, 64, THEME.ink)}`;
  return [
    { id: 'gr', always: true, svg: ground },
    { id: 'man', always: true, svg: stickman(260, 800, [-44, 24], [70, -64], { wave: true, wide: true }) },
    g('c1', 'plan', step(1, 'PLAN', THEME.accent), { x: 600, y: 90 }),
    g('c2', 'start', step(2, 'START', THEME.accent2), { x: 1180, y: 90 }),
    g('c3', 'build', step(3, 'BUILD', '#2c6bd5'), { x: 600, y: 330 }),
    g('c4', 'finish', step(4, 'FINISH', '#d98b00'), { x: 1180, y: 330 }),
    g('no', 'scary', `<g ${an('pulse', .9)}>${sfx(960, 640, 'NO SCARY WORDS!', -3, THEME.accent, 84, '#fff')}</g>`),
    g('bh', 'borehole', `${stickman(1570, 800, [-34, 12], [52, -34], { wide: true })}<rect x="1700" y="690" width="26" height="110" fill="#8a8f96" stroke="${THEME.ink}" stroke-width="5"/><path d="M1726 700 h50 v30" fill="none" stroke="${THEME.ink}" stroke-width="8" stroke-linecap="round"/><rect x="1750" y="770" width="46" height="30" rx="6" fill="#4a90d9" stroke="${THEME.ink}" stroke-width="4"/>${bub(1160, 690, 330, ['CAN YOU TELL IT?', 'THEN WRITE IT!'], { size: 28, tail: 1500, tdx: 70, th: 40, fill: THEME.highlight })}` , { y: -40 })
  ];
});

// 2 KNOW THE GAME — blueprint
S.game = comic('game', 'KNOW THE GAME', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const stat = (lab, val, col = THEME.bpHi) => `${dr('M0 0 H1040 V150 H0Z', 0, 1.2, 4)}${M(40, 90, lab, 36, THEME.bpLine, 'start')}${T(1000, 100, val, 66, col, 'end')}`;
  return [
    g('frame', null, bpFrame('PAPER 1 · 4005/1'), { t: .2 }),
    g('sheet', null, `${dr('M120 110 H640 V820 H120Z', 0, 2, 5)}${M(380, 175, 'SECTION A', 34, THEME.bpHi)}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => dr(`M170 ${230 + i * 52} H${i % 4 === 3 ? 450 : 590}`, .3 + i * .15, 1, 3, THEME.bpSoft)).join('')}`, { t: .5 }),
    g('s1', 'choose', stat('CHOOSE', 'ONE TOPIC'), { x: 780, y: 130 }),
    g('s2', 'hundred', stat('LENGTH', '350 – 450 WORDS'), { x: 780, y: 310 }),
    g('s3', 'thirty', stat('WORTH', '30 MARKS'), { x: 780, y: 490 }),
    g('s4', 'minutes', stat('TIME', '≈ 50 MIN'), { x: 780, y: 670 }),
    g('goal', 'goalkeepers', `<g ${an('pulse', .8)}>${sfx(380, 905, 'OWN GOAL!', -4, '#ff5a4a', 70, '#fff')}</g><circle cx="620" cy="880" r="28" fill="#fff" stroke="${THEME.ink}" stroke-width="5"/><polygon points="620,866 633,876 628,892 612,892 607,876" fill="${THEME.ink}"/>`)
  ];
});

// 4 CHOOSE THE TOPIC — paper
S.topic = comic('topic', '1 — CHOOSE WISELY', { bc: THEME.accent2 }, g => {
  const board = (x, y, txt, col) => `<g transform="translate(${x} ${y})"><rect x="-8" y="40" width="16" height="230" fill="#8b6a43" stroke="${THEME.ink}" stroke-width="4"/>${card(-230, -40, 460, 100, col)}${T(0, 20, txt, 34, '#fff')}</g>`;
  return [
    { id: 'gr', always: true, svg: ground },
    { id: 'man', always: true, svg: stickman(960, 800, [-34, 14], [44, -44], { sweat: true }) },
    g('m', 'marry', `<g ${an('bob', 1.4)}>${bub(1040, 590, 200, ['HMM…'], { size: 40, tail: 1020, tdx: -40, th: 40 })}</g>`),
    g('boards', 'read', `${board(330, 90, 'MY HERO', '#2c6bd5')}${board(960, 90, 'A DAY I NEVER FORGET', THEME.accent)}${board(1590, 90, 'SCHOOLS NEED PHONES?', THEME.accent2)}`),
    g('see', 'pictures', `<g transform="translate(110 470)"><g ${an('float', 2.6)}>${cloud(0, 0, 3, '#fff')}<circle cx="250" cy="-70" r="34" fill="${THEME.fireHi}" stroke="${THEME.ink}" stroke-width="5"/>${T(110, 20, 'I CAN SEE IT!', 36, THEME.accent2)}</g></g>`),
    g('voc', 'vocabulary', `<g transform="translate(1450 470)"><g ${an('bob', 1.2)}><rect x="0" y="0" width="300" height="200" rx="10" fill="#b5402c" stroke="${THEME.ink}" stroke-width="6"/><rect x="24" y="24" width="252" height="152" fill="#fff" stroke="${THEME.ink}" stroke-width="4"/>${T(150, 118, 'WORDS', 56, THEME.ink)}</g>${tick(330, 20, 30)}</g>`),
    g('pick', 'clever', `<g ${an('pulse', 1)}>${card(560, 330, 800, 130, THEME.highlight, 6)}${T(960, 416, 'PICK WHAT YOU CAN SEE', 62, THEME.ink)}</g>`)
  ];
});

// 5 TYPES — blueprint
S.types = comic('types', 'KNOW YOUR TYPE', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const box = (title, sub, ic) => `${dr('M0 0 H820 V250 H0Z', 0, 1.2, 4)}${ic}${T(220, 110, title, 54, THEME.bpHi, 'start')}${M(220, 175, sub, 34, THEME.bpLine, 'start')}`;
  const book = `<path d="M40 70 q60 -30 100 0 v100 q-40 -30 -100 0z M140 70 q40 -30 100 0 v100 q-60 -30 -100 0z" fill="none" stroke="${THEME.bpLine}" stroke-width="5" stroke-linejoin="round" transform="scale(.6) translate(20 90)"/>`;
  const brush = `<path d="M40 190 q10 -60 60 -90 l30 40 q-40 30 -50 70z" fill="none" stroke="${THEME.bpLine}" stroke-width="5" stroke-linejoin="round" transform="translate(12 20)"/>`;
  const flag = `<line x1="60" y1="50" x2="60" y2="210" stroke="${THEME.bpLine}" stroke-width="6"/><path d="M60 50 h100 l-20 36 l20 36 h-100z" fill="none" stroke="${THEME.bpLine}" stroke-width="5" stroke-linejoin="round"/>`;
  const scale = `<line x1="100" y1="70" x2="100" y2="200" stroke="${THEME.bpLine}" stroke-width="6"/><line x1="30" y1="90" x2="170" y2="90" stroke="${THEME.bpLine}" stroke-width="6"/><path d="M30 90 l-18 50 h36z M170 90 l-18 50 h36z" fill="none" stroke="${THEME.bpLine}" stroke-width="5" stroke-linejoin="round"/>`;
  return [
    g('frame', null, bpFrame('TYPES SHEET'), { t: .2 }),
    g('n', 'narrative', box('NARRATIVE', 'TELLS A STORY', book), { x: 70, y: 70 }),
    g('d', 'descriptive', box('DESCRIPTIVE', 'PAINTS A PICTURE', brush), { x: 990, y: 70 }),
    g('a', 'argumentative', box('ARGUMENTATIVE', 'TAKES A SIDE', flag), { x: 70, y: 350 }),
    g('ds', 'discussion', box('DISCUSSION', 'WEIGHS BOTH SIDES', scale), { x: 990, y: 350 }),
    g('goat', 'goat', `${goat(520, 840, 1.1, { chew: true })}${sfx(1130, 770, 'GOAT ≠ LION!', -3, '#ff5a4a', 76, '#fff')}${T(1130, 850, 'WRONG FOOD = TROUBLE', 34, THEME.bpLine, 'middle', FM, 'font-weight="bold"')}<path d="M700 800 q50 -30 110 -4 l-8 -24 l30 30 l-30 26 l6 -22 q-50 -18 -100 10z" fill="#c4572a" stroke="${THEME.ink}" stroke-width="3"/>`)
  ];
});

// 7 WORKED EXAMPLE — paper (four comic panels)
S.example = comic('example', 'WATCH ME PLAN', { bc: THEME.accent }, g => {
  const panel = (n, label) => `${card(0, 0, 420, 560, '#fff')}<rect x="0" y="0" width="420" height="70" rx="14" fill="${THEME.ink}"/>${T(210, 52, n + ' · ' + label, 40, '#fff')}`;
  return [
    g('top', 'topic', `${card(380, 0, 1160, 100, THEME.highlight)}${T(960, 70, 'TOPIC: A DAY I WILL NEVER FORGET', 54, THEME.ink)}`, { y: 10 }),
    g('p1', 'opening', `${panel(1, 'OPENING')}<g transform="translate(150 360)">${goat(0, 40, .9, { chew: true })}</g>${note(330, 440, -12, .8)}${sfx(210, 190, 'MUNCH MUNCH', -5, THEME.accent, 40, '#fff')}`, { x: 40, y: 200 }),
    g('p2', 'chase', `${panel(2, 'THE CHASE')}${[0, 1, 2].map(i => `<line x1="${40 + i * 14}" y1="${250 + i * 40}" x2="${150 + i * 14}" y2="${250 + i * 40}" stroke="${THEME.ink}" stroke-width="5" stroke-linecap="round"/>`).join('')}<g ${an('drift', 1.8, 0, 'center', '--dx:60px;')}>${stickman(190, 480, [-40, 20], [50, -20], { sweat: true })}</g>${goat(340, 480, .5)}${sfx(220, 150, 'RUN!', -6, '#e63946', 64, '#fff')}`, { x: 500, y: 200 }),
    g('p3', 'climax', `${panel(3, 'CLIMAX')}<g ${an('pulse', .8)}>${note(210, 300, 8, 2, true)}</g>${stickman(110, 520, [20, -50], [60, -80], { wide: true })}${sfx(250, 170, 'HALF A NOTE!', -4, THEME.accent, 44, '#fff')}`, { x: 960, y: 200 }),
    g('p4', 'ending', `${panel(4, 'ENDING')}${stickman(120, 520, [-30, 14], [34, -34], { sad: true })}${bub(170, 130, 230, ['I LEARNT:', 'DO NOT BE', 'CARELESS'], { size: 30, tail: 150, tdx: -40, th: 40, fill: THEME.highlight })}`, { x: 1420, y: 200 }),
    g('care', 'carelessness', `<g ${an('wobble', .6)}>${sfx(960, 870, 'LESSON LEARNT!', -2, THEME.accent2, 66, '#fff')}</g>`)
  ];
});

// 8 THE HOOK LINE — paper
S.line = comic('line', '3 — HOOK THEM', { bc: THEME.accent }, g => {
  const opt = (label, col) => `${card(0, 0, 560, 110, '#fff')}<rect x="0" y="0" width="22" height="110" rx="10" fill="${col}"/>${T(300, 76, label, 54, THEME.ink)}`;
  return [
    { id: 'gr', always: true, svg: `<rect x="-40" y="640" width="900" height="400" fill="#4a90d9"/><rect x="-40" y="636" width="900" height="14" fill="#2c6bd5"/>` },
    { id: 'man', always: true, svg: `<g transform="translate(0 -160)">${stickman(190, 800, [60, -40], [90, -50])}<line x1="280" y1="710" x2="560" y2="500" stroke="#8b6a43" stroke-width="7" stroke-linecap="round"/></g>` },
    g('hook', 'hook', `<line x1="560" y1="500" x2="560" y2="740" stroke="${THEME.ink}" stroke-width="3"/><path d="M560 740 q0 40 -30 40 q-24 0 -24 -26" fill="none" stroke="${THEME.ink}" stroke-width="7" stroke-linecap="round"/><g ${an('bob', 1)}>${sfx(480, 480, 'HOOK!', -6, THEME.accent, 64, '#fff')}</g>`),
    g('worm', 'worm', `<g ${an('wobble', .5)}><path d="M512 790 q14 -22 28 0 q14 22 28 0" fill="none" stroke="#e08fa0" stroke-width="9" stroke-linecap="round"/></g>${T(330, 880, 'NO WORM, NO FISH!', 36, '#fff')}`),
    g('o1', 'action', opt('ACTION', '#e63946'), { x: 1000, y: 40 }),
    g('o2', 'speech', opt('SPEECH', '#2c6bd5'), { x: 1000, y: 170 }),
    g('o3', 'question', opt('QUESTION', THEME.accent2), { x: 1000, y: 300 }),
    g('o4', 'surprise', opt('SURPRISE', '#d98b00'), { x: 1000, y: 430 }),
    g('q', 'spit', `${bub(860, 590, 1000, ['“SPIT IT OUT!” I SCREAMED,', 'BUT THE GOAT ONLY CHEWED FASTER.'], { size: 42, fill: THEME.highlight, tail: 1500, tdx: 60, th: 50 })}`, { y: 0 }),
    g('more', 'know', `<g ${an('pulse', .8)}>${sfx(1480, 900, 'HOOKED!', -4, THEME.accent2, 80, '#fff')}</g>`)
  ];
});

// 9 PARAGRAPHS — blueprint (plates)
S.para = comic('para', '4 — ONE JOB EACH', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const plate = (cx, cy, r, inner) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${THEME.bpLine}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${r * .78}" fill="none" stroke="${THEME.bpSoft}" stroke-width="3"/>${inner}`;
  const food = (cx, cy, c, r = 26) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${THEME.ink}" stroke-width="4"/>`;
  const one = (cx, label, c) => `${plate(cx, 560, 105, food(cx, 560, c, 40))}${T(cx, 735, label, 46, THEME.bpHi)}`;
  return [
    g('frame', null, bpFrame('PARAGRAPH SHEET'), { t: .2 }),
    g('wed', 'wedding', `${T(960, 170, 'PLATES AT A WEDDING', 70, THEME.bpHi)}${dr('M560 200 H1360', 0, 1.2, 4)}`),
    g('mess', 'pour', `${plate(340, 520, 190, `${food(290, 480, '#fff')}${food(390, 470, '#e0a45a')}${food(310, 570, '#ff6aa0')}${food(400, 560, '#8b5a2b')}`)}${sfx(340, 790, 'MESSY!', -5, '#ff5a4a', 80, '#fff')}${xmark(520, 350, 34)}`),
    g('t', 'time', one(760, 'TIME', '#fff')),
    g('p', 'place', one(1020, 'PLACE', '#e0a45a')),
    g('pe', 'person', one(1280, 'PERSON', '#ff6aa0')),
    g('i', 'idea', one(1540, 'IDEA', '#8b5a2b')),
    g('np', 'start', `<g ${an('pulse', .9)}>${sfx(1150, 860, 'CHANGE → NEW PARAGRAPH', -2, THEME.bpHi, 62, THEME.ink)}</g>`)
  ];
});

// 10 SHOW DON'T TELL — paper
S.show = comic('show', '5 — SHOW, DON’T TELL', { bc: THEME.accent2 }, g => [
  { id: 'gr', always: true, svg: ground },
  g('tell', 'tell', `${stickman(330, 800, [-30, 12], [30, 12])}${bub(110, 400, 440, ['I WAS VERY', 'SCARED.'], { size: 50, fill: '#e6e6e6', tail: 330, tdx: 0, th: 70 })}${xmark(580, 410, 32)}${T(330, 880, 'TELLING = BORING', 36, '#fff')}`),
  g('feel', 'feel', `<g ${an('shake', .12)}>${stickman(1100, 800, [-36, 6], [36, 6], { sweat: true, sad: true })}</g>`),
  g('kn', 'knees', `${bub(1250, 400, 560, ['MY KNEES KNOCKED', 'TOGETHER'], { size: 46, fill: '#fff', tail: 1180, tdx: -60, th: 100 })}${tick(1840, 420, 34)}<g ${an('pulse', .5)}>${sfx(1450, 640, 'KNOCK KNOCK', -7, '#e63946', 60, '#fff')}</g>`),
  g('soil', 'soil', `<path d="M600 940 q40 -60 110 -50 q60 10 80 40 M740 890 l24 -50 M820 920 l50 -30" fill="none" stroke="${THEME.ink}" stroke-width="5"/>${bub(560, 60, 880, ['…AND MY MOUTH WENT AS DRY AS', 'OCTOBER SOIL'], { size: 44, fill: '#f2d8a7' })}${tick(1480, 110, 30)}`),
  g('sw', 'sweating', `<g ${an('pulse', 1)}>${sfx(960, 300, 'NOW THE READER SWEATS TOO!', -2, THEME.accent, 56, '#fff')}</g>`)
]);

// 11 WORD POWER — blueprint
S.words = comic('words', '6 — WORD POWER', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const up = (from, tos, y) => `${dr(`M60 ${y} H360 V${y + 100} H60Z`, 0, 1, 4)}${T(210, y + 70, from, 56, THEME.bpLine)}${dr(`M390 ${y + 50} H470`, .3, .6, 6, THEME.bpHi)}${tos.map((w, i) => T(520 + i * 350, y + 70, w, 54, THEME.bpHi, 'start')).join('')}`;
  return [
    g('frame', null, bpFrame('VOCABULARY SHEET'), { t: .2 }),
    g('rel', 'relish', `<ellipse cx="260" cy="270" rx="170" ry="55" fill="none" stroke="${THEME.bpLine}" stroke-width="6"/><path d="M160 250 q100 -100 200 0z" fill="#fff" stroke="${THEME.ink}" stroke-width="4"/><path d="M340 250 q40 -20 70 10 q-30 40 -70 10z" fill="#c4572a" stroke="${THEME.ink}" stroke-width="4"/>${T(260, 390, 'PLAIN SADZA…', 44, THEME.bpLine)}${T(260, 440, 'ADD THE RELISH!', 44, THEME.bpHi)}`, { x: -40, y: -40 }),
    g('tr', 'trotted', up('WENT', ['TROTTED', 'CREPT', 'DASHED'], 0), { x: 360, y: 100 }),
    g('pl', 'pleaded', up('SAID', ['PLEADED', 'WHISPERED', 'SNAPPED'], 0), { x: 360, y: 300 }),
    g('car', 'careful', `<g ${an('pulse', .9)}>${sfx(1290, 640, 'CAREFUL!', -4, '#ffd23f', 76, THEME.ink)}</g>`),
    g('salt', 'salt', `<g transform="translate(560 640)"><path d="M0 0 h150 l-20 190 h-110z" fill="#fff" stroke="${THEME.ink}" stroke-width="6"/><rect x="0" y="60" width="150" height="50" fill="#b5402c" opacity=".7"/><path d="M150 40 q60 0 60 50 t-60 50" fill="none" stroke="${THEME.ink}" stroke-width="6"/></g><g transform="translate(1000 560)"><rect x="0" y="0" width="90" height="120" rx="12" fill="#e8eefc" stroke="${THEME.ink}" stroke-width="6"/><rect x="26" y="-34" width="38" height="40" fill="#fff" stroke="${THEME.ink}" stroke-width="5"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${22 + i * 12}" cy="${-70 - (i % 2) * 24}" r="5" fill="#fff" ${an('rise', 1.2, i * .2, 'center', '--dy:70px;--sc:1;')}/>`).join('')}</g>${T(920, 880, 'BIG WORD, WRONG PLACE = SALTY TEA', 44, THEME.bpHi)}`)
  ];
});

// 12 TENSE — paper
S.tense = comic('tense', 'SILENT MARK KILLER', { bc: '#e63946' }, g => {
  const zone = (x, label) => `<rect x="${x}" y="260" width="560" height="170" rx="14" fill="#fff" stroke="${THEME.ink}" stroke-width="5"/>${T(x + 280, 372, label, 56, THEME.ink)}`;
  return [
    { id: 'gr', always: true, svg: ground },
    g('sk', 'silent', `<g ${an('wobble', .6)}>${sfx(960, 170, '☠ TENSE JUMPING ☠', -2, '#e63946', 76, '#fff')}</g>`),
    g('z1', 'yesterday', zone(60, 'YESTERDAY'), { y: 20 }),
    g('z2', 'today', zone(680, 'TODAY'), { y: 20 }),
    g('z3', 'week', zone(1300, 'NEXT WEEK'), { y: 20 }),
    g('jmp', 'jumping', `<path d="M300 270 q330 -190 660 0 M960 270 q330 -190 640 0" fill="none" stroke="#e63946" stroke-width="8" stroke-linecap="round" ${an('flow dash', 1)}/>`, { y: 20 }),
    g('bad', 'kraal', `${bub(90, 520, 1740, ['“I RAN to the kraal and I SEE the goat and it WILL EAT.”'], { size: 48, fill: '#ffd6d6' })}${xmark(1850, 560, 28)}`, { y: 0 }),
    g('good', 'stay', `${bub(90, 690, 1740, ['“I RAN to the kraal and SAW the goat EATING.”'], { size: 48, fill: '#d6f5df' })}${tick(1850, 735, 30)}`, { y: 0 }),
    g('tk', 'ticket', `<g ${an('pulse', .9)}><g transform="rotate(-4 1500 880)">${card(1180, 840, 640, 90, THEME.highlight, 5)}${T(1500, 905, 'TICKET: TIME TRAVEL ✗', 40, THEME.ink)}</g></g>`, { y: 0 })
  ];
});

// 13 PUNCTUATION — blueprint
S.punct = comic('punct', '7 — FULL STOPS', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const light = (x, c) => `<g transform="translate(${x} 0)"><rect x="-34" y="100" width="68" height="190" rx="14" fill="#222" stroke="${THEME.bpLine}" stroke-width="5"/><circle cx="0" cy="140" r="20" fill="${c === 'r' ? '#ff4a4a' : '#552'}"/><circle cx="0" cy="195" r="20" fill="#552"/><circle cx="0" cy="250" r="20" fill="${c === 'g' ? '#3ee089' : '#255'}"/><rect x="-6" y="290" width="12" height="170" fill="${THEME.bpLine}"/></g>`;
  const car = (x, c) => `<g transform="translate(${x} 0)"><rect x="-90" y="-50" width="180" height="60" rx="14" fill="${c}" stroke="${THEME.ink}" stroke-width="5"/><rect x="-50" y="-96" width="100" height="50" rx="12" fill="#cfeeff" stroke="${THEME.ink}" stroke-width="5"/><circle cx="-52" cy="12" r="18" fill="#222" stroke="${THEME.bpLine}" stroke-width="3"/><circle cx="52" cy="12" r="18" fill="#222" stroke="${THEME.bpLine}" stroke-width="3"/></g>`;
  return [
    g('frame', null, `${bpFrame('PUNCTUATION SHEET')}${dr('M60 520 H1860', .2, 1.6, 6, THEME.bpSoft)}`, { t: .2 }),
    g('rb', 'robots', `${light(180, 'r')}${T(180, 90, 'FULL STOP', 34, THEME.bpHi)}`, { y: 40 }),
    g('cr', 'crash', `<g transform="translate(0 500)">${car(1000, '#e63946')}${car(1180, '#ffd23f')}${car(1360, '#4cc9f0')}</g>${sfx(1190, 330, 'CRASH!', -6, '#ff5a4a', 100, '#fff')}`),
    g('ch', 'chased', `${T(1000, 640, 'I chased the goat it jumped the fence my mother shouted', 38, '#ff9a8a', 'middle', FM, 'font-weight="bold"')}${xmark(1850, 630, 22)}`),
    g('th', 'three', `<g ${an('pulse', .7)}>${sfx(1580, 200, '3 CRASHES!', 5, '#ffd23f', 54, THEME.ink)}</g>`),
    g('st', 'stop', `${T(1000, 730, 'I chased the goat. It jumped the fence. My mother shouted.', 40, '#3ee089', 'middle', FM, 'font-weight="bold"')}${tick(1850, 720, 24)}`),
    g('inv', 'inverted', `${M(330, 850, 'SPEECH GOES INSIDE →', 30, THEME.bpLine)}${T(1060, 860, '“Catch it!” she cried.', 58, THEME.bpHi, 'middle', FM, 'font-weight="bold"')}`)
  ];
});

// 14 THE ENDING — paper
S.end = comic('end', '6 — LAND THE ENDING', { bc: THEME.accent }, g => {
  const opt = (label, col) => `${card(0, 0, 500, 120, '#fff')}<rect x="0" y="0" width="22" height="120" rx="10" fill="${col}"/>${T(270, 84, label, 58, THEME.ink)}`;
  return [
    { id: 'gr', always: true, svg: ground },
    g('dr', 'dream', `${cloud(150, 150, 2.3, '#fff')}${T(320, 175, 'AND THEN I WOKE UP…', 38, THEME.ink)}${T(320, 225, 'IT WAS ALL A DREAM', 38, THEME.ink)}${xmark(330, 190, 190, '#e63946')}`, { y: 10 }),
    g('cry', 'cry', `${stickman(250, 800, [-30, 14], [30, 14], { sad: true, sweat: true, ears: true })}${bub(60, 470, 380, ['NOT AGAIN…'], { size: 44, fill: '#e6e6e6', tail: 250, tdx: 0, th: 70 })}`),
    g('l', 'lesson', opt('A LESSON', THEME.accent2), { x: 580, y: 40 }),
    g('f', 'feeling', opt('A FEELING', '#2c6bd5'), { x: 580, y: 180 }),
    g('tw', 'twist', opt('A TWIST', '#d98b00'), { x: 580, y: 320 }),
    g('q', 'greet', `${bub(1110, 400, 770, ['“I STILL GREET THAT GOAT POLITELY.', 'AFTER ALL, IT IS CARRYING MY MONEY.”'], { size: 36, fill: THEME.highlight, tail: 1280, tdx: 0, th: 90 })}`),
    g('mo', 'money', `${stickman(1260, 800, [-30, 14], [60, -30], { wide: true })}${goat(1620, 800, .9)}${note(1580, 690, -12, .7)}${tick(1830, 390, 28)}`)
  ];
});

// 15 PROOFREAD — paper
S.proof = comic('proof', '7 — PROOFREAD', { bc: THEME.accent2 }, g => {
  const chk = (label, col) => `${card(0, 0, 900, 110, '#fff')}${T(50, 76, label, 52, THEME.ink, 'start')}${tick(840, 56, 30, col)}`;
  return [
    { id: 'gr', always: true, svg: ground },
    g('tch', 'strictest', `${stickman(260, 800, [-34, 12], [50, -40], { ears: false })}<g transform="translate(260 672)"><rect x="-26" y="-6" width="22" height="14" rx="4" fill="none" stroke="${THEME.ink}" stroke-width="4"/><rect x="4" y="-6" width="22" height="14" rx="4" fill="none" stroke="${THEME.ink}" stroke-width="4"/></g>${sfx(330, 560, 'STRICT!', -5, '#e63946', 64, '#fff')}`),
    g('c1', 'spelling', chk('SPELLING', THEME.accent2), { x: 700, y: 40 }),
    g('c2', 'tense', chk('TENSE', THEME.accent2), { x: 700, y: 170 }),
    g('c3', 'capital', chk('FULL STOPS + CAPITALS', THEME.accent2), { x: 700, y: 300 }),
    g('c4', 'answered', chk('DID I ANSWER THE TOPIC?', THEME.accent2), { x: 700, y: 430 }),
    g('cx', 'cancel', `${card(680, 620, 1000, 190, '#fff')}${T(760, 700, 'I chased the gaot.', 52, '#9a9a9a', 'start')}<line x1="1160" y1="680" x2="1330" y2="680" stroke="#e63946" stroke-width="7" stroke-linecap="round"/>${T(1250, 650, 'goat', 40, '#e63946')}${T(760, 770, 'NEAT CANCEL · WRITE ABOVE', 36, THEME.accent2, 'start', FM, 'font-weight="bold"')}`)
  ];
});

// 16 TIME BUDGET — blueprint
S.time = comic('time', 'YOUR 50 MINUTES', { theme: 'blue', bg: '#0f3d7a' }, g => {
  const seg = (x, w, c, label, big) => `<rect x="${x}" y="260" width="${w}" height="220" fill="${c}" stroke="${THEME.bpLine}" stroke-width="6" ${an('growx', 1.2, 0, 'left')}/>${T(x + w / 2, 390, big, 90, '#0f3d7a')}${M(x + w / 2, 530, label, 30, THEME.bpLine)}`;
  return [
    g('frame', null, `${bpFrame('TIME SHEET')}${M(960, 170, '0 ─────────── 50 MINUTES ───────────', 34, THEME.bpSoft)}`, { t: .2 }),
    g('a', 'five', seg(110, 300, THEME.bpHi, 'CHOOSE + PLAN', '5'), { y: 20 }),
    g('b', 'forty', seg(410, 1100, '#3ee089', 'WRITE', '40'), { y: 20 }),
    g('c', 'proofread', seg(1510, 300, '#4cc9f0', 'PROOFREAD', '5'), { y: 20 }),
    g('th', 'thirty', `<rect x="410" y="580" width="660" height="30" fill="#e63946" opacity=".85"/>${T(740, 680, '30 MIN LOST ON CHOOSING', 44, '#ff9a8a')}`, { y: 20 }),
    g('bus', 'bus', `<g ${an('pulse', .9)}>${sfx(960, 830, 'WRITING THE ENDING ON THE BUS HOME!', -2, THEME.bpHi, 62, THEME.ink)}</g>`)
  ];
});

// 17 YOUR TURN — paper
S.turn = comic('turn', 'YOUR TURN', { bc: '#d98b00' }, g => [
  { id: 'gr', always: true, svg: ground },
  g('a', 'opening', `${card(0, 0, 780, 330, '#fff', 6)}<rect x="0" y="0" width="780" height="80" rx="14" fill="#2c6bd5"/>${T(390, 60, 'OPENING A', 52, '#fff')}${T(390, 180, '“It was a nice day', 50, THEME.ink)}${T(390, 245, 'and I was very happy.”', 50, THEME.ink)}`, { x: 80, y: 40 }),
  g('b', 'headmaster', `${card(0, 0, 780, 330, '#fff', 6)}<rect x="0" y="0" width="780" height="80" rx="14" fill="#e63946"/>${T(390, 60, 'OPENING B', 52, '#fff')}${T(390, 160, '“The headmaster was holding', 46, THEME.ink)}${T(390, 218, 'my shoe, and he was', 46, THEME.ink)}${T(390, 276, 'not smiling.”', 46, THEME.ink)}`, { x: 1060, y: 40 }),
  g('lean', 'lean', `<g ${an('wobble', .8)}>${stickman(960, 800, [-34, 10], [38, -50], { sweat: true })}</g>${sfx(1280, 690, '? ? ?', -4, THEME.accent, 90, '#fff')}${T(960, 880, 'WHICH ONE MAKES YOU LEAN FORWARD?', 38, '#fff')}`),
  g('ps', 'pause', `<g ${an('pulse', .9)}><circle cx="960" cy="470" r="80" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="7"/><rect x="930" y="430" width="22" height="80" fill="#fff"/><rect x="970" y="430" width="22" height="80" fill="#fff"/></g>${T(960, 600, 'PAUSE. DECIDE. SAY WHY.', 46, THEME.ink)}`)
]);

// 18 VERDICT + CTA — paper
S.verdict = comic('verdict', 'B WINS!', { bc: THEME.accent }, g => [
  Object.assign(row('r1', 40, 'THE REASON', 'WHY HAS HE GOT THAT SHOE?', THEME.accent, 'wins', 0), { x: 80, t: tAt(TTS.verdict, 'wins') }),
  Object.assign(row('r2', 170, '1 · KNOW YOUR', 'ROUTE (PLAN)', THEME.accent2, 'route', 0), { x: 80, t: tAt(TTS.verdict, 'route') }),
  Object.assign(row('r3', 300, '2 · HOOK THE', 'PASSENGER', THEME.accent2, 'hook', 0), { x: 80, t: tAt(TTS.verdict, 'hook') }),
  Object.assign(row('r4', 430, '3 · ONE JOB PER', 'PARAGRAPH', THEME.accent2, 'paragraph', 0), { x: 80, t: tAt(TTS.verdict, 'paragraph') }),
  Object.assign(row('r5', 560, '4 · SHOW,', 'DON’T TELL', THEME.accent2, 'show', 0), { x: 80, t: tAt(TTS.verdict, 'show') }),
  Object.assign(row('r6', 690, '5 · LAND THE', 'ENDING', THEME.accent2, 'land', 0), { x: 80, t: tAt(TTS.verdict, 'land') }),
  g('hw', 'today', `<g ${an('pulse', 1)}>${card(0, 0, 640, 200, THEME.highlight)}${T(320, 80, 'HOMEWORK', 52, THEME.accent)}${T(320, 140, '350–450 WORDS TODAY', 34, THEME.ink)}</g>`, { x: 1180, y: 60 }),
  g('nx', 'next', `${card(0, 0, 640, 170, '#fff')}${T(320, 70, 'NEXT TIME', 44, THEME.accent2)}${T(320, 130, 'THE LETTER (SECTION B)', 36, THEME.ink)}`, { x: 1180, y: 300 }),
  g('sub', 'subscribe', `<g transform="translate(1500 640)"><g ${an('pulse', .8)}><rect x="-210" y="-48" width="420" height="96" rx="18" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="7"/>${T(0, 20, 'SUBSCRIBE', 58, '#fff')}</g></g>`)
]);

// ── cinematic scenes: CPU 3D on canvas, word-synced (see ENGINE3D helpers: mesh/flush/callout/tagbox/glow…) ──
const CODE = {};

CODE.hook = `var ST=mkStars(7,900),RR=rng(9),BK=[];
for(var i=0;i<150;i++){var s=i%9,lv=Math.floor(i/9);BK.push({x:((s%3)-1)*3.6+(RR()-.5)*.35,z:(Math.floor(s/3)-1)*2.8+(RR()-.5)*.35,y:.1+lv*.2,c:RR()<.5?[236,228,205]:[222,214,190],w:2.5+RR()*.3})}
function render(t){
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,W,H);
 var ca=-.6+t*.07;setCam([Math.sin(ca)*16,7.5+Math.sin(t*.3)*.5,Math.cos(ca)*16],[0,3.4,0],1500,960,540);
 nebula(4,t,.6);drawStars(ST,t);
 mesh(planeF([0,0,0],[36,0,0],[0,0,36],12,12),{base:[26,30,52],light:[8,20,6],amb:.7,dbl:true,bias:-200});
 var n=Math.min(150,Math.floor(6+t*9));
 for(var i=0;i<n;i++){var b=BK[i];mesh(boxF([b.x,b.y,b.z],[b.w,.18,1.8]),{base:b.c,light:[6,14,8],amb:.35,closed:true,edge:'rgba(60,50,30,.5)'})}
 flush();
 var a1=vis('stop',t,1.3);if(a1>0)big('STOP!',960,430,300,'#ff5a4a',a1);
 var a3=fade('thousand',t,.6);if(a3>0){big('1,000×',960,250,200,'#4dd0ff',a3);txt('THE SAME OPENING, READ BY ONE EXAMINER',960,320,34,'#cfeaff','center',a3)}
 var a2=fade('woke',t,.5);if(a2>0)tagbox('“ONE DAY I WOKE UP EARLY IN THE MORNING…”',960,930,40,'#ffd23f',a2);
 var a4=fade('tired',t,.5);if(a4>0)tagbox('EXAMINER: “NOT AGAIN!”',960,1020,34,'#ff6a5a',a4*(.75+.25*Math.sin(t*8)));
 txt('00 · THE HOOK',60,70,26,'#7fa8d8','left',fade('t1',t,.6));
 post(t,.6)}
`;

CODE.kombi = `var ST=mkStars(11,1100);
var LT=[-7,15,9];
function tree(x,z){mesh(cylF([x,0,z],[x,1.3,z],.16,8),{base:[90,60,36],light:LT,amb:.3,closed:true,edge:'rgba(0,0,0,.3)'});mesh(coneF([x,1.1,z],[x,3.6,z],1,10),{base:[40,120,70],light:LT,amb:.25,closed:true,edge:'rgba(0,0,0,.25)'})}
function render(t){
 ctx.fillStyle='#07102a';ctx.fillRect(0,0,W,H);
 var ca=-1.05+Math.sin(t*.22)*.4;setCam([Math.sin(ca)*10.5,3.4,Math.cos(ca)*10.5-1],[0,1.3,0],1500,960,600);
 nebula(2,t,.5);drawStars(ST,t);
 mesh(planeF([0,0,0],[60,0,0],[0,0,90],14,20),{base:[26,58,42],light:LT,amb:.8,dbl:true,bias:-300});
 mesh(planeF([0,.01,0],[3.4,0,0],[0,0,90],1,30),{base:[44,46,56],light:LT,amb:.8,dbl:true,bias:-280});
 var sp=12,gz=Math.max(15,85-t*5);
 for(var i=-9;i<10;i++){var z=((i*5-t*sp)%50+50)%50-25;mesh(boxF([0,.03,z],[.28,.02,1.8]),{base:[250,240,200],emissive:true,closed:true,bias:-250})}
 for(var i=0;i<8;i++){var z=((i*7-t*sp)%56+56)%56-28;tree(-15,z);tree(7,z+3);tree(11,z+1)}
 [-3.6,3.6].forEach(function(x){mesh(cylF([x,0,gz],[x,5.4,gz],.14,8),{base:[160,165,175],light:LT,amb:.4,closed:true})});
 mesh(boxF([0,5.2,gz],[7.8,1.5,.25]),{base:[30,140,80],light:LT,amb:.5,closed:true,edge:'rgba(255,255,255,.5)'});
 var by=Math.sin(t*9)*.025,o={light:LT,amb:.6,int:1.15,closed:true,edge:'rgba(0,0,0,.35)'};
 function B(c,s,col,x){mesh(boxF(c,s),Object.assign({base:col},o,x||{}))}
 B([0,1.05+by,0],[2.1,1.5,4.4],[244,244,240],{spec:.3,shin:30});
 B([0,.62+by,0],[2.14,.34,4.44],[214,60,60]);
 B([0,1.84+by,0],[2.0,.1,4.2],[232,232,228]);
 B([1.06,1.4+by,.2],[.04,.55,3.4],[90,170,230],{spec:.8,shin:40});B([-1.06,1.4+by,.2],[.04,.55,3.4],[90,170,230],{spec:.8,shin:40});
 B([0,1.4+by,2.21],[1.7,.6,.04],[110,185,235],{spec:.8,shin:40});
 [[-1,1.45],[1,1.45],[-1,-1.45],[1,-1.45]].forEach(function(w){mesh(cylF([w[0]*1.0-.17,.48,w[1]],[w[0]*1.0+.17,.48,w[1]],.48,14),{base:[28,28,32],light:LT,amb:.3,closed:true,edge:'rgba(255,255,255,.15)'})});
 flush();
 [-.7,.7].forEach(function(x){var p=proj([x,.75,2.3]);if(p)glow(p.x,p.y,110,[255,240,190],.45)});
 var pg=proj([0,5.2,gz]);if(pg)glow(pg.x,pg.y,160,[120,255,170],.25);
 var a=fade('driver',t,.5),p1=proj([-.5,1.95,1.0]);if(a>0&&p1)callout(p1.x,p1.y,p1.x-520,p1.y-190,'DRIVER = YOU','THE WRITER',a,'#ffd23f');
 a=fade('passenger',t,.5);var p2=proj([.5,1.95,-.8]);if(a>0&&p2)callout(p2.x,p2.y,p2.x+520,p2.y-130,'PASSENGER = READER','THE EXAMINER',a,'#4dd0ff');
 a=fade('destination',t,.5);if(a>0&&pg)callout(pg.x,pg.y,pg.x-560,pg.y+20,'DESTINATION','= YOUR ENDING',a,'#7dffb0');
 a=fade('shall',t,.5);if(a>0)tagbox('“GET IN… WE SHALL SEE!”',960,880,40,'#ff6a5a',a);
 a=fade('board',t,.5);if(a>0)tagbox('WOULD YOU BOARD THAT KOMBI?',960,980,40,'#ffd23f',a);
 txt('03 · THE KOMBI RIDE',60,70,26,'#7fa8d8','left',fade('t1',t,.6));
 post(t,.55)}
`;

CODE.plan = `var ST=mkStars(5,900),L=[10,22,12];
function roofF(y,w,d,h,o){var A=[-w/2-o,y,-d/2-o],B=[w/2+o,y,-d/2-o],C=[w/2+o,y,d/2+o],D=[-w/2-o,y,d/2+o],P=[0,y+h,0];function f(a,b){return{v:[a,b,P],n:V.norm(V.cross(V.sub(P,a),V.sub(b,a)))}}return[f(A,B),f(B,C),f(C,D),f(D,A)]}
function lay(id,t){var a=age(id,t);if(a<0)return null;var k=sm(a/.9);return{k:k,dy:(1-k)*9}}
function render(t){
 ctx.fillStyle='#050a1c';ctx.fillRect(0,0,W,H);
 var ca=-.75+t*.05;setCam([Math.sin(ca)*17,7.8,Math.cos(ca)*17],[0,1.8,0],1500,960,560);
 nebula(6,t,.7);drawStars(ST,t);
 mesh(planeF([0,-.02,0],[22,0,0],[0,0,22],10,10),{base:[24,52,40],light:L,amb:.8,dbl:true,bias:-300});
 var f=lay('found',t),ip=lay('intro',t),bd=lay('body',t),rf=lay('roof',t);
 var o={light:L,amb:.3,closed:true,edge:'rgba(0,0,0,.35)'};
 function B(c,s,col,x){mesh(boxF(c,s),Object.assign({base:col},o,x||{}))}
 if(f)B([0,.25+f.dy,0],[9.6,.5,7.4],[150,150,155],{alpha:f.k,bias:-2});
 if(bd){B([0,1.9+bd.dy,-.4],[7,2.8,4.6],[238,214,170],{alpha:bd.k});
  B([-2.1,2.2+bd.dy,1.93],[1.1,1,.06],[255,226,140],{emissive:true,alpha:bd.k});B([2.1,2.2+bd.dy,1.93],[1.1,1,.06],[255,226,140],{emissive:true,alpha:bd.k})}
 if(ip){B([0,1.6+ip.dy,2.7],[2.6,2.2,1.6],[205,170,120],{alpha:ip.k});B([0,1.35+ip.dy,3.53],[1,1.7,.06],[110,70,40],{alpha:ip.k});B([0,2.85+ip.dy,2.7],[3,.2,1.9],[200,70,60],{alpha:ip.k})}
 if(rf)mesh(roofF(3.3+rf.dy,7,4.6,2.4,.45),{base:[190,64,52],light:L,amb:.3,dbl:true,alpha:rf.k,edge:'rgba(0,0,0,.4)'});
 flush();
 var P=[['found',[4.6,.3,3.4],1400,880,'PLAN','= THE FOUNDATION','#c9ced6'],['intro',[1.3,2.2,3.4],1420,700,'INTRODUCTION','= THE FRONT DOOR','#ffd23f'],['body',[3.5,2.2,.2],1440,520,'BODY','= THE ROOMS','#4dd0ff'],['roof',[2.2,4.6,1.2],1460,330,'CONCLUSION','= THE ROOF','#ff8a7a']];
 P.forEach(function(q){var a=fade(q[0],t,.5),p=proj(q[1]);if(a>0&&p)callout(p.x,p.y,q[2],q[3],q[4],q[5],a,q[6])});
 var a=fade('roof',t,.8);if(a>0)tagbox('NO PLAN = NO HOUSE',960,1010,38,'#ffffff',a);
 txt('06 · BUILD THE HOUSE',60,70,26,'#7fa8d8','left',fade('t1',t,.6));
 post(t,.55)}
`;

// ── assemble: comic/blueprint scenes alternate with cinematic ones ──
const HOOK  = cine('hook',  [['stop', 'stop'], ['woke', 'woke'], ['thousand', 'thousand'], ['tired', 'tired']], CODE.hook, { ex: 0.85, cfg: 0.35 });
const KOMBI = cine('kombi', [['driver', 'driver'], ['passenger', 'passenger'], ['destination', 'destination'], ['shall', 'shall'], ['board', 'board']], CODE.kombi, { ex: 0.8, cfg: 0.35 });
const PLAN  = cine('plan',  [['found', 'foundation'], ['intro', 'introduction'], ['body', 'body'], ['roof', 'roof']], CODE.plan);
const ORDER = [HOOK, S.promise, S.game, KOMBI, S.topic, S.types, PLAN, S.example, S.line, S.para, S.show, S.words, S.tense, S.punct, S.end, S.proof, S.time, S.turn, S.verdict];
const TRANS = ['fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left'];

module.exports = async () => {
    const voiceSample = await prepareVoice();
    return {
        output: { title: 'how-to-write-a-good-composition', format: 'landscape', width: 1920, height: 1080, fps: 30, crf: 23, preset: 'medium' },
        defaults: {
            ttsEngine: 'chatterbox', voice: 'am_adam', speed: 1.0, transition: 'fade', transitionDuration: 0.3,
            chatterbox: { voiceSample, exaggeration: 0.65, cfgWeight: 0.4, temperature: 0.8 }
        },
        scenes: ORDER.map((s, i) => Object.assign(s, { transition: TRANS[i] || 'fade' })),
    };
};
