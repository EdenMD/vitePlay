// How to Write a Good Composition | ZIMSEC O Level English (4005/1) | 1920x1080
// Run: gh workflow run "Generate Video" -f config=config.composition.js

const VOICE_URL = 'https://files.catbox.moe/k65tha.aac';

// Download the voice once, trim leading silence, even out loudness, make mono WAV.
// If anything is unavailable (e.g. Studio preview), the URL is used as it is.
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
    console.log('[voice] prepared ' + wav);
    return wav;
  } catch (e) {
    console.log('[voice] using URL directly: ' + e.message);
    return VOICE_URL;
  }
}

// ---------- in-page renderer (everything is a function of video time t) ----------
function runtime(d) {
  const c = document.getElementById('c'), x = c.getContext('2d');
  const Y = '#ffd23f', G = '#3ee089', R = '#ff5d6c', B = '#4cc9f0', W = '#fff';
  const COL = [Y, B, G, R, '#c77dff'];
  const seen = {};
  const clamp = v => Math.max(0, Math.min(1, v));
  const pop = a => { a = clamp(a / 0.5); return 1 + 2.7 * Math.pow(a - 1, 3) + 1.7 * Math.pow(a - 1, 2); };
  function wrap(s, max, font) {
    x.font = font; const out = []; let l = '';
    s.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (x.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; });
    out.push(l); return out;
  }
  function box(px, py, w, h, fill) { x.fillStyle = fill; x.beginPath(); x.roundRect(px, py, w, h, 22); x.fill(); }
  // tiny 3D engine: rotated boxes, painter's sort
  let faces = [];
  function cube(cx, cy, cz, w, h, depth, col) {
    const v = [];
    for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? w : -w) / 2, cy + (i & 2 ? h : -h) / 2, cz + (i & 4 ? depth : -depth) / 2]);
    [[0,1,3,2,.7],[5,4,6,7,.7],[4,0,2,6,.55],[1,5,7,3,.85],[2,3,7,6,1],[4,5,1,0,.4]].forEach(f => faces.push({ p: f.slice(0, 4).map(i => v[i]), s: f[4], col }));
  }
  function flush(yaw, ox, oy) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw), tc = Math.cos(.38), ts = Math.sin(.38);
    faces.map(f => {
      const q = f.p.map(([a, b, z]) => {
        const rx = a * cs - z * sn, rz = a * sn + z * cs;
        const ry = b * tc + rz * ts, dz = rz * tc - b * ts, k = 1400 / (1400 + dz);
        return [ox + rx * k, oy - ry * k, dz];
      });
      return { q, z: q.reduce((s, p) => s + p[2], 0), f };
    }).sort((a, b) => b.z - a.z).forEach(o => {
      x.beginPath(); o.q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
      const n = parseInt(o.f.col.slice(1).padEnd(6, 'f'), 16);
      x.fillStyle = 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(v => v * o.f.s | 0) + ')';
      x.fill(); x.strokeStyle = '#08111f'; x.lineWidth = 3; x.stroke();
    });
    faces = [];
  }
  const shown = (i, t) => { const it = d.items[i]; return seen[i] === undefined ? (t >= it.t ? t - it.t : -1) : t - seen[i]; };

  function house(t) {   // Plan = foundation, then introduction, body, conclusion
    const sizes = [[520, 60, 340], [380, 120, 260], [380, 120, 260], [460, 80, 320]];
    let y = -200;
    d.items.forEach((it, i) => {
      const a = shown(i, t), s = sizes[i] || sizes[1];
      if (a >= 0) cube(0, y + s[1] / 2 + (1 - clamp(a * 2)) * 400, 0, s[0], s[1], s[2], COL[i]);
      y += s[1] + 8;
    });
    flush(-.6 + t * .12, 500, 640);
  }
  function kombi(t) {   // the composition is a kombi on a planned route
    for (let i = -4; i < 6; i++) cube(i * 190 - (t * 160) % 190, -150, 0, 100, 8, 24, W);
    cube(0, 0, 0, 470, 170, 220, '#f4f4f4'); cube(0, -15, 0, 476, 34, 226, R);
    for (let i = -1; i < 2; i++) cube(i * 130, 48, 0, 100, 60, 228, B);
    [-150, 150].forEach(a => [-112, 112].forEach(z => cube(a, -100, z, 80, 80, 30, '#222222')));
    flush(-.5 + Math.sin(t * .5) * .25, 500, 620);
  }

  function draw(t) {
    const g = x.createLinearGradient(0, 0, 1920, 1080); g.addColorStop(0, '#0b1730'); g.addColorStop(1, '#1d0f3a');
    x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 2;
    for (let i = (t * 20) % 80; i < 1920; i += 80) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1080); x.stroke(); }
    x.textBaseline = 'top'; x.textAlign = 'left';
    x.fillStyle = Y; x.font = '900 34px Arial'; x.fillText(d.tag, 80, 46);
    wrap(d.title, 1760, '900 76px Arial').forEach((l, i) => { x.fillStyle = W; x.fillText(l, 80, 92 + i * 84); });
    const is3d = d.kind === 'house' || d.kind === 'kombi';
    if (d.kind === 'house') house(t);
    if (d.kind === 'kombi') kombi(t);
    const left = is3d ? 1000 : 80, width = is3d ? 840 : (d.img ? 1010 : 1760);
    const size = d.items.length > 4 ? 36 : 42, font = '700 ' + size + 'px Arial';
    let y = 240;
    d.items.forEach((it, i) => {
      const a = shown(i, t); if (a < 0) return;
      const lines = wrap(it.s, width - 90, font), h = lines.length * (size + 12) + 42;
      const col = it.s.startsWith('✗') ? R : it.s.startsWith('✓') ? G : COL[i % 5];
      x.save(); x.globalAlpha = clamp(a * 3); x.translate((1 - pop(a)) * -90, 0);
      box(left, y, width, h, 'rgba(255,255,255,.1)'); box(left, y, 14, h, col);
      x.fillStyle = W; x.font = font; lines.forEach((l, j) => x.fillText(l, left + 46, y + 24 + j * (size + 12)));
      x.restore(); y += h + 20;
    });
    if (d.img) box(1160, 230, 690, 690, Y);   // frame for the AI image drawn on top
    if (d.foot) wrap(d.foot, 1700, 'italic 700 40px Arial').forEach((l, i) => { x.textAlign = 'center'; x.fillStyle = Y; x.fillText(l, 960, 960 + i * 48); });
  }
  window.addEventListener('apexframe', e => {
    const t = +e.detail.t || 0, w = String(e.detail.word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    d.items.forEach((it, i) => { if (it.cue && w === it.cue && seen[i] === undefined && t > it.t - 2.5) seen[i] = t; });
    draw(t);
  });
  draw(0); document.body.setAttribute('data-ready', '1');
}

