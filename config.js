/**
 * config.lyrics-notext-test.js — does the engine transcribe audio when NO lyricsText is given?
 * Dynamic config: downloads a public 11 s JFK clip at run time (nothing to commit).
 *
 * Ground truth (for YOU to compare, NOT given to the engine):
 *   "And so, my fellow Americans, ask not what your country can do for you,
 *    ask what you can do for your country."
 *
 * Run:  gh workflow run "Generate Video" -R EdenMD/vitePlay -f config=config.lyrics-notext-test.js
 * Result: words lit in time with the voice → engine auto-transcribes.
 *         blank / error in log             → lyricsText is required; needs a patch.
 */
const fs   = require('fs');
const path = require('path');

const AUDIO_URL = 'https://raw.githubusercontent.com/openai/whisper/main/tests/jfk.flac';  // swap for any public URL

module.exports = async function () {
    fs.mkdirSync('./audio', { recursive: true });
    const file = path.resolve('./audio/jfk-test.flac');

    // Idempotent: the engine runs the config twice, so skip if already downloaded
    if (!fs.existsSync(file) || fs.statSync(file).size < 10000) {
        const res = await fetch(AUDIO_URL);
        if (!res.ok) throw new Error('Audio download failed: HTTP ' + res.status + ' for ' + AUDIO_URL);
        fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        console.log('[config] audio downloaded:', AUDIO_URL);
    }

    return {
        output: { title: 'lyrics-notext-test', format: 'portrait', fps: 30, crf: 23 },   // no beat → clean audio
        defaults: { transition: 'fade', transitionDuration: 0.3 },
        scenes: [{
            audioSrc:           file,
            // lyricsText: intentionally OMITTED — this is the whole test
            lyricsTiming:       'whisperx',
            lyricsWordsPerLine: 4,
            duration:           11,
            layers: [
                { type: 'gradient', gradientType: 'radial', colors: ['#1a0035', '#000000'] },
                { type: 'particles', particleType: 'dust', rate: 15 },
                { type: 'waveform', vizStyle: 'bars', x: 80, y: 1500, width: 920, height: 120, bars: 48, color: '#ff3b5c' },
                { type: 'lyrics-line', position: 'middle', fontSize: 76,
                  activeColor: '#ffdd00', doneColor: '#ffffff', pendingColor: 'rgba(255,255,255,0.35)' },
            ],
        }],
    };
};
