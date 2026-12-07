// config.gene-editing.js
// "Can We Edit Human Genes?" — APEX Video Engine config
// 13 scenes: 8 cinematic 3D set pieces (CPU-only canvas 3D, no WebGL) interleaved with 5 blueprint/comic
// explainers. Every scene is word-synced via apexframe (with time-based safety-net fallbacks).
//
// RUN: VIDEO_CONFIG=config.gene-editing.js node engine-ci.js
//
// 3D:  hook (fly through DNA) · zoom (cell → chromosomes → DNA) · CRISPR-Cas9 · base/prime editing ·
//      delivery (nanoparticles in blood) · Casgevy (sickle cells → healthy flow) · limits (gene-effect skyline) · germline
// 2D:  typo · the catch · baby KJ · price · verdict
//
// FACTS (kept hedged): Casgevy FDA-approved Dec 2023 (sickle cell), 29/31 patients free of severe pain crises
// for 12+ months, list ~$2.2M, label extended to age 2+ in July 2026. Baby KJ (CHOP/Penn, 2025): custom base
// editor for CPS1 deficiency, built in ~6 months, 3 doses, doing well, not a proven cure. He Jiankui: 2018,
// twin embryos, 3 years in prison. Germline editing for pregnancy is blocked in most countries.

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
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-family="${font}" ${extra}>${str}</text>`;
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
        const x = Math.round(rnd() * 1080 - 40), y = Math.round(rnd() * 1900 - 260), s = 1.5 + rnd() * 2.5;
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

// ── scene wrapper ───────────────────────────────────────────────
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
  html,body{width:1080px;height:1920px;overflow:hidden;${THEMES[theme]};font-family:Georgia,'Times New Roman',serif;color:${THEME.ink}}
  .badge{position:absolute;top:120px;left:50%;transform:translateX(-50%) rotate(-2deg);background:${bc};color:${bt};
    font:900 54px Impact,'Arial Black',sans-serif;padding:4px 30px;box-shadow:6px 6px 0 ${THEME.shadow};white-space:nowrap;z-index:10;opacity:0;transition:opacity .4s ease}
  .badge.on{opacity:1}
  svg#stage{position:absolute;left:40px;top:260px;width:1000px;height:1480px;overflow:visible}
  .revealgrp{opacity:0;transform:scale(.85);transform-box:fill-box;transform-origin:center;transition:opacity .45s ease,transform .45s cubic-bezier(.2,1.4,.4,1)}
  .revealgrp.on{opacity:1;transform:scale(1)}
  .revealgrp.fadeout{opacity:0 !important;transform:scale(.7) !important;pointer-events:none}
  ${CSS_ANIM}
</style></head><body>
  <div class="badge" id="badge">${badge}</div>
  <svg id="stage" viewBox="0 0 1000 1480" xmlns="http://www.w3.org/2000/svg">
    ${gh}
  </svg>
<script>${REVEAL_JS}
  wire(${JSON.stringify(rm)}, ${JSON.stringify(hm)}, ${JSON.stringify(fb)}, ${JSON.stringify(hfb)});
  window.addEventListener('apexframe', function(){ document.getElementById('badge').classList.add('on'); }, { once: true });
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}
const scene = (bg, tts, layer, transition = 'fade') => ({
    transition, tts: { text: tts, pauseAfter: .25 }, captions: false,
    layers: [{ type: 'background', color: bg }, layer]
});



// ── narration (one entry per scene) ─────────────────────────────
const TTS = {
  hook: "Your body runs on a code three billion letters long, and for the first time, we can edit it. Not in a movie. In hospitals, on real patients. So how far can this go? Can we fix people? Could we redesign them? Let's find out.",
  zoom: "Zoom into any cell in your body. Inside is a nucleus, and inside that, forty-six chromosomes. Unwind one, and you find DNA: a twisting ladder written in just four letters. A, C, G, and T. A single human cell holds about three billion of them.",
  typo: "Here's why this matters. Sickle cell disease comes from a single typo. One letter, out of three billion, is wrong in the gene for hemoglobin. That one change bends red blood cells into hard crescents that jam blood vessels and cause pain. So what if we could just fix the letter?",
  crispr: "The tool is CRISPR, borrowed from bacteria, which use it to chop up invading viruses. It has two parts. A protein called Cas9 works as scissors. A guide made of twenty RNA letters works as a GPS. The guide searches the genome, finds its exact match, and Cas9 cuts both strands. Then the cell repairs the break, and that repair is where the edit happens.",
  risks: "But scissors are blunt. The cut can land at a similar-looking spot in the wrong gene. The cell's repair can add random typos. An edit may reach only some of the cells. And doctors keep watching patients for years, because the long-term effects are still being learned.",
  base: "So researchers built gentler tools. Base editing works like a pencil with an eraser, swapping one single letter without cutting the helix. Prime editing is a search and replace, rewriting a short stretch of letters. Both are already being tested in human trials.",
  delivery: "Making the editor is the easy part. Getting it into the right cells is the real problem. The best truck we have is a lipid nanoparticle, a tiny fat bubble that carries the editor's instructions through the blood. Most of them end up in the liver, so liver diseases come first. The brain, heart, and muscle are much harder to reach.",
  kj: "And now it's getting personal. In 2025, a baby named KJ was born with a deadly liver disorder, caused by one wrong letter in a gene called CPS1. Doctors in Philadelphia built a custom base editor for him in about six months, and gave it in three doses. He is doing well. It's not a proven cure yet, and it was made for exactly one child, but it showed that a personalized edit is possible.",
  casgevy: "The first approved CRISPR medicine is Casgevy, cleared in late twenty twenty-three for sickle cell disease. Doctors take a patient's blood stem cells, edit them in a lab to switch on the body's backup hemoglobin, then give them back after chemotherapy. In the main trial, twenty-nine of thirty-one patients had no severe pain crises for a year or more. In twenty twenty-six, the FDA extended it to children as young as two.",
  cost: "Then there's the price. Casgevy lists at about two point two million dollars, and it needs chemotherapy and weeks in hospital. About three quarters of the world's sickle cell patients live in sub-Saharan Africa, where a cheap daily pill is still the standard treatment. The science is moving faster than the access.",
  limits: "So could we upgrade a person? Not with today's technology. Sickle cell comes from one wrong letter. But height, memory, or intelligence are shaped by thousands of tiny variants, each with a minuscule effect, plus the world you grow up in. We don't know most of them, and nobody knows what changing them would do.",
  germ: "There are two kinds of editing. Somatic editing changes cells in one person's body, and it stops with them. Germline editing changes an embryo, so every cell carries the change, and it passes to their children. In 2018, He Jiankui edited twin embryos in China and was sentenced to three years in prison. Today, using this on a pregnancy is blocked in most countries, and most scientists say we don't know enough to try.",
  verdict: "So, can we edit human genes? Yes, for some diseases, in some cells, at a very high price. Can we redesign humans? Not with anything close to today's science, and not legally. We've learned to fix a typo. Writing a whole new person is a different story. Subscribe for more."
};
// estimated narration time (seconds) of a word; only used as a safety-net fallback if the spoken-word trigger is missed
function E(key, word, occ) {
    const ws = TTS[key].toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
    let n = 0;
    for (let i = 0; i < ws.length; i++) if (ws[i].replace(/-/g, '') === word && ++n === (occ || 1)) return +(0.4 + i / 2.5).toFixed(1);
    throw new Error('E(): word "' + word + '" not found in TTS.' + key);
}

// ── cinematic 3D engine: pure canvas 2D, CPU only (no WebGL) ─────
const ENGINE3D = `var W=1080,H=1920,cvs=document.getElementById('c'),ctx=cvs.getContext('2d');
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
function post(t,vig){var g=ctx.createRadialGradient(540,960,480,540,960,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(vig==null?.6:vig)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!grainC)grainInit();ctx.save();ctx.globalAlpha=.06;ctx.globalCompositeOperation='overlay';var ox=Math.floor(t*24*37)%256,oy=Math.floor(t*24*91)%256;for(var x=-256;x<W;x+=256)for(var y=-256;y<H;y+=256)ctx.drawImage(grainC,x+ox,y+oy);ctx.restore()}
// ---- HUD ----
function txt(s,x,y,sz,col,al,a,font){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font=(font||'bold')+' '+sz+'px "Courier New",monospace';ctx.fillStyle=col||'#dff0ff';ctx.textAlign=al||'center';ctx.fillText(s,x,y);ctx.restore()}
function big(s,x,y,sz,col,a){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font='900 '+sz+'px Impact,"Arial Black",sans-serif';ctx.textAlign='center';ctx.shadowColor=col;ctx.shadowBlur=30;ctx.fillStyle='#fff';ctx.fillText(s,x,y);ctx.shadowBlur=0;ctx.lineWidth=3;ctx.strokeStyle=col;ctx.strokeText(s,x,y);ctx.restore()}
function hl(x0,y0,x1,y1,col,w,a,dash){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.strokeStyle=col;ctx.lineWidth=w||2;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore()}
function callout(ax,ay,tx,ty,title,sub,a,col){col=col||'#9fe0ff';a=clamp(a,0,1);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,7,0,6.283);ctx.stroke();
 ctx.font='bold 34px "Courier New",monospace';var w=Math.max(ctx.measureText(title).width,sub?ctx.measureText(sub).width*0.9:0),dir=tx<ax?-1:1;if(dir>0&&tx+w+16>1030)tx=1030-w-16;if(dir<0&&tx-w-16<50)tx=50+w+16;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(tx,ty);ctx.strokeStyle=col;ctx.stroke();hl(tx,ty,tx+dir*(w+10),ty,col,2,1);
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

