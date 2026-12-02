// config.interstellar-probe.js
// "Can You Travel at 99% the Speed of Light?" — APEX Video Engine config
// 17 scenes: blueprint/comic explainer scenes (2D, comicScene) alternate with cinematic space scenes
// (CPU-only 3D on <canvas>, no WebGL): hook, station ring, laser push, the view at 99%, the flyby.
// Every scene is word-synced via apexframe.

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
  "hook": "Could you ride a spaceship at ninety-nine percent the speed of light? That's the Moon in about one second, and the nearest star in under a year on your own clock. So let's build it, starting from your driveway. Fair warning: almost everything out there wants to kill you.",
  "leave": "Step one: leave Earth. A rocket reaches orbit at about eight kilometers every second. Ninety-nine percent of light speed is nearly three hundred thousand. That's roughly thirty-eight thousand times faster. And here's the trap: a rocket has to carry its fuel, and that fuel needs fuel to carry it.",
  "trap": "It's like climbing a mountain with a backpack full of food, where the food itself makes the pack heavier. Every extra bit of speed costs more fuel than the last. For a chemical rocket, ninety-nine percent of light speed needs more fuel than the whole universe contains. Rockets are out.",
  "ions": "So swap fire for ions. Ion engines shoot atoms out about ten times faster, but the push is tiny. It's like shoving a loaded jumbo jet with one finger. A seventy-ton ship with fifty newtons of thrust needs thirty-nine days just to reach two and a half kilometers a second.",
  "power": "And ion engines are hungry. Twenty of them would want fifteen million watts, a small power station. So here's the trick: don't carry the power. Leave the power plant parked near the Sun, where sunlight is thick, and fly to it.",
  "ring": "Here's the plan. Four giant solar stations circle the Sun in a ring, at one quarter of Earth's distance. Sunlight there is sixteen times stronger. Think of a race car that never carries fuel and just hits pit stops. Each station soaks up sunlight and saves it.",
  "heat": "Problem one: heat. Out there, a plain solar panel cooks past two hundred eighty degrees. Parker Solar Probe survives even worse heat with a shield and a water cooling loop, like your car's radiator. We copy that: shade, special glass that bounces heat away, and pressurized water behind every panel.",
  "scale": "Now make it huge. A solar field of a thousand square kilometers, bigger than New York City, makes five and a half trillion watts. That's close to a third of everything humanity uses. Let four stations save up for two years, and you get about a full year of the world's energy. For one ton.",
  "shrink": "Here's the cheat: shrink the passenger. One kilogram at ninety-nine percent of light speed costs about two days of the whole world's electricity. The stations save that up in a few days. So we don't launch one big ship. We launch a swarm of tiny probes.",
  "shove": "Problem two: the shove. Fire a probe down a thousand-kilometer railgun and it feels four and a half billion times Earth's gravity. A fighter pilot blacks out at nine. Even the toughest chips may survive a hundred thousand. So the push has to be gentle, and long.",
  "laser": "So we push with a laser. Forty-five minutes, across seven hundred million kilometers, about the distance to Jupiter. The beam hits a light sail, a thin mirror that rides the light, and the probe climbs to ninety-nine percent of light speed, at a hundred thousand times gravity.",
  "time": "Now, what happens to the probe? Time stretches, like a movie in slow motion for everyone back home. Earth's clocks say four and a half years pass. The probe's clock says about six months. The trip feels short because the universe gets squeezed flat in front of it.",
  "view": "Look out the window. Starlight piles up toward the front, like rain streaking at your windshield as you drive faster. Light ahead turns ultraviolet, light behind turns infrared. The whole sky squeezes into one small, glowing circle ahead of you.",
  "dust": "Problem three: dust. A grain a thousandth of a millimeter wide hits like a bullet. A hundredth of a millimeter hits like a hand grenade. Space is nearly empty, but nearly isn't enough. So each probe gets an ice or graphite shield up front, and we send a thousand, hoping enough survive.",
  "stop": "Problem four: stopping. There are no brakes. Slowing down costs as much energy as speeding up. So the first probes just fly past, snapping photos for a split second, like reading a billboard from a bullet train.",
  "people": "Could a human ride this? Not this way. A gentle one-gravity push would need about seven light-years of runway, farther than the nearest star itself. So people stay home, and the swarm goes first.",
  "verdict": "So, is it possible? On paper, yes. The physics allows it. The engineering is wild: power plants the size of cities, lasers hundreds of millions of kilometers long. The real version, Breakthrough Starshot, aims for twenty percent of light speed first. Next time: how do you stop? Subscribe for more."
};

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

