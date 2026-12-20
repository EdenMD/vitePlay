// config.sadstory.js — "The Last Bus Home" — cloned voice (Chatterbox) + AI images
const fs = require('fs');
const { execSync } = require('child_process');

const VOICE_URL = 'https://files.catbox.moe/ckddkn.opus';
const SAMPLE = './voices/me.wav';

async function prepSample() {
  fs.mkdirSync('voices', { recursive: true });
  if (fs.existsSync(SAMPLE)) return;
  const res = await fetch(VOICE_URL);
  if (!res.ok) throw new Error('voice download failed ' + res.status);
  fs.writeFileSync('voices/raw.opus', Buffer.from(await res.arrayBuffer()));
  // strip silence, clean low rumble, mono 24k, keep max 20s
  execSync(
    'ffmpeg -y -i voices/raw.opus -af "highpass=f=80,silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.4:stop_threshold=-40dB,loudnorm" -ac 1 -ar 24000 -t 20 ' + SAMPLE,
    { stdio: 'ignore' }
  );
}

const img = (prompt, seed) => ({
  type: 'ai-image', prompt, style: 'dark', genWidth: 768, genHeight: 1344, seed,
  negative: 'text, watermark, bright colors, smile',
  x: 0, y: 0, width: 1080, height: 1920, fit: 'cover',
  kenBurns: 'zoom-in', kenBurnsAmount: 0.1,
});

const scene = (text, layer, extra = {}) => ({
  transition: 'fade', transitionDuration: 0.6,
  tts: { text, pauseAfter: 0.5 },
  captions: { style: 'highlight', position: 'bottom', fontSize: 60, color: '#fff',
              highlightColor: '#9ec9ff', bgColor: 'rgba(0,0,0,0.55)', wordsPerChunk: 3 },
  layers: [layer, { type: 'overlay', color: 'rgba(0,0,10,0.35)' }, ...(extra.layers || [])],
});

module.exports = async () => {
  await prepSample();
  return {
    output: {
      title: 'the-last-bus-home', format: 'portrait', fps: 30, crf: 23, preset: 'medium',
      beat: { bpm: 62, bars: 8, genre: 'cinematic', key: 'Dmin', vol: 0.14, layers: ['bass', 'melody'] },
      postProcess: { grain: true, grainStrength: 0.03, vignette: true, vignetteStrength: 0.5 },
      gpu: { maxWaitMinutes: 60, onTimeout: 'fail' }, // fail instead of losing your cloned voice
    },
    defaults: {
      voice: 'bm_george', // Kokoro fallback only
      ttsEngine: 'chatterbox',
      chatterbox: { voiceSample: SAMPLE, exaggeration: 0.6, cfgWeight: 0.4, temperature: 0.8 },
      transition: 'fade',
    },
    scenes: [
      scene('Every evening, a little boy sat at the bus stop, holding a paper bag.',
        img('small boy sitting alone at an empty bus stop at dusk, rain, paper bag on lap, melancholic', 11)),
      scene('His father had promised. "Wait for me here. I will come back for you."',
        img('man walking away down a foggy road at dawn, silhouette, boy watching from behind, sorrowful', 12)),
      scene('So he waited. One day. Then one week. Then one winter.',
        img('empty bus stop covered in snow, lone boy with scarf, grey sky, quiet sadness', 13)),
      scene('The bus drivers learned his name. They offered him food, and a ride home. He always said no.',
        img('old bus driver kindly offering a sandwich to a boy at night, streetlamp glow, sad', 14)),
      scene('Years passed. The boy grew tall. But he never stopped coming.',
        img('teenage boy standing at the same bus stop in heavy rain, taller now, still alone, cinematic', 15)),
      scene('Then one day, a stranger gave him a faded envelope.',
        img('stranger handing a worn envelope to a young man at a bus stop, tears, dim light', 16)),
      scene('Inside was a letter. "My son, I am sorry. I never made it back."',
        img('trembling hands holding an old letter, tear falling on paper, dark warm lamp light, close up', 17)),
      scene('He had been waiting for a man who was never coming home.',
        img('young man alone on a bench at an empty bus stop at night, falling rain, one lit lamp, devastating', 18)),
      scene('And still, the next evening, he came back. Just in case.',
        img('lone silhouette at a bus stop under streetlight, fog, last bus lights fading in distance', 19)),
    ],
  };
};
