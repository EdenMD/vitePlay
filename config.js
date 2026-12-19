/**
 * config.story-lantern.js — "The Lantern on Hollow Bridge"
 * Anime-style story video: original story, Chatterbox cloned narrator, AI images, word captions.
 *
 * VOICE: the narrator is cloned from public-domain LJSpeech recordings (Linda Johnson / LibriVox —
 *        "no restrictions on its use", https://keithito.com/LJ-Speech-Dataset/). The config downloads two
 *        short clips at run time and joins them into ./voices/narrator.wav (~19 s). Only clone voices you
 *        own or have permission to use; to use your own voice, set VOICE_CLIPS = [] and put
 *        voices/narrator.wav in the repo.
 *
 * NEEDS: Kaggle GPU with 'image' + 'tts' + 'chatterbox' (config-plan.js detects these automatically).
 *        If Chatterbox is unavailable the engine falls back to the Kokoro voice (see docs).
 *
 * Run:   gh workflow run "Generate Video" -f config=config.story-lantern.js
 *
 * Consistency: SDXL cannot guarantee identical faces between images. The lever is the fixed
 * CHARACTER strings below, which are pasted word-for-word into every prompt that shows that character.
 */
const fs   = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// ── voice clone source (public domain) ──────────────────────────────────────
const LJ = 'https://raw.githubusercontent.com/coqui-ai/TTS/dev/tests/data/ljspeech/wavs/';
const VOICE_CLIPS = [LJ + 'LJ001-0001.wav', LJ + 'LJ001-0003.wav'];       // 9.7 s + 9.7 s
const VOICE_FILE  = './voices/narrator.wav';

async function ensureVoice() {
    if (!VOICE_CLIPS.length) return fs.existsSync(VOICE_FILE) ? VOICE_FILE : undefined;
    const out = path.resolve(VOICE_FILE);
    if (fs.existsSync(out) && fs.statSync(out).size > 100000) return VOICE_FILE;       // engine loads config twice
    try {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        const parts = [];
        for (let i = 0; i < VOICE_CLIPS.length; i++) {
            const res = await fetch(VOICE_CLIPS[i]);
            if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + VOICE_CLIPS[i]);
            const p = path.join(path.dirname(out), `_clip${i}.wav`);
            fs.writeFileSync(p, Buffer.from(await res.arrayBuffer()));
            parts.push(p);
        }
        const args = ['-y', '-loglevel', 'error'];
        parts.forEach(p => args.push('-i', p));
        args.push('-filter_complex', `${parts.map((_, i) => `[${i}:a]`).join('')}concat=n=${parts.length}:v=0:a=1[a]`,
                  '-map', '[a]', '-ar', '24000', '-ac', '1', out);
        const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
        if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || '').slice(-300));
        parts.forEach(p => fs.rmSync(p, { force: true }));
        console.log('[story] voice sample ready:', VOICE_FILE);
        return VOICE_FILE;
    } catch (e) {
        console.warn('[story] ⚠ could not build the voice sample (' + e.message + ') — using Chatterbox default voice');
        return undefined;
    }
}

// ── look & characters (pasted into every prompt, word for word) ─────────────
const STYLE =
    'anime style, 2d illustration, cel shading, clean lineart, soft painterly background, ' +
    'Studio Ghibli inspired, warm cinematic lighting, highly detailed, vertical composition';
const NEGATIVE =
    'photo, photorealistic, 3d render, realistic skin, text, letters, watermark, signature, logo, ' +
    'lowres, blurry, deformed hands, extra fingers, bad anatomy, multiple heads, duplicate, cropped face';

const MIKA = 'Mika, a 12-year-old Japanese girl with short black bob hair, big brown eyes, a red scarf and a white blouse';
const HARU = 'Haru, an elderly Japanese man with white hair, kind wrinkled face, round glasses and an indigo yukata';
const LANTERN = 'a glowing orange paper lantern';
const BRIDGE  = 'an old arched wooden bridge over a dark river';

const shot = (subject) => `${subject}, ${STYLE}`;