// ── cinematic scene code (word-synced via apexframe) ────────────
const CODE = {
  hook: `var LABELS=[{id:'big',t:.5},{id:'moon',w:'moon',t:3.6},{id:'star',w:'star',t:7.4},{id:'drive',w:'driveway',t:10.6},{id:'kill',w:'kill',t:14.2}];
var RR=rng(5),WP=[];for(var i=0;i<460;i++)WP.push({x:(RR()*2-1)*34,y:(RR()*2-1)*58,z:RR()*140,b:.35+RR()*.65});
function moonDraw(c,x,y,r){var g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#eeeeef');g.addColorStop(.6,'#a9a9ad');g.addColorStop(1,'#43434b');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();var q=rng(3);for(var i=0;i<10;i++){var a=q()*6.28,d=q()*r*.75,cr=r*(.05+q()*.12);c.fillStyle='rgba(60,60,70,.42)';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,cr,0,6.283);c.fill()}}
var TXT={moon:['MOON: ABOUT 1 SECOND','#ffd23f'],star:['NEAREST STAR: UNDER A YEAR ON YOUR CLOCK','#4dd0ff'],drive:['START: YOUR DRIVEWAY','#ffffff'],kill:['WARNING: EVERYTHING OUT THERE WANTS TO KILL YOU','#ff5a4a']};
function render(t){
 ctx.fillStyle='#02030a';ctx.fillRect(0,0,W,H);
 setCam([0,0,0],[0,0,1],900,540,860);
 nebula(21,t,.9);
 var sp=8+110*sm((t-.8)/4.5);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<WP.length;i++){var p=WP[i],z=((p.z-t*sp)%140+140)%140+1.2,z2=z+sp*0.05+0.1,f=900,x1=540+f*p.x/z,y1=860-f*p.y/z,x2=540+f*p.x/z2,y2=860-f*p.y/z2;if(x1<-60||x1>W+60||y1<-60||y1>H+60)continue;var al=clamp(1.25-z/110,0,1)*p.b;ctx.strokeStyle=rgba(z<25?[210,230,255]:[160,195,255],al);ctx.lineWidth=1+(1.2-z/140)*2.4;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
 ctx.restore();
 // beam from behind pushing the sail
 var ps=proj([0,1.4,9]);
 if(ps){var g=ctx.createLinearGradient(0,1750,0,ps.y);g.addColorStop(0,'rgba(255,230,150,0)');g.addColorStop(1,'rgba(255,235,170,.28)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(540-70,1750);ctx.lineTo(540+70,1750);ctx.lineTo(ps.x+14,ps.y);ctx.lineTo(ps.x-14,ps.y);ctx.fill();ctx.restore()}
 // probe sail seen from behind
 var a=.32+.12*Math.sin(t*.9),cy=-.2+.06*Math.sin(t*1.3);
 mesh(planeF([0,cy+1.6,9],[1.2*Math.cos(a),0,1.2*Math.sin(a)],[0,1.2,0],6,6),{base:[120,138,168],light:[-4,3,-8],amb:.22,spec:.55,shin:30,dbl:true,edge:'rgba(200,220,255,.4)',edgeW:1});
 flush();
 if(ps){glow(ps.x,ps.y,120,[255,235,180],.3+.1*Math.sin(t*3))}
 // moon flyby
 var am=age('moon',t);if(am>=0&&am<1.4){var u=am/1.4;moonDraw(ctx,lerp(660,-260,u*u),lerp(760,1050,u),30+u*u*u*1250)}
 // huge number
 var fb=fade('big',t,.8);if(fb>0){big('99%',540,1290,300,'#4dd0ff',fb);txt('THE SPEED OF LIGHT',540,1368,44,'#cfeaff','center',fb)}
 var cur=null,ct=-1;for(var k in TXT){if(rev[k]!==undefined&&rev[k]>ct){ct=rev[k];cur=k}}
 if(cur){var fa=fade(cur,t,.4);if(cur==='kill'){fa*=.7+.3*Math.sin(t*9)}tagbox(TXT[cur][0],540,1500,cur==='star'||cur==='kill'?26:34,TXT[cur][1],fa)}
 txt('00 · THE DREAM',60,200,26,'#7fa8d8','left',fade('big',t,.6));
 post(t,.65)}
`,
  ring: `var LABELS=[{id:'t1',t:.4},{id:'four',w:'four',t:1.2},{id:'dist',w:'quarter',t:5.8},{id:'sun16',w:'sixteen',t:9},{id:'pit',w:'pit',t:12.8},{id:'save',w:'saves',t:15.6}];
var ST=mkStars(3,1500),RRG=6.2,SUN=[0,0,0];
function stns(t){var a=[];for(var i=0;i<4;i++){var an=(45+90*i)*Math.PI/180+t*0.12;a.push({pos:[RRG*Math.cos(an),0,RRG*Math.sin(an)],rad:[Math.cos(an),0,Math.sin(an)],tan:[-Math.sin(an),0,Math.cos(an)]})}return a}
function render(t){
 ctx.fillStyle='#010206';ctx.fillRect(0,0,W,H);
 var ca=-0.55+t*0.045;setCam([Math.sin(ca)*14,8.2+Math.sin(t*.25)*.4,Math.cos(ca)*14],[0,-.3,0],1500,540,880);
 nebula(8,t,.8);drawStars(ST,t);
 var sp=proj(SUN);
 if(sp){glow(sp.x,sp.y,560,[255,160,60],.5);glow(sp.x,sp.y,260,[255,230,160],.75)}
 var pts=[];for(var i=0;i<=120;i++){var a=2*Math.PI*i/120;pts.push([RRG*Math.cos(a),0,RRG*Math.sin(a)])}
 for(var i=0;i<120;i++)line(pts[i],pts[i+1],'rgba(120,190,255,.38)',1.6);
 disk(SUN,1.25,function(c,x,y,r){var g=c.createRadialGradient(x-r*.2,y-r*.2,r*.1,x,y,r);g.addColorStop(0,'#fffbe6');g.addColorStop(.55,'#ffd36a');g.addColorStop(1,'#ff9a2a');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill()},0);
 var S=stns(t);
 for(var i=0;i<4;i++){var s=S[i],p=s.pos,rad=s.rad,tan=s.tan;
  mesh(planeF(p,V.mul(tan,1.9),[0,1.0,0],12,5),{base:[24,52,128],light:SUN,amb:.16,spec:.95,shin:26,dbl:true,edge:'rgba(130,175,255,.30)',edgeW:1});
  mesh(boxF(V.add(p,V.mul(rad,.8)),[.8,.8,.8]),{base:[205,155,70],light:SUN,amb:.12,spec:.7,shin:18,closed:true,edge:'rgba(255,225,160,.35)'});
  mesh(planeF(V.add(p,V.mul(rad,1.5)),V.mul(tan,1.2),V.mul(rad,.7),1,1),{base:[205,212,224],light:SUN,amb:.14,spec:.4,shin:12,dbl:true,edge:'rgba(220,230,245,.5)'});
  line(V.add(p,V.mul(rad,.8)),V.add(p,V.add(V.mul(tan,1.9),[0,1.0,0])),'rgba(170,175,185,.7)',1.2);line(V.add(p,V.mul(rad,.8)),V.add(p,V.add(V.mul(tan,-1.9),[0,1.0,0])),'rgba(170,175,185,.7)',1.2);
  line(V.add(p,V.mul(rad,.8)),V.add(p,V.add(V.mul(tan,1.9),[0,-1.0,0])),'rgba(170,175,185,.7)',1.2);line(V.add(p,V.mul(rad,.8)),V.add(p,V.add(V.mul(tan,-1.9),[0,-1.0,0])),'rgba(170,175,185,.7)',1.2)}
 flush();
 if(sp){ctx.save();ctx.globalCompositeOperation='lighter';var g=ctx.createLinearGradient(sp.x-520,0,sp.x+520,0);g.addColorStop(0,'rgba(255,200,120,0)');g.addColorStop(.5,'rgba(255,235,190,.55)');g.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=g;ctx.fillRect(sp.x-520,sp.y-2.5,1040,5);ctx.restore()}
 var P=S.map(function(s){return proj(s.pos)});
 txt('05 · THE RING',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var a1=vis('four',t,5);if(a1>0&&P[0])callout(P[0].x,P[0].y,P[0].x+110,P[0].y-190,'SOLAR STATION','1,000 KM² OF PANEL EACH',a1);
 var a2=vis('dist',t,5);if(a2>0&&sp&&P[1]){hl(sp.x,sp.y,P[1].x,P[1].y,'#ffd23f',2.5,a2,[10,8]);tagbox('37 MILLION KM',(sp.x+P[1].x)/2,(sp.y+P[1].y)/2-40,30,'#ffd23f',a2)}
 var a3=vis('sun16',t,5);if(a3>0&&sp)callout(sp.x,sp.y-60,sp.x-160,sp.y-340,'16x SUNLIGHT','THAN AT EARTH',a3,'#ffd9a0');
 var a4=vis('pit',t,5);if(a4>0&&P[2])callout(P[2].x,P[2].y,P[2].x-120,P[2].y+190,'PIT STOP','CHARGE + LAUNCH',a4,'#7fe0a0');
 var a5=fade('save',t,.5);if(a5>0&&P[3]){var bx=P[3].x+40,by=P[3].y+120,fill=clamp(age('save',t)/4,0,1);ctx.save();ctx.globalAlpha=a5;ctx.strokeStyle='#9fe0ff';ctx.lineWidth=2;ctx.strokeRect(bx,by,200,26);ctx.fillStyle='#4dd0ff';ctx.fillRect(bx+3,by+3,194*fill,20);ctx.restore();txt('SAVING SUNLIGHT',bx+100,by-12,22,'#9fe0ff','center',a5)}
 txt('59.6 KM/S · ONE LAP = 46 DAYS',540,1590,26,'#7fa8d8','center',fade('four',t,.8));
 post(t,.6)}
`,
  laser: `var LABELS=[{id:'t1',t:.4},{id:'laser',w:'laser',t:.8},{id:'time',w:'fortyfive',t:3.2},{id:'dist',w:'jupiter',t:9.5},{id:'sail',w:'sail',t:12.5},{id:'speed',w:'climbs',t:15.5}];
var ST=mkStars(12,1400),MR=rng(77),MO=[];for(var i=0;i<130;i++)MO.push({x:MR()*60,y:(MR()-.5)*14,z:(MR()-.5)*16,b:.3+MR()*.7});
function px(t){return -4+0.5*0.9*t*t}
function beta(t){return .9935*Math.pow(Math.sin(Math.min(1,t/17)*Math.PI/2),.5)}
function render(t){
 ctx.fillStyle='#010207';ctx.fillRect(0,0,W,H);
 var X=px(t);setCam([X-17,3.6+Math.sin(t*.3)*.25,12.5],[X+3,-.3,0],1150,540,900);
 nebula(14,t,.8);drawStars(ST,t);
 glow(-60,640,760,[255,170,80],.35);
 var LP=[-40,12,8];
 mesh(planeF([-17,-1.6,0],[11,0,0],[0,0,8],14,8),{base:[20,46,115],light:LP,amb:.1,spec:.9,shin:22,dbl:true,edge:'rgba(120,170,255,.22)',edgeW:1});
 mesh(cylF([-6.4,-1.6,0],[-6.4,-.1,0],.14,10),{base:[170,175,185],light:LP,amb:.15,spec:.5,closed:true});
 mesh(coneF([-6.0,0,0],[-6.9,0,0],.75,22),{base:[205,160,80],light:LP,amb:.15,spec:.9,shin:16,closed:true,edge:'rgba(255,225,160,.3)'});
 // beam
 line([-6.0,0,0],[X-.05,0,0],'rgba(255,225,140,.30)',16,{add:1,bias:1});line([-6.0,0,0],[X-.05,0,0],'rgba(255,245,200,.55)',6,{add:1,bias:1});line([-6.0,0,0],[X-.05,0,0],'rgba(255,255,255,.95)',2.2,{add:1,bias:1});
 // probe sail + chip
 mesh(planeF([X,0,0],[0,0,1.6],[0,1.6,0],7,7),{base:[135,152,182],light:[-6,0,0],amb:.2,spec:.5,shin:30,dbl:true,edge:'rgba(225,238,255,.5)',edgeW:1});
 var ch=[[0,1.6,1.6],[0,1.6,-1.6],[0,-1.6,1.6],[0,-1.6,-1.6]];for(var i=0;i<4;i++)line([X,ch[i][1],ch[i][2]],[X+.5,0,0],'rgba(230,235,245,.7)',1.2);
 mesh(boxF([X+.55,0,0],[.22,.22,.22]),{base:[230,190,90],light:[-6,0,0],spec:.8,closed:true});
 flush();
 var ps=proj([X,0,0]);if(ps)glow(ps.x,ps.y,170+20*Math.sin(t*6),[255,235,170],.4);
 // speed motes
 var v=6+150*sm(t/15);ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<MO.length;i++){var m=MO[i],xx=((m.x-X*1.0)%60+60)%60+X-30,A=proj([xx,m.y,m.z]),B=proj([xx-v*.045,m.y,m.z]);if(!A||!B)continue;ctx.strokeStyle='rgba(190,215,255,'+(m.b*.55)+')';ctx.lineWidth=1+m.b*1.6;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke()}
 ctx.restore();
 var b=beta(t);
 txt('10 · THE PUSH',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var pd=proj([-6,0,0]),al=vis('laser',t,6);if(al>0&&pd&&pd.x>40&&pd.x<1040)callout(pd.x,pd.y,pd.x+40,pd.y+260,'LASER STATION','FIRES 45 MIN (TIME-LAPSE)',al);
 var as=vis('sail',t,7);if(as>0&&ps)callout(ps.x,ps.y-40,ps.x+60,ps.y-330,'LIGHT SAIL + CHIP','A THIN MIRROR RIDING LIGHT',as,'#ffe9a8');
 // speed HUD
 var ah=fade('time',t,.6);if(ah>0){ctx.save();ctx.globalAlpha=ah;ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1440,860,130);ctx.strokeStyle='#4dd0ff';ctx.lineWidth=2;ctx.strokeRect(110,1440,860,130);ctx.restore();
  txt('SPEED',140,1490,26,'#7fa8d8','left',ah);txt((b*100).toFixed(1)+'% OF LIGHT',940,1490,40,'#ffffff','right',ah);
  ctx.save();ctx.globalAlpha=ah;ctx.fillStyle='rgba(79,208,255,.25)';ctx.fillRect(140,1512,800,22);ctx.fillStyle='#4dd0ff';ctx.fillRect(140,1512,800*b,22);ctx.restore();
  txt('LOAD 100,000 g  ·  700 MILLION KM OF PUSH',540,1556,22,'#9fe0ff','center',ah)}
 var ad=fade('dist',t,.5);if(ad>0)tagbox('ABOUT THE DISTANCE TO JUPITER',540,330,26,'#ffd23f',ad);
 post(t,.55)}
`,
  view: `var LABELS=[{id:'t1',t:.4},{id:'win',w:'window',t:.8},{id:'rain',w:'rain',t:3.6},{id:'uv',w:'ultraviolet',t:9.2},{id:'ir',w:'infrared',t:11.8},{id:'circle',w:'circle',t:14.5}];
var SKY=mkStars(11,5200);
function render(t){
 var u=sm((t-1.2)/12.5),beta=.9935*u,gam=1/Math.sqrt(1-beta*beta),focal=lerp(620,2750,u),cx=540,cy=880;
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 nebula(31,t,.5);
 if(beta>.5)glow(cx,cy,focal/(gam*beta)*1.25,[90,190,255],.5*Math.pow(beta,6));
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(var i=0;i<SKY.length;i++){var s=SKY[i],d=s.d,ct=d[2],sn=Math.sqrt(Math.max(0,1-ct*ct)),cp=(ct+beta)/(1+beta*ct),spp=sn/(gam*(1+beta*ct)),sh=Math.hypot(d[0],d[1])||1,X=spp*d[0]/sh,Y=spp*d[1]/sh,Z=cp;if(Z<=.01)continue;
  var sx=cx+focal*X/Z,sy=cy-focal*Y/Z;if(sx<-10||sx>W+10||sy<-10||sy>H+10)continue;
  var D=gam*(1+beta*ct),br=clamp(s.b*Math.pow(D,.85),0,1.4),col=D>2?mixc(s.c,[130,200,255],clamp((D-2)/10,0,.85)):D<1?mixc(s.c,[255,140,70],clamp(1-D,0,.8)):s.c,rad=Math.hypot(sx-cx,sy-cy),r=s.s*(.75+.22*Math.log(D+1)/Math.LN2);
  if(beta>.35){var len=beta*Math.min(70,rad*.07),ox=(sx-cx)/(rad||1),oy=(sy-cy)/(rad||1);ctx.strokeStyle=rgba(col,Math.min(1,br)*.3);ctx.lineWidth=r*.9;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+ox*len,sy+oy*len);ctx.stroke()}
  ctx.fillStyle=rgba(col,Math.min(1,br));ctx.beginPath();ctx.arc(sx,sy,r,0,6.283);ctx.fill()}
 ctx.restore();
 var ringR=focal/(gam*Math.max(beta,.05));
 if(beta>.3){ctx.save();ctx.globalAlpha=.55*sm((beta-.3)/.3);ctx.strokeStyle='#9fe0ff';ctx.lineWidth=2.5;ctx.setLineDash([14,10]);ctx.beginPath();ctx.arc(cx,cy,ringR,0,6.283);ctx.stroke();ctx.restore()}
 hl(cx-34,cy,cx+34,cy,'rgba(255,210,63,.9)',2,fade('win',t,.6));hl(cx,cy-34,cx,cy+34,'rgba(255,210,63,.9)',2,fade('win',t,.6));
 txt('12 · THE VIEW',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var ah=fade('win',t,.6);if(ah>0){tagbox('v = '+(beta*100).toFixed(2)+'% OF LIGHT',540,1500,30,'#4dd0ff',ah);txt('TIME SLOWDOWN  x'+gam.toFixed(1)+'   ·   CAMERA ZOOMS TO FOLLOW THE CIRCLE',540,1560,20,'#7fa8d8','center',ah)}
 var ar=vis('rain',t,6);if(ar>0)tagbox('LIKE RAIN STREAKING AT A WINDSHIELD',540,330,26,'#ffffff',ar);
 var au=vis('uv',t,6);if(au>0&&beta>.3)callout(cx+ringR*.7,cy-ringR*.7,cx+ringR*.7+60,cy-ringR*.7-130,'AHEAD: ULTRAVIOLET','17x MORE ENERGY',au,'#8fd0ff');
 var ai=vis('ir',t,6);if(ai>0&&beta>.3)callout(cx-ringR*.8,cy+ringR*.8,cx-ringR*.8-40,cy+ringR*.8+150,'BEHIND: INFRARED','STRETCHED + DIM',ai,'#ffb070');
 var ac=fade('circle',t,.5);if(ac>0&&beta>.3)tagbox('FRONT HALF OF THE SKY, SQUEEZED INTO THIS CIRCLE',540,1420,22,'#ffd23f',ac);
 post(t,.5)}
`,
  stop: `var LABELS=[{id:'t1',t:.4},{id:'brakes',w:'brakes',t:1.4},{id:'energy',w:'energy',t:4.8},{id:'fly',w:'past',t:9.6},{id:'bill',w:'billboard',t:13.4}];
var ST=mkStars(19,1300),PX=380,PY=900,PR=300;
function planetDraw(c,x,y,r,rot){c.save();c.beginPath();c.arc(x,y,r,0,6.283);c.clip();
 var g=c.createLinearGradient(x-r,y,x+r,y);g.addColorStop(0,'#2a3a5a');g.addColorStop(1,'#6e86b8');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 var bands=['rgba(180,150,120,.30)','rgba(90,110,150,.35)','rgba(210,190,160,.25)','rgba(70,90,130,.35)','rgba(190,160,130,.28)'];
 for(var i=0;i<9;i++){var yy=y-r+(i+.5)*(2*r/9)+Math.sin(rot*.5+i)*6;c.fillStyle=bands[i%5];c.fillRect(x-r,yy-r*.07,2*r,r*.14)}
 var sh=c.createRadialGradient(x+r*.55,y-r*.25,r*.1,x+r*.55,y-r*.25,r*1.6);sh.addColorStop(0,'rgba(255,245,225,.55)');sh.addColorStop(.45,'rgba(255,245,225,0)');sh.addColorStop(1,'rgba(0,0,0,.85)');c.fillStyle=sh;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 var at=c.createRadialGradient(x,y,r*.96,x,y,r*1.07);at.addColorStop(0,'rgba(120,180,255,.5)');at.addColorStop(1,'rgba(120,180,255,0)');c.fillStyle=at;c.beginPath();c.arc(x,y,r*1.07,0,6.283);c.fill()}
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 setCam([0,0,0],[0,0,1],900,540,900);nebula(41,t,.7);drawStars(ST,t*.3);
 glow(1000,520,800,[255,225,170],.35);
 planetDraw(ctx,PX+Math.sin(t*.15)*12,PY,PR,t);
 var tf=rev.fly===undefined?1e9:rev.fly,ap=clamp(t/9.6,0,1);
 var pbx=lerp(1010,720,sm(ap)),pby=lerp(380,610,sm(ap));
 var fl=t-tf;
 if(fl<0){ // slow approach: glinting speck
  var gl=.6+.4*Math.sin(t*5),r=3+ap*5;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,245,210,'+gl+')';ctx.beginPath();ctx.arc(pbx,pby,r,0,6.283);ctx.fill();hl(pbx-30,pby,pbx+30,pby,'rgba(255,245,210,.5)',1.5);hl(pbx,pby-30,pbx,pby+30,'rgba(255,245,210,.5)',1.5);ctx.restore();
  glow(pbx,pby,70,[255,235,180],.4);
  var aa=fade('t1',t,.6);hl(pbx-40,pby-40,pbx-110,pby-110,'rgba(159,224,255,'+aa+')',2);txt('PROBE',pbx-116,pby-118,26,'#9fe0ff','right',aa)}
 else if(fl<.45){var u=fl/.45,x=lerp(1180,-220,u),y=lerp(560,640,u);ctx.save();ctx.globalCompositeOperation='lighter';
  for(var k=0;k<5;k++){hl(x,y+k*6-12,x+780,y+k*6-12+(Math.random()*0)-10,'rgba(255,245,215,'+(.5-k*.07)+')',3-k*.4,1)}
  ctx.restore();glow(x,y,110,[255,240,200],.9);
  if(fl>.18&&fl<.3){ctx.save();ctx.globalAlpha=(1-(fl-.18)/.12)*.85;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.restore()}}
 else{ // photo polaroid
  var a=clamp((fl-.45)/.35,0,1),pw=380,ph=440,cxp=730,cyp=1060;ctx.save();ctx.globalAlpha=a;ctx.translate(cxp,cyp+(1-a)*60);ctx.rotate(.07);
  ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=30;ctx.fillStyle='#f3efe4';ctx.fillRect(-pw/2,-ph/2,pw,ph);ctx.shadowBlur=0;
  ctx.fillStyle='#02030a';ctx.fillRect(-pw/2+22,-ph/2+22,pw-44,pw-44);ctx.save();ctx.beginPath();ctx.rect(-pw/2+22,-ph/2+22,pw-44,pw-44);ctx.clip();planetDraw(ctx,-30,-ph/2+22+(pw-44)/2,150,t);ctx.restore();
  ctx.fillStyle='#231b12';ctx.font='900 38px Impact,"Arial Black",sans-serif';ctx.textAlign='center';ctx.fillText('FIRST PHOTO',0,ph/2-52);ctx.font='bold 22px "Courier New",monospace';ctx.fillText('EXPOSURE: 0.03 SEC',0,ph/2-22);
  ctx.fillStyle='rgba(255,226,140,.85)';ctx.fillRect(-60,-ph/2-16,120,34);ctx.restore()}
 txt('14 · THE FLYBY',60,200,26,'#7fa8d8','left',fade('t1',t,.6));
 var ab=fade('brakes',t,.5);if(ab>0)tagbox('BRAKES: NONE',270,360,30,'#ff6a5a',ab);
 var ae=fade('energy',t,.5);if(ae>0)tagbox('STOPPING COSTS AS MUCH ENERGY AS GOING',540,1590,22,'#ffd23f',ae),txt('(SAME AGAIN, IN REVERSE)',540,1625,20,'#ffd23f','center',ae);
 var ai=fade('bill',t,.5);if(ai>0)tagbox('LIKE READING A BILLBOARD FROM A BULLET TRAIN',540,1500,24,'#ffffff',ai);
 post(t,.6)}
`,
};