// ── extra 3D helpers for biology: tubes, red blood cells, ellipsoids, DNA helix, protein blobs ──
const COMMON3D = `
function setCamU(pos,target,focal,cx,cy,up){var f=V.norm(V.sub(target,pos)),r=V.norm(V.cross(f,up||[0,1,0])),u=V.cross(r,f);cam={pos:pos,f:f,r:r,u:u,focal:focal,cx:cx,cy:cy}}
function sphereF(c,r,lat,lon,jit,seed){lat=lat||10;lon=lon||16;var R=rng(seed||1),J=[];for(var i=0;i<=lat;i++){J.push([]);for(var j=0;j<=lon;j++)J[i].push(j===lon?J[i][0]:(1+(jit||0)*(R()-.5)))}
 function P(i,j){var th=Math.PI*i/lat,ph=2*Math.PI*j/lon,rr=r*J[i][j];return[c[0]+rr*Math.sin(th)*Math.cos(ph),c[1]+rr*Math.cos(th),c[2]+rr*Math.sin(th)*Math.sin(ph)]}
 var F=[];for(var i=0;i<lat;i++)for(var j=0;j<lon;j++){var v=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)],cen=V.mul(V.add(V.add(v[0],v[1]),V.add(v[2],v[3])),.25);F.push({v:v,n:V.norm(V.sub(cen,c))})}return F}
function ellF(c,ax,lat,lon,jit,seed){var F=sphereF(c,1,lat,lon,jit,seed);for(var i=0;i<F.length;i++){var f=F[i];for(var j=0;j<f.v.length;j++){var d=V.sub(f.v[j],c);f.v[j]=[c[0]+d[0]*ax[0],c[1]+d[1]*ax[1],c[2]+d[2]*ax[2]]}f.n=V.norm([f.n[0]/ax[0],f.n[1]/ax[1],f.n[2]/ax[2]])}return F}
function tubeF(P,rad,sides){sides=sides||6;var n=P.length,F=[],rings=[],T0=V.norm(V.sub(P[1],P[0])),e1=basis(T0)[0],e2;
 for(var i=0;i<n;i++){var T=V.norm(V.sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]));e1=V.norm(V.sub(e1,V.mul(T,V.dot(e1,T))));e2=V.cross(T,e1);
  var r=typeof rad==='function'?rad(i/(n-1)):rad,ring=[];for(var j=0;j<sides;j++){var a=2*Math.PI*j/sides,nn=V.add(V.mul(e1,Math.cos(a)),V.mul(e2,Math.sin(a)));ring.push({p:V.add(P[i],V.mul(nn,r)),n:nn})}rings.push(ring)}
 for(var i=0;i<n-1;i++)for(var j=0;j<sides;j++){var k=(j+1)%sides,A=rings[i][j],B=rings[i][k],C=rings[i+1][k],D=rings[i+1][j];F.push({v:[A.p,B.p,C.p,D.p],n:V.norm(V.add(A.n,B.n))})}return F}
// biconcave red blood cell (Evans-Fung profile), rotated by rx,rz
function rbcF(c,R,rx,rz,seg){seg=seg||10;var rings=4,F=[],cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
 function Y(rho){return .5*R*Math.sqrt(Math.max(0,1-rho*rho))*(.207+2.003*rho*rho-1.123*rho*rho*rho*rho)}
 function T(x,y,z){var y1=y*cx-z*sx,z1=y*sx+z*cx,x2=x*cz-y1*sz,y2=x*sz+y1*cz;return[c[0]+x2,c[1]+y2,c[2]+z1]}
 for(var s=-1;s<=1;s+=2)for(var k=0;k<rings;k++)for(var j=0;j<seg;j++){var r0=k/rings,r1=(k+1)/rings,a0=2*Math.PI*j/seg,a1=2*Math.PI*(j+1)/seg;
  var v=[T(R*r0*Math.cos(a0),s*Y(r0),R*r0*Math.sin(a0)),T(R*r1*Math.cos(a0),s*Y(r1),R*r1*Math.sin(a0)),T(R*r1*Math.cos(a1),s*Y(r1),R*r1*Math.sin(a1)),T(R*r0*Math.cos(a1),s*Y(r0),R*r0*Math.sin(a1))];
  var n=V.norm(V.cross(V.sub(v[1],v[0]),V.sub(v[3],v[0])));var up=V.sub(T(0,1,0),T(0,0,0));if(V.dot(n,up)*s<0)n=V.mul(n,-1);F.push({v:v,n:n})}return F}
function glowLine(a,b,col,w,o){o=o||{};line(a,b,rgba(col,.22*(o.a||1)),w*5,{add:1,bias:o.bias});line(a,b,rgba(col,.55*(o.a||1)),w*2.2,{add:1,bias:o.bias});line(a,b,rgba([255,255,255],.95*(o.a||1)),w,{add:1,bias:o.bias})}
function sp3(p){return proj(p)}
// ---- DNA helix (axis = y) ----
var BC={A:[70,215,120],T:[255,85,85],C:[70,165,255],G:[255,195,50]},COMP={A:'T',T:'A',C:'G',G:'C'};
function mkSeq(seed,n){var r=rng(seed),a='ACGT',s=[];for(var i=0;i<n;i++)s.push(a.charAt(Math.floor(r()*4)));return s}
function hpos(o,i,s){var n=o.n,sp=o.len/n,a=(o.rot||0)+i*(o.tw||.62)+(s?Math.PI:0),R=o.R*(1+(o.open?o.open(i):0)*.7),y=(i-n/2)*sp,g=0;
 if(o.gap){g=(i<=o.gap.i?1:-1)*o.gap.d*.5}return[o.c[0]+R*Math.cos(a)+(o.gap&&o.gap.sx?(i<=o.gap.i?1:-1)*o.gap.sx*g:0),o.c[1]+y+g,o.c[2]+R*Math.sin(a)]}
function helix(o){var n=o.n,i0=Math.max(0,Math.floor(o.i0==null?0:o.i0)),i1=Math.min(n,Math.ceil(o.i1==null?n:o.i1)),L=o.light||[8,12,14],al=o.alpha==null?1:o.alpha;
 for(var s=0;s<2;s++){var segs=[[]],last=null;for(var i=i0;i<=i1;i+=.5){var p=hpos(o,i,s),cur=segs[segs.length-1];if(o.gap&&last!==null&&((last<=o.gap.i)!==(i<=o.gap.i)))segs.push(cur=[]);else if(cur.length>=17){var lp=cur[cur.length-1];segs.push(cur=[lp])}cur.push(p);last=i}
  for(var q=0;q<segs.length;q++)if(segs[q].length>1){var a2=o.alf?o.alf(segs[q][0][1]):al;mesh(tubeF(segs[q],o.bbR||.13,5),{base:s?(o.bb2||[170,120,255]):(o.bb1||[120,180,255]),light:L,amb:.3,spec:.5,shin:22,closed:true,alpha:a2})}}
 for(var i=i0;i<=i1;i++){var pA=hpos(o,i,0),pB=hpos(o,i,1),m=V.mul(V.add(pA,pB),.5),b=o.seq[i%o.seq.length],c1=BC[b],c2=BC[COMP[b]],em=false,rr=o.rungR||.07,a3=o.alf?o.alf(pA[1]):al,ov=o.ov?o.ov(i):null;
  if(ov){c1=ov.a||c1;c2=ov.b||c2;em=!!ov.em;if(ov.al!=null)a3*=ov.al}
  if(a3<=.02)continue;
  mesh(cylF(pA,m,rr,5),{base:c1,light:L,amb:.35,spec:.3,shin:18,closed:true,emissive:em,alpha:a3});mesh(cylF(m,pB,rr,5),{base:c2,light:L,amb:.35,spec:.3,shin:18,closed:true,emissive:em,alpha:a3})}}
// ---- protein blob (two lobes) ----
function blob(p,k,col,al,spread,seed){spread=spread||0;mesh(sphereF(V.add(p,[0,.75*k+spread,0]),1.7*k,11,18,.14,seed||3),{base:col,light:[6,12,14],amb:.25,spec:.6,shin:14,closed:true,alpha:al});
 mesh(sphereF(V.add(p,[.3*k,-.85*k-spread,.2*k]),1.4*k,11,18,.14,(seed||3)+5),{base:[col[0]*.78,col[1]*.78,col[2]*1.0],light:[6,12,14],amb:.25,spec:.6,shin:14,closed:true,alpha:al})}
function tagc(s,x,y,sz,col,a){tagbox(s,x,y,sz,col,a)}
function cnum(n){var s=String(Math.floor(n)),o='';for(var i=0;i<s.length;i++){if(i>0&&(s.length-i)%3===0)o+=',';o+=s.charAt(i)}return o}
function flash(x,y,t0,t,col){var a=t-t0;if(a<0||a>.7)return;glow(x,y,900,col||[200,230,255],(1-a/.7)*.85)}
`;

// ── cinematic 3D scene code (word-synced via apexframe) ─────────
const CODE = {};

