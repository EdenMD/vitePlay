/**
 * config.stickman-try.js — try-out: a ~55 s second-person stickman survival-comedy Short
 *
 * What it tests
 *   • Hybrid look: flat-cartoon AI backgrounds (Kaggle SDXL) + the engine's own stickman characters
 *   • One scene that is 100 % native (no AI image) so you can compare
 *   • Stickman actions (idle / walk / run / jump / dance), expressions, gestures, speech bubbles, lip-sync
 *   • Prompt structure used by stickman channels: FIXED style block + scene block (never change the style block)
 *   • Pacing: a new visual every 4–8 s, word-synced captions, quiet beat, varied transitions
 *
 * Original script (second person: "you" are the main character).
 *
 * Run:  gh workflow run "Generate Video" -R EdenMD/vitePlay -f config=config.stickman-try.js
 * Without Kaggle it still renders (Kokoro CPU voice, Pollinations backgrounds).
 *
 * Tweaks: swap voice with  defaults.ttsEngine = 'chatterbox'  (and a voiceSample) · change the seeds
 *         to re-roll a background · set output.format = 'landscape' for 16:9.
 */

// ── Fixed style block: keep it IDENTICAL in every prompt so all backgrounds match ──────────
const STYLE = 'flat 2D cartoon illustration, thick clean black outlines, simple shapes, warm limited palette, ' +
              'no text, no people, vector style, minimal shading';

const bg = (scenePrompt, seed, kb = 'zoom-in') => ({
    type: 'ai-image',
    prompt: `${scenePrompt}, ${STYLE}`,
    style: 'illustration',
    genWidth: 768, genHeight: 1344, seed,
    negative: 'text, letters, watermark, people, characters, photo, realistic',
    x: 0, y: 0, width: 1080, height: 1920, fit: 'cover',
    kenBurns: kb, kenBurnsAmount: 0.05,           // gentle: the stickmen stay put, so keep the camera calm
});

const CAPTIONS = {
    style: 'highlight', position: 'bottom', fontSize: 64, color: '#ffffff',
    highlightColor: '#ffd23f', bgColor: 'rgba(0,0,0,0.6)', wordsPerChunk: 3, maxWidth: 0.9,
};

// "You" — the viewer's stand-in, same look in every scene
const YOU = (extra = {}) => ({
    id: 'you', x: 420, y: 1560, scale: 1.25, skin: 'light', name: 'YOU',
    outfit: { shirt: '#d98b2b', pants: '#6b4423', shoes: '#3b2a1a', hair: '#2b1b10' },
    ...extra,
});