// ── cinematic (canvas 3D, CPU only) wrapper ─────────────────────────
function cinematicScene(code) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
  canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script>${ENGINE3D}
${code}
boot();
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}

// ── small extra building blocks ─────────────────────────────────────
const card = (x, y, w, h, fill = '#fff', sw = 5, rx = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${THEME.ink}" stroke-width="${sw}"/>`;
const barrel = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-34" width="52" height="68" rx="10" fill="${c}" stroke="${THEME.ink}" stroke-width="5"/><line x1="-26" y1="-14" x2="26" y2="-14" stroke="${THEME.ink}" stroke-width="4"/><line x1="-26" y1="14" x2="26" y2="14" stroke="${THEME.ink}" stroke-width="4"/></g>`;
const bpFrame = (sheet) => `${dr('M20 20 H980 V1440 H20Z', 0, 2.2, 4)}${M(800, 1395, sheet, 24)}${M(800, 1423, 'NOT TO SCALE', 20, THEME.bpSoft)}`;
const plant = (x, y, s = 1, col = '#cfd6de') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 Q-92 -90 -100 -150 H-30 Q-38 -90 -20 0Z" fill="${col}" stroke="${THEME.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M20 0 Q38 -90 30 -150 H100 Q92 -90 110 0Z" fill="${col}" stroke="${THEME.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-130" y="0" width="260" height="60" fill="#8a8f96" stroke="${THEME.ink}" stroke-width="5"/>${puff(-65, -150, 26, 0, -110, 2.4)}${puff(65, -150, 26, 1.2, -110, 2.4)}</g>`;
const sunIcon = (x, y, r = 60) => `<g transform="translate(${x} ${y})"><g ${an('spin', 18, 0, [0, 0])}>${[...Array(12)].map((_, i) => `<line x1="${r + 14}" y1="0" x2="${r + 44}" y2="0" stroke="${THEME.fireHi}" stroke-width="8" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="${r}" fill="${THEME.fireHi}" stroke="${THEME.ink}" stroke-width="6" ${an('pulse', 2)}/></g>`;
const stat = (id, x, y, w, big, sub, t, wd, col = THEME.accent) => ({ id, x, y, w: wd, t, svg: `${card(0, 0, w, 150, '#fff')}${T(w / 2, 82, big, 54, col)}${T(w / 2, 125, sub, 22, THEME.ink, 'middle', FM, 'font-weight="bold"')}` });

const S = [];
const DUR = {};

// ── 0 HOOK — cinematic ──────────────────────────────────────────────
S.push(scene('#000', TTS.hook, cinematicScene(CODE.hook)));

// ── 1 LEAVE EARTH — paper ───────────────────────────────────────────
S.push(scene(THEME.paper, TTS.leave, comicScene({ badge: '1 — LEAVE EARTH', badgeColor: THEME.accent2, groups: [
 { id: 'ground', always: true, svg: `<rect x="-40" y="1290" width="1080" height="200" fill="#8a7f6f"/><rect x="-40" y="1290" width="1080" height="14" fill="#5d6b3a"/>` },
 { id: 'rk', x: 170, y: 1130, w: 'earth', t: .3, svg: `<g ${an('float', 2.4)}><g ${an('shake', .08)}>${rocket(330, 46, { flame: 110 })}</g></g>${puff(-50, 40, 30, 0, -120, 2.2)}${puff(50, 40, 30, 1, -120, 2.2)}` },
 { id: 'b1', w: 'eight', t: 4, svg: `${T(360, 250, 'TO REACH ORBIT', 34, THEME.ink, 'start')}<rect x="360" y="280" width="16" height="64" rx="4" fill="${THEME.accent2}" stroke="${THEME.ink}" stroke-width="4"/>${T(396, 330, '8 KM/S', 50, THEME.accent2, 'start')}` },
 { id: 'b2', w: 'three', t: 8, svg: `${T(360, 470, '99% OF LIGHT SPEED', 34, THEME.ink, 'start')}<rect x="360" y="500" width="590" height="64" rx="4" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="4"/><polygon points="640,494 668,494 648,532 670,570 640,570 660,532" fill="${THEME.paper}" stroke="${THEME.ink}" stroke-width="4"/>${T(655, 640, '297,000 KM/S', 54, THEME.accent)}` },
 { id: 'x', w: 'thirtyeight', t: 10, svg: `<g ${an('pulse', .8)}>${sfx(600, 790, '38,000× FASTER', -4, THEME.accent, 70, '#fff')}</g>` },
 { id: 'trap', w: 'trap', t: 12.5, svg: `${barrel(420, 1060, '#4a90d9', 1.3)}${T(420, 1160, 'FUEL', 28)}${arrow(500, 1060, 590, 1060, THEME.ink, 8)}${barrel(670, 1060, '#4a90d9', 1.3)}${T(670, 1160, 'FUEL', 28)}${arrow(750, 1060, 840, 1060, THEME.ink, 8)}${barrel(900, 1060, '#4a90d9', 1.3)}${T(900, 1160, 'FUEL', 28)}${T(630, 960, 'FUEL CARRIES FUEL CARRIES FUEL', 34, THEME.accent)}<g ${an('pulse', .9)}>${sfx(640, 880, 'THE TRAP!', -5, '#e63946', 60, '#fff')}</g>` }
]})));

// ── 2 THE FUEL TRAP — blueprint ─────────────────────────────────────
S.push(scene('#0f3d7a', TTS.trap, comicScene({ badge: '2 — THE FUEL TRAP', theme: 'blue', groups: [
 { id: 'frame', w: 'mountain', t: .2, svg: bpFrame('FUEL SHEET 02') },
 { id: 'hike', w: 'mountain', t: .5, svg: `${dr('M60 700 L400 330 L540 470 L760 260 L960 700', 0, 2.4, 5)}<g transform="translate(330 470) rotate(-8)">${stickman(0, 0, [-34, 22], [46, -26], { color: THEME.bpLine, wave: false })}<rect x="-58" y="-132" width="38" height="56" rx="9" fill="${THEME.bpHi}" stroke="${THEME.bpLine}" stroke-width="4"/>${M(-39, -98, 'FOOD', 13, '#0f3d7a')}</g>` },
 { id: 'heavy', w: 'heavier', t: 5.2, svg: `<g transform="translate(700 560)"><g ${an('grow', 1)}><rect x="-60" y="-96" width="120" height="150" rx="18" fill="${THEME.bpHi}" stroke="${THEME.bpLine}" stroke-width="5"/>${M(0, -10, 'FOOD', 26, '#0f3d7a')}</g></g>${M(500, 770, 'MORE FOOD = MORE WEIGHT', 30, THEME.bpHi)}` },
 { id: 'chart', w: 'speed', t: 8.5, svg: `${dr('M120 1370 V900 M120 1370 H900', 0, 1.4, 4)}${dr('M120 1360 Q520 1350 700 1250 T860 900', .6, 2.2, 6, THEME.bpHi)}${M(520, 1415, 'SPEED →', 24, THEME.bpLine)}<text x="80" y="1130" font-size="24" font-family="${FM}" font-weight="bold" fill="${THEME.bpLine}" text-anchor="middle" transform="rotate(-90 80 1130)">FUEL NEEDED →</text><circle cx="260" cy="1356" r="12" fill="#7fe0ff"/>${M(260, 1320, 'ORBIT', 22, '#7fe0ff')}${M(800, 880, 'LIGHT SPEED ↑', 24, THEME.bpHi)}` },
 { id: 'univ', w: 'universe', t: 13.4, svg: `<g ${an('pulse', .9)}>${sfx(500, 830, 'MORE THAN THE UNIVERSE', -3, THEME.bpHi, 46, THEME.ink)}</g>${sfx(330, 950, 'ROCKETS: OUT', 3, '#ff5a4a', 60, '#fff')}` }
]})));

// ── 3 ION ENGINES — paper ───────────────────────────────────────────
S.push(scene(THEME.paper, TTS.ions, comicScene({ badge: '3 — SWAP FIRE FOR IONS', badgeColor: THEME.accent2, groups: [
 { id: 'ion', w: 'ions', t: .4, svg: `${card(60, 90, 220, 140, '#e8eefc')}${T(170, 170, 'ION', 46, THEME.accent2)}${T(170, 210, 'ENGINE', 28)}${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="290" cy="${110 + i * 22}" r="8" fill="#2c6bd5" ${an('drift', 1.2, i * .2, 'center', '--dx:160px;')}/>`).join('')}${T(500, 150, 'ATOMS OUT ~10× FASTER', 30, THEME.ink, 'start')}${T(500, 195, 'THAN A CHEMICAL ROCKET', 26, THEME.ink, 'start')}` },
 { id: 'tiny', w: 'tiny', t: 4.2, svg: `${arrow(640, 330, 820, 330, THEME.accent, 5)}${T(730, 300, '50 N', 40, THEME.accent)}<g ${an('wobble', .6)}>${sfx(560, 410, 'TINY PUSH', -4, THEME.accent, 56, '#fff')}</g>` },
 { id: 'jet', w: 'jumbo', t: 6.2, svg: `<ellipse cx="620" cy="800" rx="340" ry="58" fill="#fff" stroke="${THEME.ink}" stroke-width="6"/><polygon points="900,780 990,690 1010,690 960,800" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="6" stroke-linejoin="round"/><polygon points="560,820 760,820 640,980 560,980" fill="#dfe3ea" stroke="${THEME.ink}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="640" cy="945" rx="40" ry="22" fill="#9aa3ae" stroke="${THEME.ink}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${400 + i * 46}" cy="790" r="9" fill="#7fc4ff" stroke="${THEME.ink}" stroke-width="3"/>`).join('')}${stickman(230, 1010, [-30, 20], [78, -60], { sweat: true, wide: false })}<g ${an('shake', .12)}><line x1="310" y1="912" x2="330" y2="800" stroke="${THEME.ink}" stroke-width="5"/></g>${T(620, 1060, '70-TON JUMBO JET', 28, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
 stat('s1', 60, 1150, 280, '70 TONS', 'THE SHIP', 11.2, 'newtons', THEME.ink),
 stat('s2', 360, 1150, 280, '50 N', 'ENGINE THRUST', 11.6, 'newtons', THEME.accent),
 stat('s3', 660, 1150, 300, '39 DAYS', 'TO 2.4 KM/S', 12.6, 'kilometers', THEME.accent2)
]})));