// 0 HOOK — fly through a giant DNA helix
CODE.hook = `var LABELS=[{id:'t1',t:.3},{id:'cnt',w:'three',t:${E('hook','three')}},{id:'edit',w:'edit',t:${E('hook','edit')}},{id:'pat',w:'patients',t:${E('hook','patients')}},{id:'fix',w:'fix',t:${E('hook','fix')}},{id:'red',w:'redesign',t:${E('hook','redesign')}}];
var SEQ=mkSeq(7,420),EI=-1;
function render(t){
 ctx.fillStyle='#02040c';ctx.fillRect(0,0,W,H);nebula(31,t,.9);
 var yc=-62+t*4.2+Math.sin(t*.7)*.4,sp=.5,n=420,rot=t*.35;
 setCamU([Math.cos(t*.22)*7.5,yc,Math.sin(t*.22)*7.5],[0,yc+15,0],1100,540,900,[0,1,0]);
 glow(540,700,520,[60,120,255],.22);
 var camI=yc/sp+n/2;
 if(rev.edit!==undefined&&EI<0)EI=Math.floor(camI)+22;
 var H0={n:n,len:210,R:2.6,c:[0,0,0],rot:rot,seq:SEQ,i0:camI-1,i1:camI+78,alf:function(y){return clamp((y-yc+1)/3,0,1)*clamp(1.1-(y-yc)/38,0,1)},bbR:.15,rungR:.075,
  ov:function(i){if(EI>0&&Math.abs(i-EI)<=1){var k=.5+.5*Math.sin(t*10);return{a:[255,230,120],b:[255,160,60],em:true}}return null}};
 helix(H0);flush();
 if(EI>0){var q=proj(hpos(H0,EI,0));if(q)glow(q.x,q.y,160,[255,215,100],.6+.3*Math.sin(t*10))}
 var fc=fade('cnt',t,.6);if(fc>0){var v=3000000000*sm(age('cnt',t)/3.2);big(cnum(v),540,330,86,'#4dd0ff',fc);txt('LETTERS IN YOUR DNA',540,392,34,'#cfeaff','center',fc)}
 txt('00 · THE QUESTION',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var a1=vis('edit',t,5);if(a1>0)tagc('WE CAN NOW EDIT IT',540,1460,34,'#ffd23f',a1);
 var a2=vis('pat',t,3.6);if(a2>0)tagc('REAL PATIENTS · REAL HOSPITALS',540,1460,30,'#7fe0a0',a2);
 var a3=fade('fix',t,.5);if(a3>0&&rev.red===undefined)tagc('CAN WE FIX PEOPLE?',540,1460,34,'#4dd0ff',a3);
 var a4=fade('red',t,.5);if(a4>0)tagc('COULD WE REDESIGN THEM?',540,1460,34,'#ff5a4a',a4*(.75+.25*Math.sin(t*8)));
 post(t,.6)}
`;

// 1 ZOOM — cell -> nucleus/chromosomes -> DNA
CODE.zoom = `var LABELS=[{id:'t1',t:.3},{id:'nuc',w:'nucleus',t:${E('zoom','nucleus')}},{id:'chr',w:'chromosomes',t:${E('zoom','chromosomes')}},{id:'unw',w:'unwind',t:${E('zoom','unwind')}},{id:'dna',w:'dna',t:${E('zoom','dna')}},{id:'let',w:'letters',t:${E('zoom','letters')}},{id:'bil',w:'three',t:${E('zoom','three')}}];
var ORG=[],CH=[],SEQ=mkSeq(11,80),RR=rng(4);
for(var i=0;i<10;i++){var a=RR()*6.28,b=Math.acos(2*RR()-1),d=3.8+RR()*1.6;ORG.push({p:[d*Math.sin(b)*Math.cos(a),d*Math.cos(b),d*Math.sin(b)*Math.sin(a)],s:[.9+RR()*.4,.4+RR()*.2,.4],i:i})}
for(var i=0;i<46;i++){var a=RR()*6.28,b=Math.acos(2*RR()-1),d=Math.pow(RR(),.6)*3.9;CH.push({p:[d*Math.sin(b)*Math.cos(a),d*Math.cos(b),d*Math.sin(b)*Math.sin(a)],r:[RR()*3,RR()*3,RR()*3],i:i})}
function xchrom(c,sc,rt,col,al){var L=[[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0]];var ca=Math.cos(rt[0]),sa=Math.sin(rt[0]),cb=Math.cos(rt[1]),sb=Math.sin(rt[1]);
 for(var k=0;k<2;k++){var pts=[];for(var s=-1;s<=1.001;s+=.25){var x=(k?1:-1)*s*.7*sc,y=s*1.1*sc+Math.sin(s*3)*.12*sc*(k?1:-1),z=0;var x1=x*ca-z*sa,z1=x*sa+z*ca,y1=y*cb-z1*sb,z2=y*sb+z1*cb;pts.push([c[0]+x1,c[1]+y1,c[2]+z2])}
  mesh(tubeF(pts,function(u){return sc*(.22-.1*Math.exp(-Math.pow((u-.5)*5,2)))*1.0+.06*sc},6),{base:col,light:[6,10,12],amb:.3,spec:.5,shin:20,closed:true,alpha:al})}}
function render(t){
 ctx.fillStyle='#02030a';ctx.fillRect(0,0,W,H);nebula(5,t,.7);
 var st=rev.dna!==undefined?2:rev.nuc!==undefined?1:0;
 if(st===0){var ca=t*.35,d=17-5*sm(t/7);setCamU([Math.sin(ca)*d,3,Math.cos(ca)*d],[0,0,0],1250,540,860,[0,1,0]);
  mesh(sphereF([0,0,0],7,12,22,.04,2),{base:[110,200,255],light:[10,14,16],amb:.4,spec:.9,shin:16,alpha:.2,dbl:true,edge:'rgba(160,220,255,.25)'});
  mesh(sphereF([0,0,0],2.7,12,20,.1,6),{base:[110,80,220],light:[10,14,16],amb:.3,spec:.7,shin:20,closed:true,alpha:.92});
  mesh(sphereF([.6,.3,1.5],1,8,12,.1,9),{base:[255,210,120],light:[10,14,16],amb:.4,closed:true,alpha:.95});
  for(var i=0;i<ORG.length;i++){var o=ORG[i];mesh(ellF(o.p,o.s,7,12,.06,o.i+2),{base:[255,150,70],light:[10,14,16],amb:.3,spec:.6,shin:14,closed:true,alpha:.95})}
  txt('01 · A HUMAN CELL',60,200,26,'#7fa8d8','left',fade('t1',t,.6));tagc('ABOUT 37 TRILLION IN YOUR BODY',540,1500,26,'#9fe0ff',fade('t1',t,.8));
 }else if(st===1){var a1=age('nuc',t),ca=a1*.3,d=12-5*sm(a1/6);setCamU([Math.sin(ca)*d,2,Math.cos(ca)*d],[0,0,0],1300,540,860,[0,1,0]);
  mesh(sphereF([0,0,0],4.8,10,18,.03,2),{base:[110,80,220],light:[10,14,16],amb:.4,alpha:.14,dbl:true,edge:'rgba(170,150,255,.3)'});
  var un=age('unw',t);
  for(var i=0;i<CH.length;i++){var c=CH[i],hot=i===7,pc=c.p,sc=.75,col=i%2?[255,110,190]:[90,170,255];
   if(hot&&un>=0){var u=sm(un/1.6);pc=V.lerp(c.p,[0,0,1.5],u);sc=.75+u*1.5;col=mixc(col,[255,215,90],u)}
   xchrom(pc,sc,[c.r[0]+t*.2,c.r[1]],col,hot&&un>=0?1:.9)}
  txt('02 · THE NUCLEUS',60,200,26,'#7fa8d8','left',fade('nuc',t,.6));var ac=fade('chr',t,.5);if(ac>0)tagc('46 CHROMOSOMES',540,1500,34,'#ff9bd0',ac);
  var au=fade('unw',t,.5);if(au>0)tagc('UNWIND ONE...',540,1560,28,'#ffd23f',au);
 }else{var a2=age('dna',t),d=15-4*sm(a2/8);setCamU([Math.sin(a2*.25)*d*.6,.5,Math.cos(a2*.25)*d],[0,0,0],1750,540,860,[0,1,0]);
  var HH={n:30,len:15,R:1.35,c:[0,0,0],rot:t*.5,seq:SEQ,bbR:.17,rungR:.1,alpha:1};helix(HH);flush();
  for(var i=2;i<30;i+=3){var p=hpos(HH,i,0),q=proj(V.add(p,[Math.cos(HH.rot+i*.62)*.6,0,Math.sin(HH.rot+i*.62)*.6]));if(q){var b=SEQ[i%SEQ.length];ctx.save();ctx.font='bold '+Math.round(46*clamp(cam.focal*.016/q.z*3,.5,1.6))+'px Impact,Arial Black,sans-serif';ctx.fillStyle=rgba(BC[b]);ctx.textAlign='center';ctx.shadowColor=rgba(BC[b]);ctx.shadowBlur=14;ctx.globalAlpha=fade('let',t,.6)*.95;ctx.fillText(b,q.x,q.y);ctx.restore()}}
  txt('03 · DNA',60,200,26,'#7fa8d8','left',fade('dna',t,.6));
  var al=fade('let',t,.5);if(al>0)big('A  C  G  T',540,1400,120,'#4dd0ff',al);
  var ab=fade('bil',t,.5);if(ab>0){big('3,000,000,000',540,1530,72,'#ffd23f',ab);}
 }
 var fa=age('nuc',t);if(fa>=0)flash(540,860,rev.nuc,t);if(rev.dna!==undefined)flash(540,860,rev.dna,t);
 post(t,.62)}
`;

