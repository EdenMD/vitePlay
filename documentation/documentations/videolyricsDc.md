# Rule-Based Music Video (free, no LLM)

Turn a song URL into a TikTok-ready portrait music video:
audio-reactive background, AI images drawn from the lyrics, and word-by-word lyrics —
with the mood (sad / neutral / emotional) detected automatically.

Everything is rule-based: no paid API, no LLM. The two "smart" parts
(mood and image prompts) are isolated so an LLM can replace them later.

## Files

| File | Role |
|---|---|
| `config.music-video.js` | Dynamic config. Edit `SONG_URL` and `OPTIONS` at the top. |
| `scripts/analyze_audio.py` | librosa analysis + hook-window cut |
| `src/musicvideo.js` | Mood rules, prompt rules, HTML visualizer, config builder |
| `src/subtitle-burn.js`, `engine-ci.js` | Patched engine files (transcription without lyrics) — see `LYRICS_WITHOUT_TEXT.md` |

## Run

```
gh workflow run "Generate Video" -f config=config.music-video.js
```

## Pipeline (all of steps 1–6 run inside the config, before rendering)

1. **Download** the song (cached in `mv-work/`).
2. **Analyse** with librosa → BPM, beat times, energy, brightness, onset density,
   key and major/minor mode, per-frame loudness and 16 spectrum bands.
3. **Pick the hook**: the loudest `maxLen` seconds (default 40), starting on a beat,
   cut with short fades. Set `startAt` to choose it yourself.
4. **Transcribe** the clip (Kaggle GPU `/align` or local WhisperX) → words with timings.
5. **Score the mood** (below).
6. **Build prompts** per image segment from the lyrics + mood, generate an
   audio-reactive HTML background, and return the scene.
7. The engine renders: HTML background (`html-record`, audio-synced) →
   AI images in a rounded card, crossfading on beats → `lyrics-line` on top.

## Mood rules

```
arousal = 0.35·tempo + 0.40·energy + 0.25·onsetDensity      (tempo = (BPM−60)/100)
valence = weighted average of:  mode (0.4) · brightness (0.2) · lyric sentiment (0.4)
          (lyric sentiment is used only when ≥ 2 mood words are found)

sad        if arousal < 0.50 and valence < 0.50
emotional  if arousal ≥ 0.62          (high intensity — either direction)
neutral    otherwise
```

- A weak or unclear key (low `modeStrength`) pushes valence toward 0.5, i.e. "unsure → neutral".
- Force a mood with `moodOverride: 'sad' | 'neutral' | 'emotional'`.
- Thresholds live in `THRESHOLDS`; word lists in `SAD_WORDS` / `HAPPY_WORDS`.
- The log prints the numbers so you can tune them against songs you know.

Each mood sets: colour palette, lyric colours, image style words, Ken Burns motion,
crossfade length, particle direction (rain-like down vs. rising), and visualizer strength.

## Prompt rules

For each image segment the words sung in it are matched against `CONCEPTS`
(e.g. `rain → "rain falling on a window at night"`, `road → "a long empty road at dusk"`).
Concepts used less often are preferred, so images vary. With no match, the segment
uses a mood default scene. The final prompt is:

```
<subject from lyrics or default>, <mood style words>, vertical cinematic film still, cohesive color grading, high detail, no text
```

A shared negative prompt blocks text/watermarks, and `seed = baseSeed + index`.
Add your own words to `CONCEPTS` to improve results for your songs.

## Options

| Option | Default | Meaning |
|---|---|---|
| `maxLen` | 40 | Seconds of the song to use |
| `startAt` | `null` | Fixed start second (null = auto loudest) |
| `moodOverride` | `null` | Skip auto mood |
| `lyricsHint` | `''` | Optional lyrics, passed to the recogniser as a hint |
| `model` | `dreamshaper` | `ai-image` model |
| `baseSeed` | 1234 | Image seed base |

## Output location

Debug files are written to `mv-work/`: `analysis.json`, `words.json`,
`plan.json` (mood scores and every prompt), `visualizer.html`, `clip.wav`.
Delete `mv-work/` to force a fresh run.

## Limits (be aware)

- **Mood from audio is a heuristic.** Expect some wrong calls; use `moodOverride`.
- **Transcription of sung vocals over music is imperfect** (English only). Bad words → weaker prompts and lyrics.
- **Prompts are keyword-based**: a lyric about "heartbreak" becomes a glowing heart, not a story.
- **Image generation needs the Kaggle GPU.** Without it the local generator is very slow and
  layers fall back to a dark placeholder.
- **Recording the HTML layer** takes one screenshot per frame (40 s × 30 fps = 1200); the page is
  rendered at 540×960 and scaled up to keep it quick.
- Ken Burns zoom runs over the whole scene, so a later image may start mid-zoom.
- If there are no words, you still get a visuals-only video from the audio features.
- Use a song you have the rights to post.

## Upgrade path (later)

| Replace | With |
|---|---|
| `scoreMood()` | LLM call that reads lyrics + the audio numbers |
| `buildPrompt()` | LLM call that writes one image prompt per segment, given mood and style |

Both are pure functions with simple inputs, so the rest of the pipeline stays unchanged.
