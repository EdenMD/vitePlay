/**
 * config.lyrics-notext-test.js — lyric video with NO lyricsText
 *
 * Tests that the engine transcribes the audio itself (WhisperX / Kaggle GPU
 * faster-whisper) and lights up each word as it is heard.
 *
 * Needs the patched engine-ci.js + src/subtitle-burn.js (see docs/LYRICS_WITHOUT_TEXT.md).
 *
 * Audio : 11 s public-domain JFK clip, downloaded by the engine at run time
 *         (audioSrc accepts an http(s) URL — nothing to commit).
 * Spoken: "And so, my fellow Americans, ask not what your country can do
 *          for you, ask what you can do for your country."
 *         ↑ for YOU to compare against; it is NOT given to the engine.
 *
 * Run   : gh workflow run "Generate Video" -f config=config.lyrics-notext-test.js
 * Pass  : words appear and light up in time with the voice.
 *         Log shows:  [SubBurn] ✓ ... transcribed N words
 * Fail  : blank lyrics + log warning "No lyricsText and no aligner produced words".
 */
module.exports = {
    output: {
        title:  'lyrics-notext-test',
        format: 'portrait',
        fps:    30,
        crf:    23,
    },

    defaults: { transition: 'fade' },

    scenes: [
        {
            audioSrc: 'https://raw.githubusercontent.com/openai/whisper/main/tests/jfk.flac',

            // lyricsText is intentionally omitted — that is the whole test.
            lyricsTiming:       'whisperx',   // turns on speech recognition
            lyricsWordsPerLine: 4,

            layers: [
                { type: 'gradient', gradientType: 'radial', colors: ['#1a0035', '#000000'] },
                { type: 'particles', particleType: 'dust', rate: 15 },
                {
                    type: 'waveform', vizStyle: 'bars',
                    x: 80, y: 1500, width: 920, height: 120,
                    bars: 48, color: '#ff3b5c',
                },
                {
                    type: 'lyrics-line', position: 'middle', fontSize: 76,
                    activeColor:  '#ffdd00',                  // word being sung now
                    doneColor:    '#ffffff',                  // already sung
                    pendingColor: 'rgba(255,255,255,0.35)',   // not yet sung
                },
            ],
        },
    ],
};