// 3 CRISPR — Cas9 scans, matches, cuts, repair
CODE.crispr = `var LABELS=[{id:'t1',t:.3},{id:'bac',w:'bacteria',t:${E('crispr','bacteria')}},{id:'sci',w:'scissors',t:${E('crispr','scissors')}},{id:'gui',w:'guide',t:${E('crispr','guide')}},{id:'scan',w:'searches',t:${E('crispr','searches')}},{id:'mat',w:'match',t:${E('crispr','match')}},{id:'cut',w:'cuts',t:${E('crispr','cuts')}},{id:'rep',w:'repairs',t:${E('crispr','repairs')}}];
var SEQ=mkSeq(21,60),TI=14,N=34,LEN=17;
function ty(i){return (i-N/2)*(LEN/N)}
function render(t){
 ctx.fillStyle='#030610';ctx.fillRect(0,0,W,H);nebula(9,t,.8);
 var ca=Math.sin(t*.22)*.5,cyc=.6;setCamU([Math.sin(ca)*19,cyc+1.5,Math.cos(ca)*19],[0,cyc-.5,0],1450,540,880,[0,1,0]);
 var as=age('scan',t),am=age('mat',t),ac=age('cut',t),ar=age('rep',t),TY=ty(TI);
 var y,x=3.6,z=0;
 if(as<0){y=6.2+Math.sin(t*1.6)*.25}else{y=lerp(6.2,TY+.3,sm(as/2.4));x=3.6*(1-sm((as-1.4)/1.2))}
 if(am>=0){y=TY+.3;x=0}
 var open=ac>=0?sm(ac/.5)*(1-sm((ar<0?0:ar)/1.4)):0,gap=open*1.0;
 var scanF=as>=0&&am<0;
 var HX={n:N,len:LEN,R:1.05,c:[0,0,0],rot:.4+t*.12,seq:SEQ,bbR:.13,rungR:.07,gap:ac>=0&&gap>.01?{i:TI,d:gap}:null,
  open:function(i){return(am>=0&&ac<0&&Math.abs(i-TI)<=3)?sm(am/.8)*.35:0},
  ov:function(i){var yy=ty(i);if(scanF&&Math.abs(yy-y)<1.3&&(i%2===0))return{a:[255,255,220],b:[255,230,150],em:true};
   if(am>=0&&ar<0&&Math.abs(i-TI)<=2)return{a:[255,215,80],b:[255,150,40],em:true};
   if(ar>=0&&Math.abs(i-TI)<=1)return{a:[255,90,220],b:[90,255,230],em:true};return null}};
 helix(HX);
 var cs=1.35,spread=ac>=0?sm(ac/.5)*.9*(1-sm(Math.max(0,ar)/1.2)):0;
 blob([x,y,z],cs,[150,100,255],.4,spread,3);
 var gp=[];for(var k=0;k<=18;k++){var u=k/18;gp.push([x*.9+Math.cos(u*9)*.28,y-1.4+u*2.8,Math.sin(u*9)*.28])}
 mesh(tubeF(gp,.07,5),{base:[255,150,40],light:[6,12,14],emissive:true,closed:true,alpha:.95});
 flush();
 var q=proj([x,y,z]);
 if(q)glow(q.x,q.y,170,[160,110,255],.28);
 if(am>=0&&am<1.2){var p2=proj([0,TY,0]);if(p2)glow(p2.x,p2.y,300*(1-am/1.2)+60,[255,220,100],.7)}
 if(ac>=0&&ac<1.0){var p3=proj([0,TY,0]);if(p3){glow(p3.x,p3.y,360*(1-ac)+80,[255,255,255],.85);for(var s=0;s<10;s++){var a=s*.628+ac*2;hl(p3.x,p3.y,p3.x+Math.cos(a)*(40+ac*220),p3.y+Math.sin(a)*(40+ac*220),'#fff3b0',3,1-ac)}}}
 txt('04 · CRISPR-CAS9',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var b1=vis('bac',t,3.4);if(b1>0)tagc('BORROWED FROM BACTERIA',540,1480,30,'#7fe0a0',b1);
 if(q){var a1=vis('sci',t,3.6);if(a1>0)callout(q.x,q.y+40,q.x-130,q.y+330,'Cas9 = SCISSORS','PROTEIN THAT CUTS DNA',a1,'#c4a8ff');
  var a2=vis('gui',t,3.6);if(a2>0)callout(q.x-20,q.y+70,q.x-130,q.y+560,'GUIDE RNA = GPS','20 LETTERS · FINDS THE TARGET',a2,'#ffb060')}
 var a3=vis('scan',t,2.2);if(a3>0)tagc('SEARCHING 3 BILLION LETTERS...',540,1480,28,'#9fe0ff',a3);
 var a4=vis('mat',t,3);if(a4>0)tagc('EXACT MATCH FOUND',540,1480,34,'#ffd23f',a4);
 var a5=vis('cut',t,3);if(a5>0)tagc('DOUBLE-STRAND CUT',540,1480,34,'#ff5a4a',a5);
 var a6=fade('rep',t,.6);if(a6>0)tagc('CELL REPAIRS THE BREAK = THE EDIT',540,1480,28,'#7fe0a0',a6);
 post(t,.6)}
`;

// 5 BASE + PRIME EDITING — one letter swapped, no cut; then search & replace
CODE.base = `var LABELS=[{id:'t1',t:.3},{id:'blunt',w:'gentler',t:${E('base','gentler')}},{id:'pen',w:'pencil',t:${E('base','pencil')}},{id:'swap',w:'swapping',t:${E('base','swapping')}},{id:'prime',w:'prime',t:${E('base','prime')}},{id:'srch',w:'search',t:${E('base','search')}},{id:'rep',w:'replace',t:${E('base','replace')}},{id:'tri',w:'trials',t:${E('base','trials')}}];
var SEQ=mkSeq(33,60),N=40,LEN=20,BI=15,PI=27;
function ty(i){return (i-N/2)*(LEN/N)}
function render(t){
 ctx.fillStyle='#030610';ctx.fillRect(0,0,W,H);nebula(14,t,.8);
 var ap=age('prime',t),ca=Math.sin(t*.2)*.45,cyc=lerp(ty(BI),ty(PI),ap<0?0:sm(ap/1.4));
 setCamU([Math.sin(ca)*14,cyc+1,Math.cos(ca)*14],[0,cyc,0],1500,540,880,[0,1,0]);
 var asw=age('swap',t),arp=age('rep',t),as2=age('srch',t);
 var HX={n:N,len:LEN,R:1.05,c:[0,0,0],rot:.5+t*.1,seq:SEQ,bbR:.13,rungR:.075,
  ov:function(i){
   if(i===BI){if(asw>=0){var u=sm(asw/1.2);return{a:mixc(BC.A,BC.G,u),b:mixc(BC.T,BC.C,sm((asw-1.2)/1.2)),em:u>.1&&u<.98}}return{a:BC.A,b:BC.T}}
   if(i>=PI-2&&i<=PI+2){var k=i-(PI-2),old=[BC.T,BC.G,BC.A,BC.C,BC.T][k],nw=[[255,90,220],[90,255,230],[255,160,60],[190,255,90],[120,120,255]][k];
    if(arp>=0)return{a:mixc(old,nw,sm((arp-k*.15)/.8)),b:mixc(old,nw,sm((arp-k*.15)/.8)),em:arp<2.4};
    if(as2>=0)return{a:[255,245,200],b:[255,215,110],em:true}}return null}};
 helix(HX);
 var bx=ap<0?2.6:0;
 if(ap<0){var y=ty(BI),x=penX(t);
  blob([x,y,0],.75,[255,150,90],.42,0,4);
  if(age('pen',t)>=0){var tip=[x*.35,y,.2],bse=[x+1.4,y+.6,.4],pen=coneF(bse,tip,.12,6);mesh(pen,{base:[255,200,60],light:[6,12,14],amb:.35,closed:true});mesh(cylF(bse,V.add(bse,[1.2,.5,.3]),.12,6),{base:[255,120,60],light:[6,12,14],amb:.35,closed:true})}}
 else{var y=ty(PI);blob([2.4*(1-sm(ap/1.2)),y,0],.8,[90,190,255],.4,0,6);
  if(as2>=0){var tp=[];for(var k=0;k<=14;k++){var u=k/14;tp.push([1.4+Math.cos(u*7)*.25,y-1.6+u*3.2,Math.sin(u*7)*.25])}mesh(tubeF(tp,.07,5),{base:[255,215,120],light:[6,12,14],emissive:true,closed:true})}}
 flush();
 if(asw>=0&&asw<1.6){var pb=proj(hpos(HX,BI,0));if(pb)glow(pb.x,pb.y,260*(1-asw/1.6)+60,[255,215,90],.8)}
 if(arp>=0&&arp<1.8){var pq=proj(hpos(HX,PI,0));if(pq)glow(pq.x,pq.y,280*(1-arp/1.8)+80,[255,120,230],.7)}
 txt('05 · GENTLER EDITORS',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var a0=vis('blunt',t,4);if(a0>0)tagc('CUTTING IS BLUNT',540,1480,32,'#ff5a4a',a0);
 var a1=vis('pen',t,4.5);if(a1>0&&rev.swap===undefined||(a1>0&&age('swap',t)<0))tagc('BASE EDITOR: PENCIL + ERASER',540,1480,28,'#ffb060',fade('pen',t,.5));
 var a2=fade('swap',t,.5);if(a2>0&&rev.prime===undefined)tagc('ONE LETTER SWAPPED · NO CUT',540,1480,28,'#ffd23f',a2);
 var a3=fade('prime',t,.5);if(a3>0&&rev.srch===undefined)tagc('PRIME EDITOR: WORD PROCESSOR',540,1480,28,'#4dd0ff',a3);
 var a4=fade('srch',t,.5);if(a4>0&&rev.rep===undefined)tagc('SEARCH...',540,1480,32,'#ffe9a0',a4);
 var a5=fade('rep',t,.5);if(a5>0&&rev.tri===undefined)tagc('...AND REPLACE',540,1480,32,'#ff9bf0',a5);
 var a6=fade('tri',t,.5);if(a6>0)tagc('BOTH ARE IN HUMAN TRIALS',540,1480,32,'#7fe0a0',a6);
 var pp=proj(hpos(HX,BI,0));var l1=vis('swap',t,4);if(l1>0&&pp&&rev.prime===undefined)callout(pp.x,pp.y,pp.x+200,pp.y-260,'A  >  G','ONE LETTER, NO BREAK',l1,'#ffd23f');
 post(t,.6)}
function penX(t){var a=age('pen',t);return a<0?3.4+Math.sin(t*1.5)*.2:3.4-2.2*sm(a/1.3)}
`;