// ── 4 POWER — blueprint ─────────────────────────────────────────────
const eng = (cx, cy, i) => `<g transform="translate(${cx} ${cy})">${dr('M-22 -30 H22 L34 20 H-34 Z', i * .06, .8, 3)}<g transform="translate(0 20)">${flameSvg(34, 12, .2)}</g></g>`;
S.push(scene('#0f3d7a', TTS.power, comicScene({ badge: '4 — HUNGRY ENGINES', theme: 'blue', groups: [
 { id: 'frame', w: 'hungry', t: .2, svg: bpFrame('POWER SHEET 04') },
 { id: 'engs', w: 'hungry', t: .5, svg: `${[...Array(20)].map((_, i) => eng(130 + (i % 10) * 82, 190 + Math.floor(i / 10) * 110, i)).join('')}${M(500, 400, '20 ION ENGINES', 32, THEME.bpHi)}` },
 { id: 'plant', w: 'fifteen', t: 5, svg: `${plant(240, 760, 1.1)}${M(240, 900, '15 MILLION WATTS', 30, THEME.bpHi)}${arrow(240, 440, 240, 590, THEME.bpHi, 6)}` },
 { id: 'no', w: 'trick', t: 8.6, svg: `${dr('M90 560 L400 880 M400 560 L90 880', 0, .8, 12, '#ff5a4a')}${sfx(250, 1000, 'DON\'T CARRY IT', -3, '#ff5a4a', 50, '#fff')}` },
 { id: 'sun', w: 'sun', t: 11.4, svg: `${sunIcon(780, 700, 70)}${plant(780, 1010, .7)}${M(780, 1120, 'PARK THE POWER HERE', 26, THEME.bpHi)}${arrow(560, 620, 680, 680, THEME.bpHi, 6)}${M(560, 590, 'FLY TO IT', 26, THEME.bpLine)}` }
]})));

