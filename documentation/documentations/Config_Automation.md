# Config automation — schedule, Kaggle patience and after-video hooks

A config is code, so it can do more than describe a video. It can also tell the
workflow **when to run**, **how patient to be with Kaggle**, and **what to do once the
video exists**. Everything here is optional; a config without these keys behaves exactly as before.

## Contents
1. [At a glance](#1-at-a-glance)
2. [Schedule: run me at…](#2-schedule-run-me-at)
3. [Kaggle patience: waiting for a GPU slot](#3-kaggle-patience-waiting-for-a-gpu-slot)
4. [Hooks: actions around the video](#4-hooks-actions-around-the-video)
5. [Delivering the video: the file or a link](#5-delivering-the-video-the-file-or-a-link)
6. [Hook recipes](#6-hook-recipes)
7. [Secrets for hooks](#7-secrets-for-hooks)
8. [Testing a hook on your phone](#8-testing-a-hook-on-your-phone)
9. [What happens when, step by step](#9-what-happens-when-step-by-step)
10. [Safety and limits](#10-safety-and-limits)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. At a glance

```js
module.exports = async () => ({
  schedule: { at: '03:00' },                               // when to start        (§2)
  output:   { gpu: { maxWaitMinutes: 60,                   // how long to wait for Kaggle   (§3)
                     onTimeout: 'fail' },                  // 'fail' | 'fallback'
              deliver: 'file',                             // how the video leaves GitHub  (§5)
              artifact: { days: 7 },                       // also keep it in GitHub storage (§5)
              title: 'my-video' /* …usual output settings… */ },
  scenes:   [ /* … */ ],
});

module.exports.hooks = {                                   // what to do with the video   (§4)
  async afterRender(ctx) { /* gets the real file + logs, BEFORE the built-in upload */ },
  async afterVideo(ctx)  { /* after upload: notifications */ },
  async onFailure(ctx)   { /* when the run failed */ },
};
```

| Key | Default | Meaning |
|---|---|---|
| `schedule.at` | start now | `'03:00'` · `'+90m'` · `'+2h'` · ISO time |
| `output.gpu.maxWaitMinutes` | `45` (max `240`) | Wait this long for a Kaggle GPU slot |
| `output.gpu.onTimeout` | `'fallback'` | `'fallback'` = continue with lower-quality local voice/images; `'fail'` = fail the run |
| `output.deliver` | `'url'` | `'url'` · `'file'` · `'both'` · `'file-or-url'` — how the video leaves GitHub (§5) |
| `output.artifact` | off | `true` or `{ days: 7 }` — also keep the MP4 in GitHub's own storage |
| `hooks.afterRender(ctx)` | none | Runs right after the render with the **real video file** and logs, *before* the built-in upload |
| `hooks.afterVideo(ctx)` | none | Runs after the built-in upload step (or when it was skipped) |
| `hooks.onFailure(ctx)` | none | Runs when the workflow failed (the video file may still exist) |

A complete example is in `config.hooks-example.js`.

---

## 2. Schedule: run me at…

```js
schedule: { at: '03:00' }          // next 03:00 UTC (today, or tomorrow if already past)
schedule: { at: '+90m' }           // 90 minutes from when the run starts
schedule: { at: '+2h' }            // 2 hours from now
schedule: { at: '2026-12-14T03:00:00Z' }   // an exact time (ISO format)
```

- **How it works:** the workflow reads the config first, then *sleeps* until the time, then
  starts everything (including starting Kaggle). Nothing runs on Kaggle while it waits, so
  no GPU quota is used.
- **Cost:** sleeping is free on a public repo.
- **Time zone:** `'HH:MM'` is **UTC**. (Zimbabwe is UTC+2, so `03:00` UTC = 05:00 local; use `'01:00'` for 03:00 local.)
- **Limit:** it waits at most **3 hours**. For a later time, start the run closer to it
  (or start it at night and use `+2h`). If the time has already passed, the run starts immediately.
- **You still have to trigger the run** (`gh workflow run …` or a push). The schedule only
  delays the start; it doesn't start a run by itself.
- **Log line:** `⏳ Waiting 87 min until 2026-12-14 03:00 UTC`.

---

## 3. Kaggle patience: waiting for a GPU slot

Kaggle sometimes queues your notebook behind other users. The workflow now waits instead of
giving up quickly.

```js
output: { gpu: { maxWaitMinutes: 60, onTimeout: 'fail' } }
```

### What you'll see
```
🧠 Kaggle will load: image,tts,chatterbox   (will wait up to 60 min for a GPU slot)
🚀 Kaggle GPU kernel pushed
⏳ Kaggle: … status queued …  | waited 12 of 60 min
✅ GPU server online: https://…
```

### Choosing `onTimeout`

| Value | If Kaggle isn't ready in time | Best for |
|---|---|---|
| `'fallback'` (default) | The run continues with **local** voice/images (Kokoro on CPU, Pollinations) | Quick drafts; you don't care about quality that run |
| `'fail'` | The run **fails** with a clear message; no video is made | Final videos — retry later instead of getting a lower-quality one |

### "Maximum batch GPU session count of 2 reached"
Kaggle allows only 2 GPU sessions at once, and queued ones count. When both slots are busy the
workflow **retries every minute** until `maxWaitMinutes` runs out (it used to wrongly report
success). Old stuck `apex-gpu-server` sessions are the usual cause — stop them at
kaggle.com → *Active Events* (your token isn't allowed to cancel them from GitHub).

### No more wasted GPU quota from queued notebooks
Every notebook is created with an **expiry time** (`maxWaitMinutes + 20`). If Kaggle starts it
after that — because the run already gave up — it exits within seconds without loading any
model. It also reads the *whole history* of stop messages, so a stop sent while it was queued
still counts. Net effect: an abandoned notebook costs almost no GPU time.

### One run at a time
The workflow uses a concurrency group, so a second run **waits for the first** instead of
pushing a second notebook (which would eat both Kaggle slots).
GitHub keeps only **one waiting run**: if you trigger a third while one is running and one is
waiting, the waiting one is replaced. Trigger runs one after another.

---

## 4. Hooks: actions around the video

Hooks are functions exported next to your config. They run on the GitHub runner and receive
**the actual video file, the run logs and your secrets**.

```js
module.exports = async () => ({ /* your config */ });

module.exports.hooks = {
  async afterRender(ctx) { /* right after the render, before the built-in upload */ },
  async afterVideo(ctx)  { /* after the upload step */ },
  async onFailure(ctx)   { /* when the run failed */ },
};
```
You can also put `hooks: { … }` inside the object your config returns — both work.

### When each hook runs

| Hook | Runs when | Typical use |
|---|---|---|
| `afterRender` | The video has just been rendered (success so far) | **Deliver the file yourself** — send it to your server, bucket or API. Return a truthy value to say "delivered" |
| `afterVideo` | After the built-in upload step (it still runs if that step was skipped) | Notify you, post a webhook, make a teaser |
| `onFailure` | Anything in the workflow failed | Alert yourself; **rescue the video** if `ctx.file` exists |

A cancelled run runs no hooks. A config that defines no hooks runs none.

### The `ctx` object

| Field | What it is |
|---|---|
| `ctx.phase` | `'afterRender'`, `'afterVideo'` or `'onFailure'` |
| `ctx.file` | Full path of the finished MP4 (`null` if none exists) |
| `ctx.fileName`, `ctx.sizeBytes`, `ctx.title` | File name, size in bytes, `output.title` |
| `ctx.workDir` | The work folder (`work/`) |
| `ctx.uploadUrl` | Link from the built-in upload (GoFile, transfer.sh, oshi.at, Filebin, Catbox) **or** the link your `afterRender` hook returned |
| `ctx.uploadPlatform` | Which site was used, or `'hook'` if your hook delivered it |
| `ctx.delivered` | `true` if your `afterRender` hook reported delivery |
| `ctx.logFile` | Path of the full engine log (`logs/engine.log`), or `null` |
| `ctx.logTail(n)` | The last `n` lines of the log as text (default 80) — great for failure alerts |
| `ctx.readLog()` | The whole log as text |
| `ctx.listFiles(dir?)` | Files in `work/` (or another folder) |
| `ctx.config` | Your resolved config |
| `ctx.secrets` | All repository secrets: `ctx.secrets.MY_KEY` |
| `ctx.env` | `process.env` |
| `ctx.log(...)` | Print to the workflow log (prefixed `[hooks]`) |
| `ctx.sh(cmd)` | Run a shell command → `{ code, stdout, stderr }` (8-minute limit) |
| `ctx.fetch` | Node's `fetch` |
| `ctx.sendFile(url, opts)` | Upload the real video as `multipart/form-data` (see below) |
| `ctx.putFile(url, opts)` | Upload the raw bytes with `PUT` (pre-signed S3/R2 URLs, WebDAV…) |
| `ctx.retry(fn, {tries, delayMs})` | Run `fn` up to N times with growing waits |

**`sendFile(url, opts)`** — `opts.field` (form field, default `'file'`), `opts.fields` (extra form
values), `opts.headers`, `opts.method` (default `POST`), `opts.file` (another file than the video).
Returns `{ status, text, json }` and **throws on HTTP errors**, so `retry` works with it.

**`putFile(url, opts)`** — `opts.headers`, `opts.file`. Streams the file (no memory spike).

### Good to know
- A hook that throws is logged as `[hooks] '<phase>' hook FAILED: …` and **does not fail the run**.
  (If `afterRender` throws, the video simply counts as *not* delivered — see §5.)
- Each hook step has a limit (`afterRender` 30 min, others 15 min); each `ctx.sh` command 8 min.
- Files on the runner disappear when the job ends. If you want to keep the video, deliver it in `afterRender`.
- Hooks are removed from the config before rendering, so they never slow down the parallel render.
- The engine log is saved as `logs/engine.log` (the same text you see in the Actions log).

---

## 5. Delivering the video: the file or a link

The built-in upload pushes the MP4 to free file hosts and gives you a **link**. Those hosts can
be slow or down. Your config decides whether you want that link, the **file itself**, or both:

```js
output: { deliver: 'file' }     // 'url' (default) · 'file' · 'both' · 'file-or-url'
```

| `deliver` | Built-in upload to the free hosts | Your `afterRender` hook gets the file | Use it when |
|---|---|---|---|
| `'url'` (default) | **Yes** | Optional | You are happy with a link (hooks get `ctx.uploadUrl` in `afterVideo`) |
| `'file'` | **No** | **Yes — required** | The file must go to *your* server/bucket and nowhere else (private, reliable) |
| `'both'` | Yes | Yes | You want your server **and** a backup link |
| `'file-or-url'` | Only if your hook did **not** deliver | Yes | Your server is preferred; free hosts are the safety net |

### How "delivered" is decided
Your `afterRender` hook reports delivery by **returning something truthy** (`true`, or `{ url: '…' }`,
or a URL string). Throw an error (or return nothing) = *not delivered*.

```js
async afterRender(ctx) {
  const r = await ctx.retry(() => ctx.sendFile(`${ctx.secrets.MY_SERVER}/upload`, {
    headers: { authorization: `Bearer ${ctx.secrets.MY_SERVER_KEY}` },
    fields:  { title: ctx.title },
  }));
  return { url: r.json.url };               // ← delivered; this link also reaches afterVideo as ctx.uploadUrl
}
```

### Safety nets
- **`'file'` and nothing delivered:** the run **fails loudly**, and the video is first saved as a
  GitHub artifact `undelivered-video-<run>` (kept 3 days) so it is not lost.
- **`'file-or-url'`:** the free hosts upload only when your hook didn't deliver.
- **Keep a copy in GitHub storage:** `output.artifact = true` (or `{ days: 14 }`, max 90) stores the
  MP4 as an Actions artifact `video-<run>` you can download from the run page. With an artifact kept,
  `deliver: 'file'` no longer fails if your hook doesn't deliver. (GitHub storage quotas apply —
  check your plan's limits for artifacts.)
- **If even the built-in upload fails** (all 5 sites down) the run fails and `onFailure` runs — and
  `ctx.file` still exists there, so you can deliver the video from `onFailure`:

```js
async onFailure(ctx) {
  if (ctx.file) await ctx.sendFile(`${ctx.secrets.MY_SERVER}/upload`, { headers: { authorization: `Bearer ${ctx.secrets.MY_SERVER_KEY}` } });
  await ctx.fetch(`https://ntfy.sh/${ctx.secrets.MY_NTFY_TOPIC}`, { method: 'POST', body: ctx.logTail(15) });
}
```

### Which should I choose?
| I want… | Use |
|---|---|
| Simplest, no server | `deliver: 'url'` (default) |
| Most reliable and private | `deliver: 'file'` + a server/bucket you control (+ `artifact: true` as a backup) |
| Reliable but forgiving | `deliver: 'file-or-url'` |
| Everything everywhere | `deliver: 'both'` |

(`output.upload: 'always' | 'ifHookFails' | 'never'` is the low-level switch behind `deliver`;
if you set both, `upload` wins.)

---

## 6. Hook recipes

### Notify yourself (ntfy)
```js
async afterVideo(ctx) {
  await ctx.fetch(`https://ntfy.sh/${ctx.secrets.MY_NTFY_TOPIC}`, {
    method: 'POST', body: `Video ready: ${ctx.uploadUrl}`,
  });
},
async onFailure(ctx) {
  await ctx.fetch(`https://ntfy.sh/${ctx.secrets.MY_NTFY_TOPIC}`, { method: 'POST', body: 'Video run FAILED' });
},
```

### Send a webhook (Discord, Slack, your own API)
```js
async afterVideo(ctx) {
  await ctx.fetch(ctx.secrets.DISCORD_WEBHOOK, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ content: `🎬 **${ctx.title}** is ready: ${ctx.uploadUrl}` }),
  });
},
```

### Deliver the real file to your own server (multipart upload)
```js
output: { deliver: 'file-or-url' },          // server first, free hosts only if this fails
// …
async afterRender(ctx) {
  const r = await ctx.retry(() => ctx.sendFile(`${ctx.secrets.MY_SERVER}/upload`, {
    headers: { authorization: `Bearer ${ctx.secrets.MY_SERVER_KEY}` },
    fields:  { title: ctx.title },
  }), { tries: 4, delayMs: 5000 });
  return { url: r.json && r.json.url || true };          // truthy = delivered
},
```

### Deliver to a bucket or WebDAV with a raw PUT (pre-signed URL)
```js
async afterRender(ctx) {
  const url = ctx.secrets.PRESIGNED_PUT_URL;              // a pre-signed S3 / R2 / WebDAV URL
  await ctx.retry(() => ctx.putFile(url, { headers: { 'content-type': 'video/mp4' } }));
  return true;
},
```

### Deliver with scp / rsync (your own VPS)
```js
async afterRender(ctx) {
  require('fs').writeFileSync('/tmp/key', ctx.secrets.MY_SSH_KEY + '\n', { mode: 0o600 });
  const r = ctx.sh(`scp -i /tmp/key -o StrictHostKeyChecking=accept-new "${ctx.file}" ${ctx.secrets.MY_SSH_TARGET}`);
  return r.code === 0;                                    // delivered only if scp succeeded
},
```

### Send the log with a failure alert
```js
async onFailure(ctx) {
  await ctx.fetch(`https://ntfy.sh/${ctx.secrets.MY_NTFY_TOPIC}`, {
    method: 'POST', body: 'Run failed. Last log lines:\n' + ctx.logTail(20),
  });
},
```

### Attach the full log to your server
```js
async afterVideo(ctx) {
  if (ctx.logFile) await ctx.sendFile(`${ctx.secrets.MY_SERVER}/logs`, { file: ctx.logFile, field: 'log' });
},
```

### Copy to a cloud drive with rclone
```js
async afterVideo(ctx) {
  ctx.sh('curl -s https://rclone.org/install.sh | sudo bash');
  ctx.sh(`rclone copy "${ctx.file}" remote:videos --config <(echo "${ctx.secrets.RCLONE_CONF}")`);
},
```
(Store your rclone config text in the secret `RCLONE_CONF`.)

### Make a 15-second teaser
```js
async afterVideo(ctx) {
  ctx.sh(`ffmpeg -y -i "${ctx.file}" -t 15 -c copy work/teaser.mp4`);
  ctx.sh(`curl -sF "file=@work/teaser.mp4" https://oshi.at`);     // then do whatever you like with it
},
```

### Only act when it makes sense
```js
async afterVideo(ctx) {
  if (ctx.sizeBytes > 200 * 1024 * 1024) return ctx.log('File over 200 MB — skipping the upload to my server');
  // …
},
```

### Check a condition before notifying
```js
async afterVideo(ctx) {
  const ok = ctx.uploadUrl && ctx.uploadPlatform !== 'Catbox';
  ctx.log(ok ? 'Good upload' : 'Fell back to the last-resort site');
},
```

---

## 7. Secrets for hooks

Hooks read secrets from `ctx.secrets`. Add them to the repo that **runs the workflow** (your public runner repo):

```bash
gh secret set MY_NTFY_TOPIC  -R EdenMD/vitePlay
gh secret set MY_SERVER      -R EdenMD/vitePlay
gh secret set MY_SERVER_KEY  -R EdenMD/vitePlay
gh secret list -R EdenMD/vitePlay
```

- Names are up to you — use `ctx.secrets.THE_NAME` exactly as saved.
- A missing secret is `undefined` — check before using it if the hook should work without it.
- Hooks can read **all** repo secrets, including `KAGGLE_KEY` and `PRIVATE_SRC_PAT`. That is fine for your own configs; never put a config from someone else into this repo.
- GitHub hides secret values in logs, but your hook could still print a transformed copy. Don't log secrets.
- **Public repo reminder:** everything a hook prints (`ctx.log`, command output) appears in the **public** run log.

---

## 8. Testing a hook on your phone

You can run a hook in Termux without GitHub (it needs Node: `pkg install nodejs`):

```bash
cd ~/ApexVUltra1
mkdir -p work && echo test > work/test.mp4               # a fake video file
UPLOAD_URL="https://example.com/v" UPLOAD_PLATFORM="GoFile" \
APEX_ALL_SECRETS='{"MY_NTFY_TOPIC":"my-test-topic"}' \
node scripts/run-hooks.js afterVideo config.hooks-example.js
```
You should see `[hooks] running 'afterVideo' hook …` and `finished`. Use `onFailure` to test
the failure hook. Delete `work/test.mp4` afterwards.

To see what the workflow will read from a config (schedule, wait, models, hooks):

```bash
node scripts/config-plan.js config.hooks-example.js
```
Output looks like:
```
APEX_NEED=tts
APEX_WAIT_MIN=60
APEX_ON_TIMEOUT=fail
APEX_RUN_AT=1797148042
APEX_HAS_HOOKS=true
```
(`APEX_RUN_AT` is a Unix timestamp; empty means "start now".)

---

## 9. What happens when, step by step

1. **Read run plan** — the config is loaded once; schedule, wait time, `onTimeout`, needed models and whether hooks exist are noted. If the config can't be read, safe defaults are used.
2. **Wait until scheduled time** — only if `schedule.at` is set.
3. **Start Kaggle** — notebook pushed (retrying every minute if both slots are busy), with an expiry time.
4. **Runner setup** — installs happen while Kaggle starts.
5. **Connect to Kaggle** — waits up to `maxWaitMinutes` with a status line every minute. On timeout: `fail` or fallback per `onTimeout`.
6. **Generate video** — images, voices, timing, render (as before). The engine log is also saved to `logs/engine.log`. Kaggle is stopped as soon as the GPU work is done.
7. **Stop Kaggle / clean up** — always runs.
8. **`afterRender` hook** — gets the real video file and logs; may deliver it (return truthy).
9. **Keep as GitHub artifact** — only if `output.artifact` is set.
10. **Built-in upload** — skipped or run depending on `output.deliver` (§5); the link is recorded for hooks.
11. **`afterVideo` hook** (success) or **`onFailure` hook** (failure).

---

## 10. Safety and limits

| Topic | Detail |
|---|---|
| Hook failures | Logged, never fail the run |
| Hook time limit | `afterRender` 30 min; `afterVideo` / `onFailure` 15 min; 8 min per `ctx.sh` command |
| Secrets | Hooks see all repo secrets; keep configs your own |
| Public logs | Hook output is visible to everyone on a public repo |
| Schedule cap | 3 hours of waiting; `'HH:MM'` is UTC |
| Kaggle wait cap | 240 minutes (`maxWaitMinutes`) |
| Whole job limit | 6 hours (GitHub hosted runner maximum) including schedule + queue waits |
| Runs per time | One at a time; GitHub keeps one waiting run |
| Cancelled runs | Run no hooks (Kaggle is still stopped) |
| Video changes | Hooks can't change the video — they deliver or react to it |
| File uploads | `sendFile` / `putFile` stream from disk; your server decides the size limit |
| Artifact storage | GitHub artifact quotas apply (check your plan) |

---

## 11. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Hook never runs | The config must define `hooks`; check `node scripts/config-plan.js <config>` shows `APEX_HAS_HOOKS=true`. A config that fails to load early gets defaults (no hooks) |
| `[hooks] no 'afterVideo' hook defined` | Hook name misspelled — it must be `afterVideo` / `onFailure` |
| `hook FAILED: …` | Read the error; the video is safe. Test it locally (§7) |
| `ctx.secrets.X` is `undefined` | Secret not set on the runner repo, or the name differs |
| `ctx.file` is `null` | No MP4 in `work/` (e.g. the render itself failed) |
| `deliver: 'file'` run failed with "video was not delivered" | Your `afterRender` hook threw or returned nothing. Download the `undelivered-video-<run>` artifact, fix the hook (return `true` or `{ url }`), or use `'file-or-url'` |
| Both my server and the free hosts got the file | `deliver` is `'both'` (or default `'url'` with an `afterRender` hook). Use `'file'` or `'file-or-url'` |
| `sendFile → HTTP 413` | Your server's upload limit is smaller than the video; raise it |
| `sendFile → HTTP 401/403` | Wrong header or secret name; check `ctx.secrets.NAME` |
| `ctx.logFile` is `null` | The log is created by the *Generate video* step; it doesn't exist if that step never started |
| Schedule ignored | Format wrong — use `'HH:MM'`, `'+90m'`, `'+2h'` or an ISO time; check `APEX_RUN_AT` with `config-plan.js` |
| Run starts instantly though a time was set | The time had already passed, or the config couldn't be read early |
| Run failed with "onTimeout: fail" | Kaggle was busy longer than `maxWaitMinutes`; raise it, retry later, or use `'fallback'` |
| `Maximum batch GPU session count` for many minutes | Old notebooks hold both slots; stop them at kaggle.com → *Active Events* |
| A waiting run disappeared | GitHub keeps only one waiting run per concurrency group; trigger runs one at a time |
| Config loads fine locally but the plan step shows defaults | The config needs an npm package that isn't installed yet at that early step; move that code into the hook or import it lazily |

Back to the main guide: [Using_ApexVUltra.md](Using_ApexVUltra.md).