// 6 DELIVERY — lipid nanoparticles through the blood to the liver
CODE.delivery = `var LABELS=[{id:'t1',t:.3},{id:'tru',w:'truck',t:${E('delivery','truck')}},{id:'np',w:'nanoparticle',t:${E('delivery','nanoparticle')}},{id:'blo',w:'blood',t:${E('delivery','blood')}},{id:'liv',w:'liver',t:${E('delivery','liver')}},{id:'bra',w:'brain',t:${E('delivery','brain')}}];
var RR=rng(13),RB=[],LN=[],CELLS=[];
for(var i=0;i<46;i++){var a=RR()*6.28,d=Math.sqrt(RR())*2.5;RB.push({x:Math.cos(a)*d,y:Math.sin(a)*d,z:RR()*70,sp:5+RR()*1.5,r:.5+RR()*.12,p:RR()*6,q:RR()*6})}
for(var i=0;i<16;i++){var a=RR()*6.28,d=Math.sqrt(RR())*2.2;LN.push({x:Math.cos(a)*d,y:Math.sin(a)*d,z:RR()*70,sp:5.5})}
for(var i=0;i<7;i++)for(var j=0;j<9;j++)CELLS.push({x:(i-3)*2.3+(j%2)*1.1,z:(j-4)*2.0,k:i+j*1.3});
function vessel(zc,R){for(var k=0;k<22;k++){var zz=Math.floor(zc/3)*3+k*3,pts=[];for(var s=0;s<=18;s++){var a=2*Math.PI*s/18;pts.push([Math.cos(a)*R,Math.sin(a)*R,zz])}
  var al=clamp(1.1-(zz-zc)/60,0,1);for(var s=0;s<18;s++)line(pts[s],pts[s+1],rgba([255,120,120],.35*al),1.6)}
 for(var s=0;s<12;s++){var a=2*Math.PI*s/12;line([Math.cos(a)*R,Math.sin(a)*R,zc],[Math.cos(a)*R,Math.sin(a)*R,zc+66],'rgba(255,130,130,.16)',1.2)}}
function lnp(p,r,t){var q=proj(p);if(!q)return;mesh(sphereF(p,r,6,10,.0,2),{base:[255,230,150],light:[0,6,0],emissive:true,alpha:.5});glow(q.x,q.y,cam.focal*r*3.2/q.z,[255,220,120],.5)}
function render(t){
 ctx.fillStyle='#10040a';ctx.fillRect(0,0,W,H);
 var st=rev.liv!==undefined?(rev.bra!==undefined?3:2):1;
 if(st===1){var zc=t*5.5;setCamU([Math.sin(t*.5)*.3,Math.cos(t*.4)*.25,zc],[0,0,zc+10],1050,540,820,[0,1,0]);
  glow(540,820,500,[220,40,60],.25);vessel(zc,3);
  for(var i=0;i<RB.length;i++){var b=RB[i],z=((b.z-zc*0)+b.sp*t*.0)%1;var zz=zc+((b.z-zc*.0+ -zc*0)%70+70)%70;zz=zc+(((b.z-zc)%70)+70)%70;if(zz-zc<2)continue;mesh(rbcF([b.x,b.y,zz],b.r*1.15,t*.8+b.p,t*.6+b.q,12),{base:[205,35,55],light:[4,6,zc+2],amb:.3,spec:.45,shin:16,closed:false,dbl:true,alpha:clamp((zz-zc-2)/5,0,1)*clamp(1.15-(zz-zc)/55,0,1)})}
  var an=fade('np',t,.5);for(var i=0;i<LN.length;i++){var b=LN[i],zz=zc+(((b.z-zc)%70)+70)%70;if(zz-zc<1.5)continue;if(an>0||i<2)lnp([b.x,b.y,zz],.3,t)}
  flush();txt('06 · DELIVERY',60,200,26,'#ffb0a0','left',fade('t1',t,.6));
  var a1=vis('tru',t,4);if(a1>0)tagc('THE HARD PART: GETTING IN',540,1480,30,'#ffd23f',a1);
  var a2=fade('np',t,.5);if(a2>0)tagc('LIPID NANOPARTICLE = FAT BUBBLE TRUCK',540,1480,26,'#ffe9a0',a2*(rev.blo===undefined?1:0)+0);
  var a3=fade('blo',t,.5);if(a3>0)tagc('CARRIES EDITOR INSTRUCTIONS THROUGH BLOOD',540,1480,24,'#ffb0a0',a3);
 }else{var ca=t*.12;setCamU([Math.sin(ca)*9,14,Math.cos(ca)*9+9],[0,0,0],1250,540,860,[0,1,0]);
  glow(540,860,600,[40,200,120],.12);
  var al=age('liv',t);
  for(var i=0;i<CELLS.length;i++){var c=CELLS[i],hot=st===2&&al>=0&&al>c.k*.22&&i%3===1,dim=st===3;
   mesh(ellF([c.x,0,c.z],[1,.55,1],7,12,.05,i+1),{base:hot?[90,255,160]:(dim?[90,70,70]:[200,150,120]),light:[0,20,6],amb:.35,spec:.4,shin:14,closed:true,emissive:false,alpha:.95});
   if(hot){var q=proj([c.x,.5,c.z]);if(q)glow(q.x,q.y,70,[90,255,160],.5)}}
  if(st===2){for(var i=0;i<14;i++){var u=((t*.5+i*.31)%1),p=[-9+u*18,.9+Math.sin(u*9+i)*.2,(i%7-3)*2.0+.0];lnp(p,.22,t)}
   var a1=vis('liv',t,5);if(a1>0)tagc('LIVER: EASY TO REACH',540,1480,34,'#7fe0a0',a1)}
  else{var wx=0;mesh(planeF([0,1.4,-6],[11,0,0],[0,1.4,0],10,3),{base:[90,130,220],light:[0,20,10],amb:.5,alpha:.55,dbl:true,edge:'rgba(160,200,255,.7)',edgeW:1.5});
   for(var i=0;i<14;i++){var u=((t*.5+i*.31)%1),zz=6-Math.abs(Math.sin(u*3.1))*10.5;lnp([-9+i*1.35,1.0,zz],.22,t)}
   var a2=fade('bra',t,.5);if(a2>0){tagc('BRAIN · HEART · MUSCLE: HARD TO REACH',540,1480,26,'#ff5a4a',a2)}}
  flush();txt('06 · DELIVERY',60,200,26,'#ffb0a0','left',1)}
 if(rev.liv!==undefined)flash(540,860,rev.liv,t,[255,200,180]);if(rev.bra!==undefined)flash(540,860,rev.bra,t,[255,200,180]);
 post(t,.6)}
`;