// ── 6 HEAT — blueprint ──────────────────────────────────────────────
const layer = (x, w, col, label, y2 = 1060) => `${dr(`M${x} 440 H${x + w} V${y2} H${x} Z`, 0, 1.4, 4, col)}<rect x="${x}" y="440" width="${w}" height="${y2 - 440}" fill="${col}" opacity=".18"/>${M(x + w / 2, 420, label, 20, col)}`;
S.push(scene('#0f3d7a', TTS.heat, comicScene({ badge: '6 — SURVIVE THE HEAT', theme: 'blue', groups: [
 { id: 'frame', w: 'heat', t: .2, svg: bpFrame('THERMAL SHEET 06') },
 { id: 'rays', w: 'heat', t: .5, svg: `${[560, 680, 800, 920].map((y, i) => `<line x1="60" y1="${y}" x2="230" y2="${y}" stroke="${THEME.bpHi}" stroke-width="8" stroke-linecap="round" ${an('flow dash', .6, i * .1)}/>`).join('')}${sunIcon(120, 300, 50)}` },
 { id: 'hot', w: 'cooks', t: 4.5, svg: `<g ${an('pulse', .9)}>${card(60, 1130, 300, 130, '#fff')}${T(210, 1195, '283°C', 62, '#e63946')}${T(210, 1235, 'PLAIN PANEL', 22, THEME.ink, 'middle', FM, 'font-weight="bold"')}</g>` },
 { id: 'parker', w: 'parker', t: 7, svg: `${card(400, 1130, 300, 130, '#fff')}${T(550, 1190, 'PARKER PROBE', 32, THEME.ink)}${T(550, 1235, 'SURVIVES WORSE', 24, THEME.accent, 'middle', FM, 'font-weight="bold"')}` },
 { id: 'shade', w: 'shade', t: 10.4, svg: `${layer(260, 60, '#cfd6de', 'SHADE')}` },
 { id: 'glass', w: 'glass', t: 12.4, svg: `${layer(380, 60, '#7fe0ff', 'GLASS')}${M(410, 1100, 'BOUNCES HEAT', 18, '#7fe0ff')}` },
 { id: 'panel', w: 'panel', t: 14, svg: `${layer(500, 90, '#2c6bd5', 'PANEL')}` },
 { id: 'water', w: 'pressurized', t: 14.4, svg: `${layer(650, 60, '#4dd0ff', 'WATER')}<line x1="680" y1="450" x2="680" y2="1050" stroke="#4dd0ff" stroke-width="8" ${an('flow dash', .6)}/>${M(680, 1100, 'LOOP', 18, '#4dd0ff')}` },
 { id: 'rad', w: 'radiator', t: 11, svg: `${layer(790, 120, '#ffb36b', 'RADIATOR')}${[500, 560, 620, 680, 740, 800, 860, 920, 980].map(y => `<line x1="790" y1="${y}" x2="910" y2="${y}" stroke="#ffb36b" stroke-width="4"/>`).join('')}` }
]})));