const clean = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');

// S(tag, title, narration, [[cardText, cueWord]], options)
function S(tag, title, say, items, o = {}) {
  const words = say.split(/\s+/).map(clean);
  let last = 0;
  const data = {
    tag, title, kind: o.kind || 'cards', img: !!o.img, foot: o.foot || '',
    items: items.map(([s, cue], i) => {
      const k = cue ? words.indexOf(clean(cue)) : -1;
      const t = Math.max(last + 0.4, k >= 0 ? k / 2.4 : 0.6 + i * 2.5);
      last = t;
      return { s, cue: cue ? clean(cue) : '', t };
    }),
  };
  const html = '<!doctype html><meta charset="utf-8"><body style="margin:0"><canvas id="c" width="1920" height="1080"></canvas>' +
    '<script>(' + runtime.toString() + ')(' + JSON.stringify(data).replace(/</g, '\\u003c') + ')</script></body>';
  const layers = [{ type: 'html-record', html, audioSync: true, frameAccurate: true, cursor: false,
    waitFor: '[data-ready="1"]', fps: 30, viewport: { width: 1920, height: 1080 },
    x: 0, y: 0, width: 1920, height: 1080, fit: 'cover' }];
  if (o.img) layers.push({ type: 'ai-image', style: 'illustration', seed: o.seed,
    prompt: 'flat 2D cartoon, thick outlines, bright colours, Zimbabwean setting, ' + o.img,
    negative: 'text, letters, watermark', genWidth: 1024, genHeight: 1024,
    x: 1175, y: 245, width: 660, height: 660, fit: 'cover' });
  return { transition: o.tr || 'fade', lyricsTiming: 'whisperx', captions: false,
    tts: { text: say, exaggeration: o.ex || 0.65, cfgWeight: o.cfg || 0.4, pauseAfter: 0.4 }, layers };
}