// 8 CASGEVY — sickle cells jam, stem cells get edited, healthy flow
CODE.casgevy = `var LABELS=[{id:'t1',t:.3},{id:'stem',w:'stem',t:${E('casgevy','stem')}},{id:'edit',w:'edit',t:${E('casgevy','edit')}},{id:'chemo',w:'chemotherapy',t:${E('casgevy','chemotherapy')}},{id:'tri',w:'trial',t:${E('casgevy','trial')}},{id:'kids',w:'children',t:${E('casgevy','children')}}];
var RR=rng(17),SK=[],HC=[];
for(var i=0;i<26;i++){var a=RR()*6.28,d=Math.sqrt(RR())*1.9;SK.push({x:Math.cos(a)*d,y:Math.sin(a)*d,z:4+RR()*9,p:RR()*6,q:RR()*6,a:RR()*6})}
for(var i=0;i<46;i++){var a=RR()*6.28,d=Math.sqrt(RR())*2.5;HC.push({x:Math.cos(a)*d,y:Math.sin(a)*d,z:RR()*70,p:RR()*6,q:RR()*6})}
function sickle(c,s,ang,tw){var pts=[];for(var k=0;k<=8;k++){var u=-1+k/4,a=u*1.0;pts.push([c[0]+Math.sin(a)*s*Math.cos(ang)-0,c[1]+Math.sin(a)*s*Math.sin(ang)+0,c[2]+(Math.cos(a)-.9)*s*.9*tw])}return tubeF(pts,function(u){return s*.2*Math.sin(Math.PI*u)+.03},6)}
function vessel(zc,R,pinch){for(var k=0;k<22;k++){var zz=Math.floor(zc/3)*3+k*3,pts=[],rr=R*(1-(pinch||0)*Math.exp(-Math.pow((zz-zc-10)/4,2)));for(var s=0;s<=18;s++){var a=2*Math.PI*s/18;pts.push([Math.cos(a)*rr,Math.sin(a)*rr,zz])}
  var al=clamp(1.1-(zz-zc)/60,0,1);for(var s=0;s<18;s++)line(pts[s],pts[s+1],rgba([255,120,120],.35*al),1.6)}}
function render(t){
 ctx.fillStyle='#10040a';ctx.fillRect(0,0,W,H);
 var ph=rev.tri!==undefined?3:(rev.stem!==undefined?2:1);
 if(ph===1){setCamU([0,.2,0],[0,0,10],1050,540,820,[0,1,0]);glow(540,820,500,[220,40,60],.22);vessel(0,3,.45);
  for(var i=0;i<SK.length;i++){var b=SK[i];mesh(sickle([b.x*.75+Math.sin(t*3+b.p)*.08,b.y*.75+Math.cos(t*2.6+b.q)*.08,b.z+Math.sin(t*2+b.p)*.12],1.0,b.a+t*.15,1),{base:[165,25,40],light:[3,6,0],amb:.3,spec:.4,shin:14,closed:true})}
  flush();var a1=fade('t1',t,.6);txt('07 · THE FIRST CRISPR MEDICINE',60,200,26,'#ffb0a0','left',a1);
  var pc=.5+.5*Math.sin(t*6);tagc('SICKLE CELLS JAM THE VESSEL: PAIN CRISIS',540,1480,26,rgba([255,90+pc*60,80]),fade('t1',t,.8));
 }else if(ph===2){var a=age('stem',t),ca=a*.25;setCamU([Math.sin(ca)*9,2.5,Math.cos(ca)*9],[0,0,0],1250,540,860,[0,1,0]);glow(540,860,520,[255,190,120],.12);
  mesh(sphereF([0,0,0],2.6,16,28,.03,3),{base:[250,215,190],light:[8,14,14],amb:.35,spec:.7,shin:14,closed:true,alpha:.55});
  var ed=age('edit',t),nc=ed>=0?mixc([110,80,220],[90,255,190],sm(ed/1.5)):[110,80,220];
  mesh(sphereF([0,0,0],1.2,12,20,.03,4),{base:nc,light:[8,14,14],amb:.35,spec:.7,shin:20,closed:true,emissive:ed>=0&&ed<2});
  for(var s=0;s<3;s++){var aa=t*.8+s*2.09;if(ed>=0&&ed<2.2){var from=[Math.cos(aa)*9,5,Math.sin(aa)*9];glowLine(from,[0,0,0],[110,200,255],1.6,{a:1-ed/2.4})}}
  flush();var q=proj([0,0,0]);if(q&&ed>=0&&ed<1.6)glow(q.x,q.y,320*(1-ed/1.6)+70,[110,255,200],.8);
  txt('07 · EDITED IN A LAB',60,200,26,'#ffb0a0','left',1);
  var s1=vis('stem',t,3);if(s1>0)tagc('PATIENT\\'S OWN BLOOD STEM CELLS',540,1480,28,'#ffe9a0',s1);
  var s2=fade('edit',t,.5);if(s2>0&&rev.chemo===undefined)tagc('SWITCH ON BACKUP HEMOGLOBIN',540,1480,30,'#7fe0a0',s2);
  var s3=fade('chemo',t,.5);if(s3>0)tagc('THEN: CHEMOTHERAPY + INFUSION BACK',540,1480,26,'#ffb0a0',s3);
 }else{var zc=t*5;setCamU([0,0,zc],[0,0,zc+10],1050,540,820,[0,1,0]);glow(540,820,500,[220,40,60],.2);vessel(zc,3,0);
  for(var i=0;i<HC.length;i++){var b=HC[i],zz=zc+(((b.z-zc)%70)+70)%70;if(zz-zc<1)continue;mesh(rbcF([b.x,b.y,zz],.62,t*.8+b.p,t*.6+b.q,12),{base:[205,35,55],light:[4,6,zc+2],amb:.3,spec:.45,shin:16,closed:false,dbl:true,alpha:clamp((zz-zc-2)/5,0,1)*clamp(1.15-(zz-zc)/55,0,1)})}
  flush();txt('07 · THE RESULT',60,200,26,'#ffb0a0','left',1);
  var f=fade('tri',t,.7);if(f>0){big('29 OF 31',540,330,104,'#7fe0a0',f);txt('NO SEVERE PAIN CRISES FOR 12+ MONTHS',540,392,28,'#d6ffe6','center',f);}
  var k=fade('kids',t,.5);if(k>0)tagc('FDA 2026: NOW AGES 2 AND UP',540,1480,30,'#ffd23f',k)}
 if(rev.stem!==undefined)flash(540,860,rev.stem,t,[255,200,180]);if(rev.tri!==undefined)flash(540,860,rev.tri,t,[255,200,180]);
 post(t,.6)}
`;

// 10 LIMITS — one tall tower (one-letter disease) vs a field of thousands of tiny effects
CODE.limits = `var LABELS=[{id:'t1',t:.3},{id:'up',w:'upgrade',t:${E('limits','upgrade')}},{id:'sick',w:'sickle',t:${E('limits','sickle')}},{id:'hgt',w:'height',t:${E('limits','height')}},{id:'mem',w:'memory',t:${E('limits','memory')}},{id:'iq',w:'intelligence',t:${E('limits','intelligence')}},{id:'thou',w:'thousands',t:${E('limits','thousands')}},{id:'dont',w:'nobody',t:${E('limits','nobody')}}];
var RR=rng(23),BARS=[],COLS=24,ROWS=36;
for(var i=0;i<COLS;i++)for(var j=0;j<ROWS;j++)BARS.push({x:1.5+i*.62,z:-11.5+j*.62,h:.25+Math.pow(RR(),1.7)*2.1,d:(i*.02+j*.035),h2:.3+Math.pow(RR(),1.4)*2.8,s:RR()*6});
function render(t){
 var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04081a');g.addColorStop(1,'#0a1a3a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);nebula(40,t,.5);
 var ca=Math.sin(t*.16)*.35;setCamU([Math.sin(ca)*42+3,20,Math.cos(ca)*42],[4,2.2,0],1100,540,900,[0,1,0]);
 for(var k=-20;k<=20;k+=2){line([k,0,-20],[k,0,20],'rgba(90,150,230,.22)',1);line([-20,0,k],[20,0,k],'rgba(90,150,230,.22)',1)}
 var at=age('sick',t),L=[8,24,20];
 if(at>=0){var h=15*sm(at/1.8);mesh(boxF([-8,h/2,0],[2.6,h,2.6]),{base:[255,196,60],light:L,amb:.4,spec:.7,shin:16,closed:true,edge:'rgba(255,240,170,.6)'})}
 var ah=age('hgt',t),am=age('mem',t),ai=age('iq',t);
 if(ah>=0)for(var i=0;i<BARS.length;i++){var b=BARS[i],u=sm((ah-b.d)/1.3);if(u<=0)continue;var hh=b.h*u,c=[60,210,190];
  if(am>=0){var m2=sm((am-b.d*.5)/1.2);hh=lerp(hh,b.h2*.8*u,m2);c=mixc(c,[170,110,255],m2)}
  if(ai>=0){var i2=sm((ai-b.d*.5)/1.2);hh=lerp(hh,b.h2*u*(1+.15*Math.sin(t*3+b.s)),i2);c=mixc(c,[255,110,190],i2)}
  mesh(boxF([b.x,hh/2,b.z],[.5,Math.max(hh,.02),.5]),{base:c,light:L,amb:.35,spec:.5,shin:14,closed:true})}
 flush();
 var pt=proj([-8,15.5,0]),pf=proj([9,3.8,0]);
 txt('08 · COULD WE UPGRADE A PERSON?',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var a1=vis('sick',t,6);if(a1>0&&pt)callout(pt.x,pt.y,pt.x+120,pt.y-200,'SICKLE CELL','ONE WRONG LETTER = ONE TALL TOWER',a1,'#ffd23f');
 var a2=fade('hgt',t,.6);if(a2>0&&pf&&rev.mem===undefined)tagc('HEIGHT: THOUSANDS OF TINY EFFECTS',540,1480,26,'#7fe0d0',a2);
 var a3=fade('mem',t,.6);if(a3>0&&rev.iq===undefined)tagc('MEMORY: THOUSANDS MORE',540,1480,28,'#c4a8ff',a3);
 var a4=fade('iq',t,.6);if(a4>0&&rev.dont===undefined)tagc('INTELLIGENCE: THOUSANDS MORE · PLUS ENVIRONMENT',540,1480,22,'#ff9bd0',a4);
 var a5=fade('dont',t,.6);if(a5>0)tagc('NOBODY KNOWS WHAT CHANGING THEM WOULD DO',540,1480,22,'#ff5a4a',a5*(.8+.2*Math.sin(t*6)));
 post(t,.58)}
`;

