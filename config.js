/**
 * config.music-video.js — TikTok music video from a song URL (free, rule-based, no LLM)
 *
 * What this dynamic config does, BEFORE the engine renders anything:
 *   1. Downloads the song.
 *   2. Analyses it (librosa): BPM, beats, energy, key/mode, per-frame loudness + 16 spectrum bands.
 *   3. Picks the loudest ≤ MAX_LEN-second "hook" window (snapped to a beat) and cuts it.
 *   4. Transcribes the clip (Kaggle GPU /align or local WhisperX) → word timings.
 *   5. Scores the mood from audio + lyrics → sad | neutral | emotional.
 *   6. Builds image prompts from the lyrics + mood, an audio-reactive HTML background,
 *      and returns the scene (AI images + html-record + lyrics-line).
 *
 * Run:  gh workflow run "Generate Video" -f config=config.music-video.js
 * Docs: docs/MUSIC_VIDEO_RULES.md
 *
 * Needs the patched src/subtitle-burn.js + engine-ci.js and a recogniser
 * (Kaggle GPU or local WhisperX — the workflow installs WhisperX when it sees lyricsTiming: 'whisperx').
 */
const fs   = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// ── EDIT THESE ──────────────────────────────────────────────────────────────
const SONG_URL = 'https://files.catbox.moe/7w5h91.m4a';
const OPTIONS  = {
    title:        'music-video',
    maxLen:       40,        // seconds of the song to use (TikTok sweet spot: 20–45)
    startAt:      null,      // set a number (seconds) to choose the start yourself; null = auto-pick the loudest part
    moodOverride: null,      // 'sad' | 'neutral' | 'emotional' — null = auto-detect
    lyricsHint:   '',        // optional: paste lyrics if you have them (only a hint to the recogniser)
    model:        'dreamshaper',   // ai-image model: dreamshaper | realistic | meinamix | anything-v5 | toonyou
    baseSeed:     1234,
};
// ────────────────────────────────────────────────────────────────────────────

const WORK = path.resolve('./mv-work');

function run(cmd, args, label) {
    const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) {
        throw new Error(`[MV] ${label} failed (exit ${r.status}): ${(r.stderr || r.stdout || '').split('\n').slice(-8).join('\n')}`);
    }
    return r.stdout;
}

function ensureLibrosa() {
    if (spawnSync('python3', ['-c', 'import librosa, soundfile']).status === 0) return;
    console.log('[MV] installing librosa...');
    let r = spawnSync('pip', ['install', '--quiet', 'librosa', 'soundfile'], { encoding: 'utf8' });
    if (r.status !== 0) {
        r = spawnSync('pip', ['install', '--quiet', '--break-system-packages', 'librosa', 'soundfile'], { encoding: 'utf8' });
    }
    if (r.status !== 0) throw new Error('[MV] could not install librosa: ' + (r.stderr || '').slice(-400));
}

module.exports = async function () {
    fs.mkdirSync(WORK, { recursive: true });
    const { getWordTimings } = require('./src/subtitle-burn');
    const { downloadFile }   = require('./src/image-api');
    const mv                 = require('./src/musicvideo');

    // 1 ── download (cached: the engine loads this config twice) ───────────────
    const ext  = path.extname(new URL(SONG_URL).pathname) || '.mp3';
    const song = path.join(WORK, 'song' + ext);
    if (!fs.existsSync(song) || fs.statSync(song).size < 10000) {
        console.log('[MV] downloading song...');
        await downloadFile(SONG_URL, song);
    }

    // 2+3 ── analysis + hook window ─────────────────────────────────────────────
    const analysisPath = path.join(WORK, 'analysis.json');
    const clipPath     = path.join(WORK, 'clip.wav');
    if (!fs.existsSync(analysisPath) || !fs.existsSync(clipPath)) {
        ensureLibrosa();
        const args = ['scripts/analyze_audio.py', song, WORK, '--max-len', String(OPTIONS.maxLen)];
        if (OPTIONS.startAt != null) args.push('--start', String(OPTIONS.startAt), '--len', String(OPTIONS.maxLen));
        console.log('[MV] analysing audio...');
        console.log(run('python3', args, 'audio analysis').trim());
    }
    const analysis = JSON.parse(fs.readFileSync(analysisPath, 'utf8'));

    // 4 ── transcribe the clip (cached when successful) ───────────────────────
    const wordsPath = path.join(WORK, 'words.json');
    let words = [];
    if (fs.existsSync(wordsPath)) {
        words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
    } else {
        console.log('[MV] transcribing clip...');
        const raw = await getWordTimings(
            { lyricsTiming: 'whisperx', lyricsText: OPTIONS.lyricsHint || undefined },
            clipPath, analysis.clip.length, WORK);
        words = (raw || [])
            .map(w => ({ word: String(w.word).trim(), start: +w.start, end: +w.end }))
            .filter(w => w.word && isFinite(w.start) && isFinite(w.end) && w.start < analysis.clip.length)
            .map(w => ({ ...w, end: Math.min(w.end, analysis.clip.length) }));
        if (words.length) fs.writeFileSync(wordsPath, JSON.stringify(words));
        else console.warn('[MV] ⚠ no words transcribed — building a visuals-only video from the audio features');
    }

    // 5+6 ── mood, prompts, visualiser, config ──────────────────────────────────
    const visualizerPath = path.join(WORK, 'visualizer.html');
    const built = mv.buildMusicVideoConfig({ analysis, words, clipPath, visualizerPath, options: OPTIONS });
    fs.writeFileSync(visualizerPath, mv.buildVisualizerHTML(analysis.clip, built.mood));
    fs.writeFileSync(path.join(WORK, 'plan.json'), JSON.stringify({ mood: built.mood, verdict: built.verdict, song: analysis.song, plan: built.plan }, null, 2));

    console.log(`[MV] song: ${analysis.song.bpm} BPM, ${analysis.song.key} ${analysis.song.mode}, energy ${analysis.song.energy}, brightness ${analysis.song.brightness}`);
    console.log(`[MV] clip: ${analysis.clip.start}s → +${analysis.clip.length}s, ${words.length} words`);
    console.log(`[MV] mood: ${built.mood.toUpperCase()} (arousal ${built.verdict.arousal}, valence ${built.verdict.valence}, lyrics ${built.verdict.usedLyrics ? 'used' : 'not used'})`);
    built.plan.forEach(p => console.log(`[MV] img ${p.i + 1} @${p.start.toFixed(1)}s ${p.fromLyrics ? '(lyrics)' : '(mood default)'}: ${p.subject}`));
    return built.config;
};