module.exports = {
    output: {
        title: 'stickman-try', format: 'portrait', fps: 30, crf: 22,
        beat: { bpm: 96, bars: 8, genre: 'lofi', key: 'Dmin', vol: 0.14 },     // quiet bed under the voice
        postProcess: { vignette: true, vignetteStrength: 0.25 },
    },

    defaults: { voice: 'am_adam', transition: 'fade', transitionDuration: 0.4 },

    scenes: [
        // 1 ── HOOK: shortest possible setup, immediate stakes
        {
            transition: 'zoom-in',
            tts: { text: 'You wake up in the Stone Age. No phone. No Wi-Fi. And a truly terrible mattress.', emotion: 'excited' },
            captions: CAPTIONS,
            layers: [
                bg('stone age cave entrance at sunrise, grassy valley, tiny rocks, big orange sun', 11),
                { type: 'stickman', characters: [ YOU({
                    sequence: [ { t: 0, action: 'idle' }, { t: 2.2, action: 'jump', duration: 0.8 }, { t: 3.4, action: 'idle' } ],
                    expression: 'surprised',
                    speechBubble: { text: 'WHERE AM I?!', type: 'speech', startAt: 0.4, duration: 2.2 },
                }) ] },
            ],
        },

        // 2 ── Rule one: comedic calm
        {
            transition: 'slide-left',
            tts: { text: 'Rule one: do not panic. Panicking burns calories, and you are going to need every single one.' },
            captions: CAPTIONS,
            layers: [
                bg('open prehistoric savanna with a lone tree and distant hills, soft clouds', 12, 'zoom-out'),
                { type: 'stickman', characters: [ YOU({
                    action: { type: 'idle' }, expression: 'thinking', gesture: 'crossed-arms', lipSync: true,
                }) ] },
            ],
        },

        // 3 ── Problem: food (a mammoth is NOT food-shaped)
        {
            transition: 'wipe-right',
            tts: { text: 'Your first problem is food. And there is a mammoth right there. The mammoth does not look hungry. That is worse.' },
            captions: CAPTIONS,
            layers: [
                bg('giant woolly mammoth standing in a golden grassland, huge curved tusks, side view, wide shot', 13),
                { type: 'stickman', characters: [ YOU({
                    x: 300, action: { type: 'idle' }, expression: 'nervous', gesture: 'point-right', lipSync: true,
                    speechBubble: { text: 'Nice... mammoth?', type: 'speech', startAt: 3.5, duration: 2.5 },
                }) ] },
            ],
        },

        // 4 ── Escalation: the classic mistake
        {
            transition: 'glitch', transitionDuration: 0.3,
            tts: { text: 'So you try the classic approach. You throw a rock. The rock travels about four steps. The mammoth turns around.' },
            captions: CAPTIONS,
            layers: [
                bg('grassland with scattered rocks, a big dusty brown mammoth far away, dramatic orange sky', 14),
                { type: 'stickman', characters: [ YOU({
                    x: 280,
                    sequence: [ { t: 0, action: 'idle' }, { t: 2.5, action: 'jump', duration: 0.7 }, { t: 5.2, action: 'idle' } ],
                    expression: 'shout', gesture: 'arms-up',
                    speechBubble: { text: 'OH NO.', type: 'speech', startAt: 5.6, duration: 1.8 },
                }) ] },
            ],
        },

        // 5 ── Action beat (100 % native scene: no AI image, for comparison)
        {
            transition: 'iris', transitionDuration: 0.4,
            tts: { text: 'Run. Everyone runs. Honestly, even the mammoth is surprised by how fast you can go.' },
            captions: CAPTIONS,
            layers: [
                { type: 'gradient', gradientType: 'linear', colors: ['#ffb347', '#ffe8b0'], angle: 180 },
                { type: 'weather', effect: 'sunny', intensity: 0.9, rays: true, sunX: 880, sunY: 260 },
                { type: 'scene-prop', propType: 'tree', x: 930, y: 1540 },
                { type: 'scene-prop', propType: 'road', x: 540, y: 1640, length: 1080, scroll: true },
                { type: 'stickman', characters: [ YOU({
                    x: 120,
                    sequence: [ { t: 0, action: 'run', style: 2, toX: 900, duration: 4.5 }, { t: 4.6, action: 'idle' } ],
                    expression: 'shout',
                }) ] },
            ],
        },

        // 6 ── Rescue: a second character appears
        {
            transition: 'fade',
            tts: { text: 'Safe, tired, and very hungry. Then a stranger walks up and hands you a stick. With fire on the end.' },
            captions: CAPTIONS,
            layers: [
                bg('campfire at dusk near a cave, purple and orange sky, stars appearing, logs and stones', 16, 'zoom-in'),
                { type: 'stickman', characters: [
                    YOU({ x: 300, action: { type: 'idle' }, expression: 'surprised', gesture: 'shrug' }),
                    { id: 'grug', x: 740, y: 1560, scale: 1.25, skin: 'brown', name: 'GRUG', facing: -1,
                      outfit: { shirt: '#8a5a2b', pants: '#4a3320', shoes: '#2b1b10', hair: '#111' },
                      sequence: [ { t: 0, action: 'walk', toX: 620, duration: 2.5 }, { t: 2.6, action: 'idle' } ],
                      expression: 'happy', gesture: 'point-left',
                      speechBubble: { text: 'FIRE. GOOD.', type: 'speech', startAt: 3.2, duration: 2.2 } },
                ] },
            ],
        },

        // 7 ── Punchline
        {
            transition: 'zoom-out',
            tts: { text: 'Congratulations. You just invented dinner.', emotion: 'excited' },
            captions: CAPTIONS,
            layers: [
                bg('cosy campfire with a roasting spit, warm glow, cave in the background, night sky', 17, 'zoom-in'),
                { type: 'particles', particleType: 'sparks', rate: 18 },
                { type: 'stickman', characters: [
                    YOU({ x: 330, sequence: [ { t: 0.2, action: 'dance', style: 'hype', duration: 2.5 } ], expression: 'laugh', gesture: 'thumbsup' }),
                    { id: 'grug', x: 760, y: 1560, scale: 1.25, skin: 'brown', facing: -1,
                      outfit: { shirt: '#8a5a2b', pants: '#4a3320', shoes: '#2b1b10', hair: '#111' },
                      action: { type: 'idle' }, expression: 'happy' },
                ] },
            ],
        },

        // 8 ── Call to action (kept short)
        {
            transition: 'fade',
            tts: { text: 'Follow for more ways to survive history. Barely.' },
            captions: CAPTIONS,
            layers: [
                { type: 'gradient', gradientType: 'radial', colors: ['#3a1c05', '#120800'] },
                { type: 'neon-text', text: 'SURVIVE HISTORY', x: 540, y: 820, fontSize: 96 },
                { type: 'text', text: 'FOLLOW FOR MORE', x: 540, y: 980, fontSize: 56, color: '#ffd23f' },
                { type: 'stickman', characters: [ YOU({
                    x: 540, y: 1500, action: { type: 'idle' }, expression: 'wink', gesture: 'wave-right',
                }) ] },
            ],
        },
    ],
};