const scenes = [
  S('THE HOOK', 'Your composition is crying. Can you hear it?',
    'Stop! Put that pen down. You read the question, you panicked, and you started writing, one day I woke up early in the morning. My friend, the examiner has met that morning a thousand times. He is tired of it!',
    [['✗ “One day I woke up early in the morning…”', 'writing'], ['The examiner: “Not again!”', 'tired']],
    { img: 'a tired exam marker yawning behind a mountain of answer booklets', seed: 11, ex: 0.85, cfg: 0.35 }),
  S('THE PROMISE', 'Write a composition people WANT to read',
    'Today I will show you how to plan, start, build and finish a composition. And no big scary words. If you can tell your friend what happened at the borehole, you can do this.',
    [['1. Plan', 'plan'], ['2. Start', 'start'], ['3. Build', 'build'], ['4. Finish', 'finish']],
    { img: 'two happy students chatting beside a village borehole', seed: 12 }),
  S('KNOW THE GAME', 'Paper 1, Section A',
    'First, know the game. In Paper One, Section A, you choose one topic. You write three hundred and fifty to four hundred and fifty words. It is worth thirty marks, and you should spend about fifty minutes.',
    [['Choose ONE topic', 'choose'], ['350 to 450 words', 'words'], ['30 marks', 'thirty'], ['About 50 minutes', 'minutes']],
    { foot: 'Playing without knowing the rules is how goalkeepers score own goals.', ex: 0.55 }),
  S('THE BIG IDEA', 'A composition is a kombi ride',
    'Think of your composition as a kombi ride. You are the driver. The reader is your passenger. A good driver knows the destination before starting the engine. A bad driver says, get in, we shall see! Would you board that kombi?',
    [['Driver = YOU', 'driver'], ['Passenger = the reader', 'passenger'], ['Destination = your ending', 'destination'], ['No route = lost passenger', 'board']],
    { kind: 'kombi', ex: 0.8, cfg: 0.35 }),
  S('STEP 1', 'Choose your topic wisely',
    'Do not marry the first topic that smiles at you. Read all of them. Then ask, which one gives me real pictures in my head? Which one do I have the vocabulary for? Pick the one you can see, not the one that sounds clever.',
    [['Read ALL the topics', 'read'], ['Can I see it in my head?', 'pictures'], ['Do I have the words for it?', 'vocabulary'], ['✓ Pick what you can show, not show off', 'clever']],
    { img: 'a student at a crossroads with many signposts, thinking hard', seed: 13 }),
  S('KNOW YOUR TYPE', 'What is the question asking for?',
    'Next, know what animal you are dealing with. A narrative tells a story. A descriptive paints a picture. An argumentative takes a side and defends it. A discussion weighs both sides before judging. Feed a goat like a lion and there is trouble.',
    [['Narrative: tell a story', 'narrative'], ['Descriptive: paint a picture', 'descriptive'], ['Argumentative: take a side', 'argumentative'], ['Discursive: weigh both sides', 'discussion']],
    { img: 'a confused goat being served a plate of meat by a student', seed: 14 }),
  S('STEP 2', 'Plan for five minutes',
    'Now plan. Five minutes only. You would not build a house by throwing bricks into the air. The plan is your foundation. Then the introduction. Then the body. And finally the conclusion, which is your roof.',
    [['Plan (foundation)', 'foundation'], ['Introduction', 'introduction'], ['Body (the rooms)', 'body'], ['Conclusion (the roof)', 'roof']],
    { kind: 'house' }),
  S('WORKED EXAMPLE', 'Topic: A day I will never forget',
    'Watch me plan. Topic, a day I will never forget. My story, the day our goat ate my examination registration money. Opening, the goat is chewing. Middle, the chase. Climax, I grab half a note. Ending, what I learnt about carelessness.',
    [['Opening: the goat is chewing…', 'opening'], ['Middle: the chase', 'chase'], ['Climax: I grab HALF a note', 'climax'], ['Ending: what I learnt', 'ending']],
    { img: 'a cheeky goat chewing banknotes while a shocked student runs towards it', seed: 15, ex: 0.75 }),
  S('STEP 3', 'Hook them in the first line',
    'Your first line is a fishing hook. No worm, no fish! You can start with action. With speech. With a question. Or with a surprise. Listen. Spit it out, I screamed, but the goat only chewed faster. Now you want to know more, don’t you?',
    [['Action', 'action'], ['Speech', 'speech'], ['Question', 'question'], ['✓ “Spit it out!” I screamed, but the goat only chewed faster.', 'spit']],
    { img: 'a fisherman pulling a surprised exam marker with a fishing rod', seed: 16, ex: 0.85, cfg: 0.35 }),
  S('STEP 4', 'One paragraph, one job',
    'Each paragraph has one job, like plates at a wedding. You do not pour the rice, the chicken, the jelly and the tea onto one plate. When the time, place, person or idea changes, start a new paragraph.',
    [['New time? New paragraph', 'time'], ['New place? New paragraph', 'place'], ['New person or speaker? New paragraph', 'person'], ['New idea? New paragraph', 'idea']],
    { img: 'a funny wedding plate overflowing with rice, chicken, jelly and tea all mixed', seed: 17 }),
  S('STEP 5', 'Show, don’t just tell',
    'Do not tell me you were scared. Make me feel it. Instead of, I was very scared, write, my knees knocked together and my mouth went as dry as October soil. One sentence, and the reader is sweating with you.',
    [['✗ I was very scared.', 'scared'], ['✓ My knees knocked together.', 'knees'], ['✓ My mouth went as dry as October soil.', 'mouth']],
    { img: 'a frightened boy with shaking knees on dry cracked October earth under a hot sun', seed: 18, ex: 0.8 }),
  S('WORD POWER', 'Do not overuse “said”, “went”, “nice”',
    'Vocabulary is relish. Plain sadza every day, and people complain. So the goat did not just go. It trotted. I did not just say. I pleaded. But be careful! A big word used wrongly is like salt in your tea.',
    [['went → trotted, crept, dashed', 'trotted'], ['said → pleaded, whispered, snapped', 'pleaded'], ['✗ Big words you do not understand', 'salt']],
    { img: 'a man grimacing after drinking very salty tea, a plate of sadza and relish on the table', seed: 19, ex: 0.75 }),
  S('SILENT KILLER', 'Keep your tense steady',
    'Here is a silent mark killer. Tense jumping. I ran to the kraal and I see the goat and it will eat. Are we in yesterday, today, or next week? Stay in the past for a past story.',
    [['✗ I ran to the kraal and I see the goat and it will eat.', 'ran'], ['✓ I ran to the kraal and saw the goat eating.', 'past']],
    { foot: 'Your reader did not buy a ticket for time travel.' }),
  S('PUNCTUATION', 'Full stops are robots on the road',
    'Full stops are the robots on your road. Ignore them and there is a crash. I chased the goat it jumped the fence my mother shouted. Three crashes! Give every idea its own stop. For speech, put the spoken words inside inverted commas.',
    [['✗ I chased the goat it jumped the fence my mother shouted', 'chased'], ['✓ I chased the goat. It jumped the fence. My mother shouted.', 'stop'], ['✓ “Catch it!” she cried.', 'speech']],
    { img: 'a traffic light on a road with sentences as colourful cars crashing into each other, no words', seed: 20 }),
  S('STEP 6', 'End like you meant it',
    'Now the ending. Please, do not write, and then I woke up, it was all a dream. The examiner will want to cry. End with a lesson, a feeling, or a twist. For example, I still greet that goat politely. After all, it is carrying my money.',
    [['✗ “…it was all a dream.”', 'dream'], ['A lesson, a feeling or a twist', 'twist'], ['✓ “I still greet that goat politely. After all, it is carrying my money.”', 'greet']],
    { img: 'a student politely bowing to a fat smug goat', seed: 21, ex: 0.85, cfg: 0.35 }),
  S('STEP 7', 'Proofread: five minutes',
    'Keep five minutes to proofread. Read slowly, as if you are your strictest teacher. Check spelling. Check tense. Check full stops and capital letters. Check that you answered the topic. Cancel neatly and correct.',
    [['Spelling', 'spelling'], ['Tense', 'tense'], ['Full stops and capitals', 'capital'], ['Did I answer the topic?', 'topic']],
    { img: 'a student with a giant magnifying glass checking an exam paper', seed: 22, ex: 0.55 }),
  S('YOUR 50 MINUTES', 'The time budget',
    'So here is your fifty minutes. Five to choose and plan. Forty to write. Five to proofread. Spend thirty minutes choosing a topic, and you will be writing your conclusion on the bus home!',
    [['5 min: choose and plan', 'choose'], ['40 min: write', 'write'], ['5 min: proofread', 'proofread']],
    { foot: 'A suggested split. Practise it before the exam.' }),
  S('YOUR TURN', 'Which opening wins, A or B?',
    'Your turn. Think! Opening A. It was a nice day and I was very happy. Opening B. The headmaster was holding my shoe, and he was not smiling. Which one makes you lean forward? And why? Pause the video and decide.',
    [['A: “It was a nice day and I was very happy.”', 'nice'], ['B: “The headmaster was holding my shoe, and he was not smiling.”', 'headmaster'], ['Pause. Decide. Say WHY.', 'pause']],
    { img: 'a serious headmaster holding a single school shoe', seed: 23, ex: 0.8 }),
  S('RECAP', 'B wins: it makes you ask a question',
    'B wins, because your brain shouts, why does he have that shoe? Remember the kombi. Know your route. Hook the passenger. One job per paragraph. Show, do not tell. Land the ending. Now write one today, and drive that kombi like a champion!',
    [['Know your route (plan)', 'route'], ['Hook the passenger', 'hook'], ['One paragraph, one job', 'paragraph'], ['Show, don’t tell', 'show'], ['Land the ending', 'land']],
    { kind: 'kombi', foot: 'Homework: write 350 to 450 words on “A day I will never forget”.', ex: 0.85, cfg: 0.35, tr: 'zoom-in' }),
];

module.exports = async () => {
  const voiceSample = await prepareVoice();
  return {
    output: { title: 'how-to-write-a-good-composition', format: 'landscape', width: 1920, height: 1080,
      fps: 30, crf: 21, beat: { bpm: 85, bars: 8, genre: 'lofi', key: 'Cmaj', vol: 0.07 } },
    defaults: { ttsEngine: 'chatterbox', voice: 'am_adam', transition: 'fade', transitionDuration: 0.35,
      chatterbox: { voiceSample, exaggeration: 0.65, cfgWeight: 0.4, temperature: 0.8 } },
    scenes,
  };
};