// 11 GERMLINE — somatic edit stays in one person, germline edit spreads to every cell and descendants
CODE.germ = `var LABELS=[{id:'t1',t:.3},{id:'som',w:'somatic',t:${E('germ','somatic')}},{id:'gl',w:'germline',t:${E('germ','germline')}},{id:'every',w:'every',t:${E('germ','every')}},{id:'kids',w:'children',t:${E('germ','children')}},{id:'he',w:'jiankui',t:${E('germ','jiankui')}},{id:'pri',w:'prison',t:${E('germ','prison')}},{id:'blk',w:'blocked',t:${E('germ','blocked')}}];
var RR=rng(29);
function fib(k,N){var g=2.399963,y=1-2*(k+.5)/N,r=Math.sqrt(Math.max(0,1-y*y)),a=k*g;return[Math.cos(a)*r,y,Math.sin(a)*r]}
var SH=[];for(var i=0;i<7;i++)for(var j=0;j<7;j++)SH.push({x:(i-3)*1.9,z:(j-3)*1.9,e:RR()<.14});
function render(t){
 ctx.fillStyle='#04060f';ctx.fillRect(0,0,W,H);nebula(51,t,.8);
 var ph=rev.kids!==undefined?3:(rev.gl!==undefined?2:1),L=[8,16,14];
 if(ph===1){var ca=t*.1;setCamU([Math.sin(ca)*11,15,Math.cos(ca)*14+5],[0,0,0],1150,540,860,[0,1,0]);
  for(var i=0;i<SH.length;i++){var c=SH[i];mesh(ellF([c.x,0,c.z],[.8,.5,.8],6,10,.05,i+1),{base:c.e?[255,200,70]:[110,150,210],light:L,amb:.4,spec:.5,shin:14,closed:true,emissive:false});if(c.e){var q=proj([c.x,.4,c.z]);if(q)glow(q.x,q.y,60,[255,210,90],.5)}}
  flush();txt('09 · TWO KINDS OF EDITING',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
  var a1=fade('som',t,.6);if(a1>0)tagc('SOMATIC: ONLY THIS PERSON · NOT INHERITED',540,1480,24,'#ffd23f',a1);
 }else if(ph===2){var ae=age('gl',t),g=Math.min(6,Math.floor(ae/1.15)),N=Math.pow(2,g),fr=(ae/1.15)%1,pop=g>=6?1:sm(fr*1.6);setCamU([Math.sin(t*.3)*10,2.5,Math.cos(t*.3)*10],[0,0,0],1250,540,860,[0,1,0]);
  var Rg=N<=1?0:Math.min(3.1,1+.45*Math.sqrt(N)),rc=Math.min(1.7,4.2/Math.sqrt(N))*(.85+.15*pop);
  for(var k=0;k<N;k++){var f=N===1?[0,0,0]:fib(k,N),p=V.mul(f,Rg);mesh(sphereF(p,rc,9,16,.03,k+1),{base:[255,205,80],light:L,amb:.4,spec:.8,shin:16,closed:true,alpha:.92});}
  flush();var q=proj([0,0,0]);if(q)glow(q.x,q.y,400,[255,200,80],.18+.1*Math.sin(t*3));
  txt('09 · GERMLINE: AN EMBRYO',60,200,26,'#7fa8d8','left',1);
  tagc(cnum(N)+(N===1?' CELL':' CELLS')+' · ALL EDITED',540,1560,28,'#ffd23f',1);
  var a2=fade('every',t,.5);if(a2>0)tagc('EVERY CELL CARRIES THE CHANGE',540,1480,28,'#ffe9a0',a2);
 }else{setCamU([Math.sin(t*.2)*5,2,25],[0,0,0],1250,540,860,[0,1,0]);
  var nodes=[[0,6,0]],kk=age('kids',t);for(var i=0;i<2;i++)nodes.push([(i?1:-1)*4,0,0]);for(var i=0;i<4;i++)nodes.push([(i-1.5)*3.4,-6,0]);
  var par=[-1,0,0,1,1,2,2];
  for(var i=0;i<nodes.length;i++){var gen=i===0?0:(i<3?1:2),u=sm((kk-gen*1.1)/.8);if(u<=0)continue;if(par[i]>=0)glowLine(nodes[par[i]],V.lerp(nodes[par[i]],nodes[i],u),[255,205,80],1.6,{a:.9});
   mesh(sphereF(nodes[i],1.0*u,8,12,.04,i+1),{base:[255,205,80],light:L,amb:.4,spec:.8,shin:16,closed:true})}
  flush();for(var i=0;i<nodes.length;i++){var q=proj(nodes[i]);if(q&&sm((kk-(i===0?0:(i<3?1:2))*1.1)/.8)>0)glow(q.x,q.y,110,[255,205,80],.45)}
  txt('09 · PASSED ON TO DESCENDANTS',60,200,26,'#7fa8d8','left',1);
  var a3=fade('he',t,.6);if(a3>0&&rev.pri===undefined)tagc('2018 · CHINA · TWIN EMBRYOS EDITED',540,1480,26,'#ff9b6a',a3);
  var a4=fade('pri',t,.6);if(a4>0&&rev.blk===undefined)tagc('SENTENCED TO 3 YEARS IN PRISON',540,1480,26,'#ff5a4a',a4);
  var a5=fade('blk',t,.6);if(a5>0)tagc('BLOCKED IN MOST COUNTRIES',540,1480,30,'#ff5a4a',a5)}
 if(rev.gl!==undefined)flash(540,860,rev.gl,t,[255,220,150]);if(rev.kids!==undefined)flash(540,860,rev.kids,t,[255,220,150]);
 post(t,.6)}
`;

// ── cinematic (canvas 3D, CPU only) wrapper ─────────────────────────
function cinematicScene(code) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
  canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script>${ENGINE3D}
${COMMON3D}
${code}
boot();
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}