// ── 7 SCALE — paper ─────────────────────────────────────────────────
S.push(scene(THEME.paper, TTS.scale, comicScene({ badge: '7 — NOW MAKE IT HUGE', badgeColor: THEME.accent, groups: [
 { id: 'ny', w: 'huge', t: .4, svg: `<rect x="60" y="200" width="265" height="265" fill="#e9d9b8" stroke="${THEME.ink}" stroke-width="6"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${86 + i * 46}" y="${420 - (i % 3) * 40 - 30}" width="32" height="${70 + (i % 3) * 40}" fill="#8a8f96" stroke="${THEME.ink}" stroke-width="3"/>`).join('')}${T(192, 520, 'NEW YORK CITY', 26)}${T(192, 552, '783 KM²', 30, THEME.accent)}` },
 { id: 'st', w: 'thousand', t: 1.8, svg: `<rect x="400" y="185" width="300" height="300" fill="#2c4a8a" stroke="${THEME.ink}" stroke-width="6"/>${[...Array(5)].map((_, i) => `<line x1="${400 + i * 60}" y1="185" x2="${400 + i * 60}" y2="485" stroke="#9fc4ff" stroke-width="2"/><line x1="400" y1="${185 + i * 60}" x2="700" y2="${185 + i * 60}" stroke="#9fc4ff" stroke-width="2"/>`).join('')}${T(550, 520, 'ONE SOLAR FIELD', 26)}${T(550, 552, '1,000 KM²', 30, THEME.accent)}` },
 { id: 'tw', w: 'trillion', t: 6, svg: `<g ${an('pulse', 1.4)}>${card(60, 640, 880, 160, '#fff')}${T(500, 725, '5.5 TRILLION WATTS', 64, THEME.accent)}${T(500, 775, 'FROM A SINGLE STATION', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}</g>` },
 { id: 'third', w: 'third', t: 9, svg: `${T(500, 880, 'ALL HUMAN ENERGY USE', 28, THEME.ink, 'middle', FM, 'font-weight="bold"')}<rect x="80" y="900" width="840" height="60" rx="8" fill="#fff" stroke="${THEME.ink}" stroke-width="5"/><rect x="80" y="900" width="280" height="60" rx="8" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="5" ${an('growx', 1.2, 0, 'left')}/>${T(220, 1000, '≈ ONE THIRD', 34, THEME.accent)}` },
 { id: 'years', w: 'two', t: 13, svg: `${card(80, 1060, 380, 190, '#fff')}${T(270, 1135, '4 STATIONS', 40)}${T(270, 1190, '× 2 YEARS', 40, THEME.accent2)}${arrow(480, 1155, 560, 1155, THEME.ink, 8)}${card(580, 1060, 340, 190, '#fff')}${T(750, 1135, '≈ 1 YEAR', 44, THEME.accent)}${T(750, 1190, 'OF WORLD ENERGY', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
 { id: 'ton', w: 'ton', t: 16.5, svg: `<g ${an('pulse', .8)}>${sfx(500, 1340, 'FOR ONE TON!', -3, THEME.accent, 64, '#fff')}</g>` }
]})));

// ── 8 SHRINK — blueprint ────────────────────────────────────────────
S.push(scene('#0f3d7a', TTS.shrink, comicScene({ badge: '8 — SHRINK THE PASSENGER', theme: 'blue', groups: [
 { id: 'frame', w: 'cheat', t: .2, svg: bpFrame('PAYLOAD SHEET 08') },
 { id: 'ship', w: 'passenger', t: 2.2, svg: `${dr('M200 560 H340 V760 H200 Z', 0, 1.2, 5)}${dr('M160 620 H200 M340 620 H380 M160 700 H200 M340 700 H380', .6, .8, 5, THEME.bpSoft)}${M(270, 810, 'BIG SHIP', 26)}${M(270, 845, '10 TONS', 30, THEME.bpHi)}` },
 { id: 'kg', w: 'kilogram', t: 3.6, svg: `${dr('M640 700 H700 V740 H640 Z', 0, .8, 4)}${dr('M620 620 H720 V700 H620 Z', .3, .8, 3, THEME.bpSoft)}${M(670, 810, 'PROBE', 26)}${M(670, 845, '1 KG', 30, THEME.bpHi)}` },
 { id: 'e', w: 'electricity', t: 9, svg: `<g ${an('pulse', 1.4)}>${card(60, 940, 880, 170, '#fff')}${T(500, 1025, '0.7 EXAJOULES', 64, THEME.accent)}${T(500, 1075, '≈ 2 DAYS OF THE WORLD\'S ELECTRICITY', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}</g>` },
 { id: 'few', w: 'few', t: 12, svg: `${M(500, 1180, 'STATIONS SAVE IT UP IN A FEW DAYS', 26, THEME.bpHi)}` },
 { id: 'swarm', w: 'swarm', t: 14, svg: `${[...Array(60)].map((_, i) => `<g ${an('drift', 4 + (i % 5), -i * .3, 'center', `--dx:${700 + (i % 7) * 40}px;`)}><circle cx="${60 + (i * 13) % 200}" cy="${1260 + (i % 6) * 18}" r="5" fill="${THEME.bpHi}"/></g>`).join('')}${M(420, 1345, 'A SWARM OF TINY PROBES', 30, THEME.bpLine)}` }
]})));

// ── 9 THE SHOVE — paper ─────────────────────────────────────────────
const gbar = (id, x, h, col, big, sub, wd, t) => ({ id, x, y: 1320, w: wd, t, svg: `<rect x="-70" y="${-h}" width="140" height="${h}" rx="8" fill="${col}" stroke="${THEME.ink}" stroke-width="6" ${an('growy', 1.4, 0, 'bottom')}/>${T(0, -h - 70, big, 44, col === '#e63946' ? '#e63946' : THEME.ink)}${T(0, -h - 36, sub, 22, THEME.ink, 'middle', FM, 'font-weight="bold"')}` });
S.push(scene(THEME.paper, TTS.shove, comicScene({ badge: '9 — THE SHOVE', badgeColor: THEME.accent, groups: [
 { id: 'axis', always: true, svg: `<line x1="40" y1="1320" x2="960" y2="1320" stroke="${THEME.ink}" stroke-width="6"/>${T(500, 1370, 'LOG SCALE · EACH STEP UP = 10× MORE', 22, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
 gbar('rail', 770, 1020, '#e63946', '4.5 BILLION G', 'THOUSAND-KM RAILGUN', 'railgun', .5),
 gbar('pilot', 170, 110, '#2c6b5a', '9 G', 'PILOT BLACKS OUT', 'pilot', 6),
 gbar('chip', 470, 560, '#ffb347', '~100,000 G', 'TOUGHEST CHIPS', 'chips', 8.5),
 { id: 'gentle', w: 'gentle', t: 12.5, svg: `<g ${an('pulse', .9)}>${sfx(300, 520, 'PUSH GENTLY. PUSH LONG.', -3, THEME.accent2, 46, '#fff')}</g>` }
]})));

// ── 11 TIME BENDS — blueprint ───────────────────────────────────────
const clock = (cx, cy, label, hand, col) => `<circle cx="${cx}" cy="${cy}" r="170" fill="none" stroke="${THEME.bpLine}" stroke-width="6"/>${[...Array(12)].map((_, i) => `<line x1="${cx}" y1="${cy - 150}" x2="${cx}" y2="${cy - 130}" stroke="${THEME.bpSoft}" stroke-width="5" transform="rotate(${i * 30} ${cx} ${cy})"/>`).join('')}<g ${an('spin', hand, 0, [cx, cy])}><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 135}" stroke="${col}" stroke-width="9" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="12" fill="${col}"/>${M(cx, cy - 205, label, 32, col)}`;
S.push(scene('#0f3d7a', TTS.time, comicScene({ badge: '11 — TIME BENDS', theme: 'blue', groups: [
 { id: 'frame', w: 'stretches', t: .2, svg: bpFrame('RELATIVITY SHEET 11') },
 { id: 'ce', w: 'slow', t: 3.6, svg: `${clock(270, 480, 'EARTH', 0.9, THEME.bpHi)}` },
 { id: 'cp', w: 'slow', t: 4, svg: `${clock(730, 480, 'PROBE', 8, '#7fe0ff')}` },
 { id: 'e4', w: 'four', t: 7.6, svg: `${M(270, 740, '4.5 YEARS', 48, THEME.bpHi)}` },
 { id: 'p6', w: 'six', t: 11, svg: `${M(730, 740, '6 MONTHS', 48, '#7fe0ff')}` },
 { id: 'sq', w: 'squeezed', t: 14.4, svg: `${M(500, 880, 'THE DISTANCE GETS SQUEEZED', 28, THEME.bpLine)}${M(150, 960, 'EARTH MEASURES', 22, THEME.bpSoft, 'start')}<rect x="150" y="980" width="760" height="40" fill="${THEME.bpHi}" ${an('growx', 1, 0, 'left')}/>${M(150, 1100, 'THE PROBE SEES', 22, THEME.bpSoft, 'start')}<rect x="150" y="1120" width="86" height="40" fill="#7fe0ff" ${an('growx', 1.6, .6, 'left')}/>${M(520, 1150, '÷ 9', 40, '#7fe0ff', 'start')}` }
]})));

// ── 13 DUST — paper ─────────────────────────────────────────────────
S.push(scene(THEME.paper, TTS.dust, comicScene({ badge: '13 — DUST', badgeColor: '#e63946', groups: [
 { id: 'd1', w: 'dust', t: .4, svg: `<circle cx="150" cy="300" r="5" fill="${THEME.ink}"/>${T(150, 380, '1/1000 MM', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
 { id: 'bullet', w: 'bullet', t: 3.6, svg: `${arrow(230, 300, 380, 300, THEME.ink, 7)}<g transform="translate(520 300)"><path d="M-70 -18 H30 Q80 -18 80 0 Q80 18 30 18 H-70 Z" fill="#c8a24a" stroke="${THEME.ink}" stroke-width="5"/></g>${T(520, 380, 'LIKE A BULLET', 34, THEME.accent)}` },
 { id: 'd2', w: 'hundredth', t: 6.6, svg: `<circle cx="150" cy="600" r="12" fill="${THEME.ink}"/>${T(150, 680, '1/100 MM', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}` },
 { id: 'gren', w: 'grenade', t: 8, svg: `${arrow(230, 600, 380, 600, THEME.ink, 7)}<g transform="translate(520 600)"><circle r="46" fill="#5d6b3a" stroke="${THEME.ink}" stroke-width="6"/><rect x="-14" y="-72" width="28" height="30" fill="#8a8f96" stroke="${THEME.ink}" stroke-width="5"/><path d="M14 -64 q40 -20 52 16" fill="none" stroke="${THEME.ink}" stroke-width="5"/></g>${T(520, 700, 'LIKE A HAND GRENADE', 34, THEME.accent)}` },
 { id: 'near', w: 'nearly', t: 11.4, svg: `<g ${an('pulse', .9)}>${sfx(500, 820, 'NEARLY EMPTY ≠ EMPTY', -3, '#e63946', 54, '#fff')}</g>` },
 { id: 'shield', w: 'shield', t: 13.4, svg: `<g transform="translate(330 1080)"><polygon points="0,-90 -60,0 0,90 40,60 40,-60" fill="#bfe6ff" stroke="${THEME.ink}" stroke-width="6" stroke-linejoin="round"/>${T(-10, 150, 'ICE SHIELD', 28)}${sparks(-70, 0, 8, THEME.fireHi, 26, .5)}</g><g transform="translate(460 1080)"><rect x="0" y="-60" width="120" height="120" fill="#c9ced6" stroke="${THEME.ink}" stroke-width="6"/><rect x="120" y="-40" width="26" height="80" fill="#2c6bd5" stroke="${THEME.ink}" stroke-width="5"/>${T(60, 150, 'PROBE', 28)}</g>` },
 { id: 'k', w: 'thousand', t: 16.2, svg: `${[...Array(40)].map((_, i) => `<circle cx="${640 + (i % 10) * 32}" cy="${1010 + Math.floor(i / 10) * 32}" r="9" fill="${i % 7 === 0 ? '#e63946' : THEME.accent2}" opacity="${i % 7 === 0 ? .35 : 1}"/>`).join('')}${T(800, 1170, 'SEND A THOUSAND', 30, THEME.ink)}${T(800, 1210, 'SOME WILL SURVIVE', 24, THEME.accent2, 'middle', FM, 'font-weight="bold"')}` }
]})));

// ── 15 PEOPLE — paper ───────────────────────────────────────────────
S.push(scene(THEME.paper, TTS.people, comicScene({ badge: '15 — AND HUMANS?', badgeColor: THEME.accent2, groups: [
 { id: 'ax', w: 'human', t: .3, svg: `<line x1="100" y1="1180" x2="940" y2="1180" stroke="${THEME.ink}" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<line x1="${100 + i * 100}" y1="1170" x2="${100 + i * 100}" y2="1190" stroke="${THEME.ink}" stroke-width="4"/>${T(100 + i * 100, 1225, i, 24, THEME.ink, 'middle', FM, 'font-weight="bold"')}`).join('')}${T(520, 1275, 'LIGHT-YEARS FROM EARTH', 26, THEME.ink, 'middle', FM, 'font-weight="bold"')}<circle cx="100" cy="1180" r="24" fill="#2c6bd5" stroke="${THEME.ink}" stroke-width="5"/>${T(100, 1140, 'EARTH', 22)}` },
 { id: 'run', w: 'gentle', t: 3, svg: `${T(500, 400, 'RUNWAY FOR A GENTLE 1 G PUSH', 34, THEME.ink)}<rect x="100" y="430" width="700" height="80" rx="6" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="5" ${an('growx', 1.6, 0, 'left')}/>${T(450, 485, '≈ 7 LIGHT-YEARS', 44, '#fff')}` },
 { id: 'star', w: 'farther', t: 8.4, svg: `<line x1="537" y1="540" x2="537" y2="1180" stroke="${THEME.accent2}" stroke-width="5" stroke-dasharray="14 10"/><polygon points="537,1100 549,1128 580,1132 556,1152 563,1182 537,1166 511,1182 518,1152 494,1132 525,1128" fill="${THEME.fireHi}" stroke="${THEME.ink}" stroke-width="4" transform="translate(0 -90)"/>${T(537, 960, 'NEAREST STAR: 4.4 LY', 28, THEME.accent2)}<g ${an('pulse', .9)}>${sfx(500, 700, 'LONGER THAN THE TRIP!', -3, '#e63946', 50, '#fff')}</g>` },
 { id: 'home', x: 150, y: 1010, w: 'stay', t: 12, svg: `${stickman(0, 0, [-30, 10], [56, -64], { wave: true, wide: true })}${T(40, 60, 'STAY HOME', 30, THEME.accent, 'middle')}` },
 { id: 'sw', x: 700, y: 930, w: 'swarm', t: 14, svg: `${[...Array(14)].map((_, i) => `<g ${an('drift', 2.4, -i * .2, 'center', '--dx:160px;')}><circle cx="${(i % 4) * 14}" cy="${Math.floor(i / 4) * 16}" r="5" fill="${THEME.accent2}"/></g>`).join('')}${T(60, 120, 'THE SWARM GOES FIRST', 26, THEME.accent2, 'middle', FM, 'font-weight="bold"')}` }
]})));

// ── 16 VERDICT + CTA — paper ────────────────────────────────────────
const row = (id, y, label, val, col, wd, t) => ({ id, y, w: wd, t, svg: `${card(80, 0, 840, 120, '#fff')}${T(120, 74, label, 30, THEME.ink, 'start', FM, 'font-weight="bold"')}${T(880, 78, val, 40, col, 'end')}` });
S.push(scene(THEME.paper, TTS.verdict, comicScene({ badge: 'SO… POSSIBLE?', badgeColor: THEME.accent, groups: [
 row('r1', 200, 'ON PAPER', 'YES', THEME.accent2, 'paper', .4),
 row('r2', 350, 'PHYSICS', 'ALLOWED', THEME.accent2, 'physics', 3.4),
 row('r3', 500, 'ENGINEERING', 'WILD', '#d98b00', 'engineering', 5.6),
 row('r4', 650, 'STARSHOT (REAL)', '20% LIGHT SPEED', THEME.accent, 'starshot', 11.6),
 { id: 'next', w: 'stop', t: 15.2, svg: `<g transform="translate(500 920)"><g ${an('pulse', 1)}>${card(-340, -60, 680, 120, THEME.highlight)}${T(0, 20, 'NEXT TIME: HOW DO YOU STOP?', 36)}</g></g>` },
 { id: 'sub', w: 'subscribe', t: 17.2, svg: `<g transform="translate(500 1180)"><g ${an('pulse', .8)}><rect x="-210" y="-48" width="420" height="96" rx="18" fill="${THEME.accent}" stroke="${THEME.ink}" stroke-width="7"/>${T(0, 20, 'SUBSCRIBE', 58, '#fff')}</g></g><g transform="translate(850 1150)"><g ${an('wobble', .5, 0, [0, -60])}><path d="M-44 20 L-44 -20 Q-44 -64 0 -64 Q44 -64 44 -20 L44 20 Z" fill="${THEME.highlight}" stroke="${THEME.ink}" stroke-width="7"/><circle cx="0" cy="34" r="12" fill="${THEME.ink}"/></g></g>` }
]})));

// ── cinematic scenes, interleaved with the explainer scenes ─────────
const RING  = scene('#000', TTS.ring,  cinematicScene(CODE.ring));
const LASER = scene('#000', TTS.laser, cinematicScene(CODE.laser));
const VIEW  = scene('#000', TTS.view,  cinematicScene(CODE.view));
const STOP  = scene('#000', TTS.stop,  cinematicScene(CODE.stop));
// S so far = [hook, leave, trap, ions, power, heat, scale, shrink, shove, time, dust, people, verdict]
const ORDER = [S[0], S[1], S[2], S[3], S[4], RING, S[5], S[6], S[7], S[8], LASER, S[9], VIEW, S[10], STOP, S[11], S[12]];

// ── export ──────────────────────────────────────────────────────────
const TRANS = ['fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'wipe-left', 'fade'];
module.exports = {
    output: { title: 'light-speed-99-percent', format: 'portrait', fps: 30, crf: 23, preset: 'medium' },
    defaults: { voice: 'bm_george', speed: 0.94, transition: 'fade', transitionDuration: 0.3 },
    scenes: ORDER.map((s, i) => Object.assign(s, { transition: TRANS[i] || 'fade' })),
};
