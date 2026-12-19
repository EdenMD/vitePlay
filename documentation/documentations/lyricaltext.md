# Lyric Videos Without Lyrics (Auto-Transcription)

Make a lyric video from an audio file when you **don't have the lyrics**.
The engine listens to the audio, works out the words and their timings, and
lights each word up as it is heard.

> Requires the patched `engine-ci.js` and `src/subtitle-burn.js`
> (see [What changed](#what-changed)).

---

## Quick start

```js
module.exports = {
    output:   { title: 'my-lyric-video', format: 'portrait', fps: 30, crf: 23 },
    defaults: { transition: 'fade' },
    scenes: [{
        audioSrc:           './audio/song.mp3',   // local path or http(s) URL
        // no lyricsText — the engine transcribes the audio
        lyricsTiming:       'whisperx',
        lyricsWordsPerLine: 4,
        layers: [
            { type: 'gradient', gradientType: 'radial', colors: ['#1a0035', '#000000'] },
            { type: 'lyrics-line', position: 'middle', fontSize: 76,
              activeColor: '#ffdd00', doneColor: '#ffffff',
              pendingColor: 'rgba(255,255,255,0.35)' },
        ],
    }],
};
```

A ready-to-run example is in `config.lyrics-notext-test.js`.

---

## Scene options

| Key | Purpose |
|---|---|
| `audioSrc` | Your song or voice file. Local path or `http(s)` URL (downloaded at run time). |
| `lyricsTiming` | `'whisperx'` (or `'precise'`) turns on speech recognition. |
| `subtitleBurn` | `'whisperx'` also turns it on (same recognition, for burned subtitles). |
| `lyrics: true` | Also triggers the audio pass for a scene. |
| `lyricsText` | **Optional.** Exact words. Used only as a *hint* to the recogniser, and for the estimator fallback. |
| `lyricsWords` | **Optional.** Manual `[{ word, start, end }]` timings. Skips recognition entirely and needs no text. |
| `lyricsWordsPerLine` | Words shown per line. |
| `duration` | Optional. Omit it and the scene uses the real audio length. |

### Layer: `lyrics-line`

| Key | Meaning |
|---|---|
| `activeColor` | Word being sung now |
| `doneColor` | Already sung |
| `pendingColor` | Not yet sung |
| `position` | `'top'`, `'middle'`, `'bottom'` |
| `fontSize`, `fontFamily`, `strokeColor`, `strokeWidth`, `glowColor`, `glowBlur` | Styling |

---

## How it works

```
scene has audioSrc?  ──► engine downloads / copies the file, converts to WAV
        │
        ▼
speech recognition requested? (lyricsTiming/subtitleBurn = whisperx|precise, or lyrics:true)
        │
        ├─► 1. Kaggle GPU  /align   (faster-whisper "small")   if connected
        ├─► 2. Local WhisperX       ("base", CPU int8)         if installed
        └─► 3. Syllable estimator   ONLY if lyricsText was given
        │
        ▼
word timings ──► lyrics track ──► injected into every `lyrics-line` layer
```

Order of precedence inside `getWordTimings`:

1. `lyricsWords` (manual) — used as-is.
2. WhisperX / GPU recognition — works with or without text.
3. Estimator — needs `lyricsText`; spreads words evenly over the audio.

Both recognisers **transcribe** the audio and return word timestamps.
`lyricsText` is not forced onto the audio: the Kaggle server passes it only as
an `initial_prompt` hint, and local WhisperX ignores it. So supplying lyrics
nudges the result but does not guarantee your exact wording.

---

## What changed

Previously the engine returned **zero words** whenever no text was supplied,
even though both recognisers can transcribe.

| File | Change |
|---|---|
| `src/subtitle-burn.js` | `getWordTimings`: no longer exits early when text is empty and recognition is requested; checks manual `lyricsWords` first; logs a clear warning if no aligner produced words. |
| `engine-ci.js` | The alignment pass on `audioSrc` files now runs when recognition is requested, not only when `lyricsText` exists. |

`no-lyrics.patch.diff` shows the exact lines.

---

## Requirements

At least one recogniser must be available:

- **Kaggle GPU server** (`kaggle/apex_gpu_server.py`) — faster-whisper `small`, GPU `float16` or CPU `int8` fallback.
- **Local WhisperX** — `pip install whisperx`; uses model `base`, CPU `int8`, 120 s timeout.
  The GitHub workflow installs it automatically when the config contains
  `lyricsTiming: 'whisperx'` (or `'precise'`, or `subtitleBurn: 'whisperx'`).

`ffmpeg` is needed to convert audio to WAV.

---

## Limits and accuracy

- **English only.** Both recognisers are set to `language="en"`.
- **Sung vocals over loud music** are harder than clean speech. Expect misheard words; there is no vocal-isolation step.
- **Short scenes align better.** For a full song, cut one audio file per verse/chorus and use one scene each.
- The local WhisperX run has a 120 s timeout — long files on CPU may time out.
- If you *do* know the lyrics, passing them as `lyricsText` is still worthwhile (hint + estimator fallback).

---

## Testing

1. Put `config.lyrics-notext-test.js` in the repo root and push.
2. Run: `gh workflow run "Generate Video" -f config=config.lyrics-notext-test.js`
3. Check the Generate-step log.

| Log line | Meaning |
|---|---|
| `[SubBurn] ✓ (GPU) transcribed N words` | Kaggle GPU worked |
| `[SubBurn] ✓ WhisperX transcribed N words (no lyricsText given)` | Local WhisperX worked |
| `[SubBurn] ⚠ No lyricsText and no aligner produced words ...` | No recogniser available or both failed — see Troubleshooting |

**Expected result:** the words of the JFK line appear one by one, lit in time with the voice.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Blank lyrics, warning in log | No Kaggle GPU and WhisperX not installed / failed | Connect the GPU server, or confirm the config contains `lyricsTiming: 'whisperx'` so the workflow installs WhisperX |
| Blank lyrics, **no** warning | Patched files not deployed | Replace `engine-ci.js` and `src/subtitle-burn.js` and push |
| Words wrong | Recogniser misheard (music, accent) | Supply `lyricsText` as a hint, or provide `lyricsWords` manually |
| Timeout from local WhisperX | File too long for CPU | Split into per-section audio files, or use the Kaggle GPU |
| Audio download error | URL unreachable | Check the URL, or use a local file in `./audio/` |

---

## Tagging this version (Termux, local only)

```
git -C /path/to/repo tag -a v1.1.0 -m "Lyric videos without lyricsText"
```

This creates the tag locally; nothing is pushed.