const card = (x, y, w, h, fill = '#fff', sw = 5, rx = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${THEME.ink}" stroke-width="${sw}"/>`;
const row = (id, y, label, val, col, wd, t) => ({ id, y, w: wd, t, svg: `${card(80, 0, 840, 120, '#fff')}${T(120, 74, label, 28, THEME.ink, 'start', FM, 'font-weight="bold"')}${T(880, 78, val, 40, col, 'end')}` });
const letterTile = (x, y, ch, fill, txt = THEME.bpLine) => `<rect x="${x}" y="${y}" width="120" height="140" rx="10" fill="${fill}" stroke="${THEME.bpLine}" stroke-width="5"/>${T(x + 60, y + 100, ch, 96, txt)}`;
const bigCard = (id, y, big, sub, col, wd, t) => ({ id, y, w: wd, t, svg: `${card(80, 0, 840, 210, '#fff')}${T(500, 100, big, 78, col)}${T(500, 170, sub, 27, THEME.ink, 'middle', FM, 'font-weight="bold"')}` });

const S2 = {};

// ── 2 THE TYPO — blueprint ──────────────────────────────────────────
S2.typo = comicScene({ badge: 'ONE LETTER', badgeColor: THEME.bpHi, theme: 'blue', groups: [
  { id: 'g1', w: 'single', t: E('typo', 'single'), svg: `${M(500, 200, 'GENE: HBB (HEMOGLOBIN)', 30, THEME.bpHi)}${M(150, 300, 'HEALTHY', 26, THEME.bpLine, 'middle')}${letterTile(260, 240, 'G', 'rgba(255,255,255,.08)')}${letterTile(400, 240, 'A', 'rgba(255,255,255,.08)')}${letterTile(540, 240, 'G', 'rgba(255,255,255,.08)')}
     ${M(150, 520, 'SICKLE', 26, '#ff8a80', 'middle')}${letterTile(260, 460, 'G', 'rgba(255,255,255,.08)')}<g ${an('pulse', .9)}>${letterTile(400, 460, 'T', '#e63946', '#fff')}</g>${letterTile(540, 460, 'G', 'rgba(255,255,255,.08)')}${arrow(470, 396, 470, 452, THEME.bpHi, 7)}${sfx(790, 400, 'TYPO!', -6, '#e63946', 70, '#fff')}` },
  { id: 'g2', w: 'three', t: E('typo', 'three'), svg: `${T(500, 760, '1 LETTER', 110, THEME.bpHi)}${M(500, 815, 'OUT OF 3,000,000,000', 32, THEME.bpLine)}` },
  { id: 'g3', w: 'crescents', t: E('typo', 'crescents'), svg: `<g transform="translate(270 1060)"><ellipse rx="110" ry="110" fill="#c9283c" stroke="${THEME.bpLine}" stroke-width="6"/><ellipse rx="52" ry="52" fill="#8f1a2a" opacity=".7"/></g>${M(270, 1225, 'ROUND · FLEXIBLE', 24)}
     <g transform="translate(730 1060)"><g ${an('wobble', 1.2)}><path d="M-120 -40 Q0 -150 120 -40 Q10 -90 -120 -40Z M-120 -40 Q-40 40 120 -40" fill="none"/><path d="M-130 -30 Q-20 -130 135 -60 Q40 -20 -20 60 Q-90 100 -130 -30Z" fill="#8f1a2a" stroke="${THEME.bpLine}" stroke-width="6" stroke-linejoin="round"/></g></g>${M(730, 1225, 'CRESCENT · STICKY', 24, '#ff8a80')}${sfx(740, 960, 'OUCH!', 5, '#ffd23f', 54, '#0f3d7a')}` },
  { id: 'g4', w: 'fix', t: E('typo', 'fix'), svg: `<g transform="translate(500 1370)"><g ${an('pulse', 1)}>${card(-360, -50, 720, 100, THEME.highlight)}${T(0, 20, 'WHAT IF WE FIX THE LETTER?', 40)}</g></g>` }
]});

// ── 4 THE CATCH — paper ─────────────────────────────────────────────
const scissors = `<g transform="translate(500 250)"><g ${an('wobble', .6, 0, [0, 0])}><path d="M-170 -70 L170 40" stroke="${THEME.ink}" stroke-width="16" stroke-linecap="round"/><path d="M-170 70 L170 -40" stroke="${THEME.ink}" stroke-width="16" stroke-linecap="round"/><circle cx="-190" cy="-80" r="44" fill="none" stroke="${THEME.accent}" stroke-width="14"/><circle cx="-190" cy="80" r="44" fill="none" stroke="${THEME.accent}" stroke-width="14"/><circle r="12" fill="${THEME.ink}"/></g></g>${sfx(720, 150, 'OOPS!', 8, '#e63946', 64, '#fff')}`;
S2.risks = comicScene({ badge: 'THE CATCH', badgeColor: THEME.accent, groups: [
  { id: 'sc', w: 'blunt', t: E('risks', 'blunt'), svg: scissors },
  row('r1', 480, 'CUTS THE WRONG SPOT', 'OFF-TARGET', THEME.accent, 'wrong', E('risks', 'wrong')),
  row('r2', 640, 'REPAIR ADDS RANDOM TYPOS', 'MESSY', '#d98b00', 'repair', E('risks', 'repair')),
  row('r3', 800, 'REACHES ONLY SOME CELLS', 'PARTIAL', '#d98b00', 'some', E('risks', 'some')),
  row('r4', 960, 'LONG-TERM EFFECTS', 'STILL LEARNING', THEME.accent2, 'watching', E('risks', 'watching')),
  { id: 'nt', t: E('risks', 'years'), w: 'years', svg: `<g transform="translate(500 1230)"><g ${an('pulse', 1)}>${card(-380, -60, 760, 120, THEME.highlight)}${T(0, 20, 'PATIENTS ARE MONITORED FOR YEARS', 34)}</g></g>` }
]});

// ── 7 BABY KJ — paper ───────────────────────────────────────────────
const baby = `<g transform="translate(500 330)"><circle r="130" fill="#ffe3c2" stroke="${THEME.ink}" stroke-width="7"/><path d="M-10 -128 Q10 -170 40 -140" fill="none" stroke="${THEME.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="-45" cy="-8" r="13" fill="${THEME.ink}"/><circle cx="45" cy="-8" r="13" fill="${THEME.ink}"/><circle cx="-80" cy="30" r="20" fill="#ff9a9a" opacity=".6"/><circle cx="80" cy="30" r="20" fill="#ff9a9a" opacity=".6"/><path d="M-30 50 Q0 80 30 50" fill="none" stroke="${THEME.ink}" stroke-width="7" stroke-linecap="round"/></g>${T(500, 520, 'CPS1 GENE · ONE WRONG LETTER', 28, THEME.accent, 'middle', FM, 'font-weight="bold"')}`;
S2.kj = comicScene({ badge: 'BABY KJ', badgeColor: THEME.accent2, groups: [
  { id: 'bb', w: 'baby', t: E('kj', 'baby'), svg: baby },
  bigCard('c1', 620, '6 MONTHS', 'TO BUILD HIS CUSTOM EDITOR', THEME.accent, 'six', E('kj', 'six')),
  bigCard('c2', 860, '3 DOSES', 'BASE EDITOR TO THE LIVER · 2025', THEME.accent2, 'three', E('kj', 'three')),
  bigCard('c3', 1100, '1 CHILD', 'MADE ONLY FOR HIM · NOT A PROVEN CURE', '#d98b00', 'child', E('kj', 'child')),
  { id: 'nt', w: 'possible', t: E('kj', 'possible'), svg: `<g transform="translate(500 1370)"><g ${an('pulse', 1)}>${card(-380, -55, 760, 110, THEME.highlight)}${T(0, 18, 'PERSONALIZED EDITS ARE POSSIBLE', 36)}</g></g>` }
]});

// ── 9 THE PRICE — paper ─────────────────────────────────────────────
S2.cost = comicScene({ badge: 'THE PRICE', badgeColor: THEME.accent, groups: [
  { id: 'b1', w: 'million', t: E('cost', 'million'), svg: `<rect x="150" y="180" width="300" height="620" rx="8" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="6" ${an('growy', 1.4, 0, 'bottom')}/>${T(300, 130, '$2.2 MILLION', 44, THEME.accent)}${T(300, 850, 'CASGEVY', 36)}` },
  { id: 'b2', w: 'pill', t: E('cost', 'pill'), svg: `<rect x="620" y="780" width="300" height="20" rx="6" fill="${THEME.accent2}" stroke="${THEME.ink}" stroke-width="5"/>${T(770, 740, 'A FEW $ / MONTH', 38, THEME.accent2)}${T(770, 850, 'DAILY PILL', 36)}` },
  { id: 'ch', w: 'chemotherapy', t: E('cost', 'chemotherapy'), svg: `${card(80, 900, 840, 100, '#fff')}${T(120, 963, '+ CHEMOTHERAPY + WEEKS IN HOSPITAL', 28, THEME.ink, 'start', FM, 'font-weight="bold"')}` },
  { id: 'af', w: 'three', t: E('cost', 'three'), svg: `${card(80, 1040, 840, 150, THEME.highlight)}${T(500, 1112, '3 IN 4 SICKLE CELL PATIENTS', 52)}${T(500, 1165, 'LIVE IN SUB-SAHARAN AFRICA', 28, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
  { id: 'fs', w: 'faster', t: E('cost', 'faster'), svg: `<g transform="translate(500 1320)"><g ${an('pulse', 1)}><rect x="-380" y="-55" width="760" height="110" rx="14" fill="${THEME.accent2}" stroke="${THEME.ink}" stroke-width="6"/>${T(0, 18, 'SCIENCE IS OUTRUNNING ACCESS', 38, '#fff')}</g></g>` }
]});

// ── 12 VERDICT + CTA — paper ────────────────────────────────────────
S2.verdict = comicScene({ badge: 'SO… CAN WE?', badgeColor: THEME.accent, groups: [
  row('r1', 200, 'EDIT GENES IN SOME CELLS', 'YES', THEME.accent2, 'yes', E('verdict', 'yes')),
  row('r2', 350, 'AT AN AFFORDABLE PRICE', 'NOT YET', '#d98b00', 'price', E('verdict', 'price')),
  row('r3', 500, 'REDESIGN HUMANS', 'NO', THEME.accent, 'redesign', E('verdict', 'redesign')),
  row('r4', 650, 'LEGALLY (EMBRYOS)', 'BLOCKED', THEME.accent, 'legally', E('verdict', 'legally')),
  { id: 'next', w: 'typo', t: E('verdict', 'typo'), svg: `<g transform="translate(500 920)"><g ${an('pulse', 1)}>${card(-400, -70, 800, 140, THEME.highlight)}${T(0, -4, 'FIXING A TYPO', 42)}${T(0, 44, '≠ WRITING A NEW PERSON', 38, THEME.accent)}</g></g>` },
  { id: 'sub', w: 'subscribe', t: E('verdict', 'subscribe'), svg: `<g transform="translate(500 1180)"><g ${an('pulse', .8)}><rect x="-210" y="-48" width="420" height="96" rx="18" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="7"/>${T(0, 20, 'SUBSCRIBE', 58, '#fff')}</g></g><g transform="translate(850 1150)"><g ${an('wobble', .5, 0, [0, -60])}><path d="M-44 20 L-44 -20 Q-44 -64 0 -64 Q44 -64 44 -20 L44 20 Z" fill="${THEME.highlight}" stroke="${THEME.ink}" stroke-width="7"/><circle cx="0" cy="34" r="12" fill="${THEME.ink}"/></g></g>` }
]});

// ── scene order: 3D set pieces interleaved with blueprint/comic explainers ──
const mk = (k, layer) => scene(layer === 3 ? '#000' : (S2[k] ? THEME.paper : '#000'), TTS[k], layer === 3 ? cinematicScene(CODE[k]) : S2[k]);
const ORDER = [
    ['hook', 3], ['zoom', 3], ['typo', 2], ['crispr', 3], ['risks', 2], ['base', 3], ['delivery', 3],
    ['kj', 2], ['casgevy', 3], ['cost', 2], ['limits', 3], ['germ', 3], ['verdict', 2]
].map(([k, d]) => mk(k, d));
const TRANS = ['fade', 'zoom-in', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left'];

module.exports = {
    output: { title: 'edit-human-genes', format: 'portrait', fps: 30, crf: 23, preset: 'medium', bgMusic: { mood: 'cinematic' }, bgMusicVol: 0.14 },
    defaults: { voice: 'am_adam', speed: 1.0, transition: 'fade', transitionDuration: 0.3 },
    scenes: ORDER.map((s, i) => Object.assign(s, { transition: TRANS[i] || 'fade' })),
};