// ── the story: narration + the image prompt for each scene ──────────────────
const STORY = [
    {   // 1 — hook
        text: 'Every night for twenty years, an old man climbed Hollow Bridge to light a single paper lantern. No one in the village knew why.',
        prompt: shot(`${HARU} climbing worn stone steps onto ${BRIDGE} at dusk, carrying ${LANTERN}, small seaside village with tiled roofs behind him, purple and orange sunset sky`),
        ken: 'zoom-in', mood: 0.45,
    },
    {   // 2
        text: 'His granddaughter, Mika, hated that lantern. It stole him away from dinner, from stories, from her.',
        prompt: shot(`${MIKA} sitting alone at a low wooden dining table in a cozy old house, two steaming bowls of rice, an empty cushion across from her, she pouts with her chin on her hand, warm evening window light`),
        ken: 'pan-right', mood: 0.4,
    },
    {   // 3
        text: 'One cold night, she followed him. The wind was bitter, and the river below was as black as ink.',
        prompt: shot(`${MIKA} peeking from behind a wooden post on ${BRIDGE} at night, her scarf blowing in the wind, far ahead a small figure with ${LANTERN}, moonlight on dark water`),
        ken: 'zoom-in', mood: 0.5,
    },
    {   // 4 — the reveal
        text: '"Grandpa, who is it for?" she whispered. He smiled, without turning. "For your father. So the sea remembers the way home."',
        prompt: shot(`${HARU} and ${MIKA} standing side by side at the railing of ${BRIDGE}, ${LANTERN} between them, looking out over a moonlit ocean, gentle warm light on their faces, emotional quiet moment, seen from behind and the side`),
        ken: 'zoom-out', mood: 0.55,
    },
    {   // 5 — flashback
        text: 'Years ago, her father\'s boat had vanished in a storm. Haru believed that a light kept burning might guide him back.',
        prompt: shot('a small wooden fishing boat tossed on huge dark waves under a violent thunderstorm, lightning splitting the sky, dramatic, desaturated blue and grey colors, flashback scene'),
        ken: 'pan-left', mood: 0.7,
    },
    {   // 6
        text: 'That winter, Haru fell ill. And on the stormiest night of the year, Mika climbed the bridge alone, matches shaking in her hands.',
        prompt: shot(`${MIKA} alone on ${BRIDGE} in a violent storm, heavy rain and wind whipping her red scarf, holding ${LANTERN} against her chest and shielding it with her body, determined worried face`),
        ken: 'zoom-in', mood: 0.8,
    },
    {   // 7
        text: 'The wind blew it out three times. Three times she lit it again, until her fingers ached and her tears fell on the flame.',
        prompt: shot(`close-up of Mika's small hands striking a match to light ${LANTERN} in the rain, a tear falling, golden glow on her wet face, shallow depth of field, emotional, rain streaks`),
        ken: 'zoom-in', mood: 0.85,
    },
    {   // 8 — the miracle
        text: 'At dawn, the storm broke. Far out on the silver water, a small boat drifted in. A figure on the deck raised one hand, and smiled.',
        prompt: shot(`calm silver sea at sunrise, a small fishing boat approaching the harbor with a distant silhouette of a man on deck waving, ${MIKA} small on ${BRIDGE} in the foreground with the lantern still glowing, golden light breaking through clouds, hopeful`),
        ken: 'pan-up', mood: 0.6,
    },
    {   // 9 — ending
        text: 'Haru slept peacefully that night. And every evening after, Mika lit the lantern. Because some lights are not for finding the way. They are for being found.',
        prompt: shot(`${MIKA} lighting ${LANTERN} on ${BRIDGE} at golden sunset, ${HARU} smiling and resting in a wooden chair beside her, fireflies and warm lantern reflections floating on the river, peaceful ending, wide shot`),
        ken: 'zoom-out', mood: 0.4,
    },
];

module.exports = async function () {
    const voiceSample = await ensureVoice();

    return {
        output: {
            title:  'the-lantern-on-hollow-bridge',
            format: 'portrait',
            fps:    30,
            crf:    22,
            bgMusic:    { mood: 'calm' },
            bgMusicVol: 0.07,
            postProcess: { vignette: true, vignetteStrength: 0.3 },
        },

        defaults: {
            transition: 'fade', transitionDuration: 0.5,
            ttsEngine: 'chatterbox',
            chatterbox: { voiceSample, exaggeration: 0.5, cfgWeight: 0.4 },
        },

        scenes: STORY.map((s, i) => ({
            tts: {
                text: s.text,
                exaggeration: s.mood,       // calm scenes ~0.4, storm scenes ~0.8
                pauseAfter: i === STORY.length - 1 ? 1.2 : 0.5,
            },
            captions: true,
            layers: [
                {
                    type: 'ai-image',
                    prompt: s.prompt, negative: NEGATIVE, style: 'anime',
                    model: 'dreamshaper',          // only used for local fallback; Kaggle runs its own SDXL
                    genWidth: 720, genHeight: 1280, steps: 20, seed: 4200 + i * 11,
                    x: 0, y: 0, width: 1080, height: 1920, fit: 'cover',
                    kenBurns: s.ken, kenBurnsAmount: 0.08,
                },
                { type: 'particles', particleType: 'dust', rate: 10 },
            ],
        })),
    };
};
