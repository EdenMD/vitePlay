# ApexRun — public runner for the private ApexVUltra1 engine

This repo is intentionally tiny. It holds:
- `.github/workflows/generate-video.yml` — the workflow (generated, don't edit by hand)
- your **config files** (`config*.js`)

At run time the workflow checks out the **private** engine repo `EdenMD/ApexVUltra1`
with a token, copies the config you picked next to it, and renders the video here
on a **public** runner (4 cores, 16 GB, free minutes). The engine code never lives in
this repo.

## One-time setup

1. Create a PAT that can read the private engine repo:
   GitHub → Settings → Developer settings → Personal access tokens →
   *Fine-grained* → Repository access: only `ApexVUltra1` → Permissions → **Contents: Read-only**.
2. Add the secrets **to this public repo** (not the private one):
   ```bash
   gh secret set PRIVATE_SRC_PAT      # the token from step 1
   gh secret set KAGGLE_USERNAME
   gh secret set KAGGLE_KEY           # keep the KGAT_ prefix
   gh secret set PEXELS_API_KEY       # …and any other media keys you use
   ```
3. Put your configs in this repo's root (`config.js`, `config.mychannel.js`, …).

## Run

```bash
gh workflow run "Generate Video" -f config=config.mychannel.js
gh run watch
```
Pushing a changed `config*.js` also triggers a run (default `config.js`).

## What is public and what is not

| Public (anyone can see) | Private |
|---|---|
| Workflow file, config files in this repo | Engine source code (`src/`, `engine-ci.js`, Kaggle server) |
| **Run logs**: step output, scene counts, some script text, **upload links** | Secrets (masked in logs) |

- Run logs of a public repo are readable by everyone — including the video's upload link.
  If a video must stay unlisted, don't use the public runner for it.
- Keep voice samples and songs in the **private** repo's `voices/` and `audio/` folders
  (reference them as `./voices/…`), not here.
- A config can also live in the private repo; the workflow looks here first, then there.

## Updating the workflow

Whenever the private repo's workflow changes, regenerate this one:
```bash
cd ~/ApexVUltra1 && python3 scripts/make-public-workflow.py
cp public-repo/.github/workflows/generate-video.yml ~/ApexRun/.github/workflows/
cd ~/ApexRun && git add -A && git commit -m "update workflow" && git push
```
