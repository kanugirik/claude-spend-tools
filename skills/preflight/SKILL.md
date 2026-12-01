---
name: preflight
description: Before starting any new project or large task, show an estimate of the Claude tokens it will use, which paid API keys it will call (fal.ai, Gemini, ElevenLabs, OpenAI, Replicate and so on), the expected spend on each and the current balance, then wait for approval. For narration, explainer, reel or any AI video, render key frames as still images first and build the full video only after the user approves them. Use at the start of every project, and whenever the user says "preflight", "how much will this cost", "token estimate" or "check balance".
---

# Preflight: cost check, then frame approval

Two gates. Do not skip either, and do not start paid or long work until the user says yes.

## Gate 1: cost estimate before any work

Before writing files, generating media or calling a paid API, post one short table and stop.

### 1. Claude tokens

Estimate from the size of the job and say it is a range, not a measurement:

| Job size | Examples | Rough tokens |
|---|---|---|
| Small | one edit, one question, one caption | 20k–80k |
| Medium | a carousel, a page section, a 30–60 s video | 150k–500k |
| Large | a full page or app feature, a multi-scene video, a refactor | 0.5M–2M |

Name what drives the number (files to read, images to look at, render-and-check loops). Most of the cost comes from re-reading context, so say so if the job needs many iterations. If the `spend-ledger` skill is installed, look at past entries for similar jobs and use them to sharpen the estimate.

### 2. Paid API keys

Find which paid services the job will call:
- Look at the scripts the project will run and any `.env` it uses. Read key **names only** (`grep -o '^[A-Z_]*=' .env`). Never print, echo, paste or log a key value.
- Free tools need no line: edge-tts, ffmpeg, local Whisper, local renders (Remotion, Hyperframes, headless Chrome) and similar.

For each paid service, give:
- **What it is used for and how many units** (e.g. 6 clips × 5 s, 900 characters of TTS, 8 images).
- **Price per unit and estimated total.** Prices change, so take them from the provider's pricing page on the day and give the date. Label the total "estimate". Add a margin for retries (usually ×1.5 for video and images).
- **Balance.** Check it only through a provider's documented, read-only endpoint and never show the key. Example: ElevenLabs `GET https://api.elevenlabs.io/v1/user/subscription` with header `xi-api-key` → remaining = `character_limit - character_count`. If you are not sure a balance endpoint exists, do not invent one: say "balance not available by API" and give the provider's billing page.
- If the estimate is more than the known balance, say so plainly and suggest a cheaper route (fewer or shorter clips, free TTS, a cheaper model).

### 3. Output format

```
Preflight — <project>
Claude tokens: ~<low>–<high> (<why>)

| Service | Used for | Units | Price (date) | Est. cost | Balance |
|---|---|---|---|---|---|
| <service> (<model>) | B-roll clips | 6 × 5 s | $x/s (<date>) | ~$y | <balance or billing page> |
| edge-tts | voiceover | — | free | $0 | — |

Total paid estimate: ~$<n> (in the user's currency too, if not USD)
Proceed?
```

Then **stop and wait**. A clear yes is approval for the amounts shown. If later work would go more than about 25% over the estimate, or would call a service not in the table, stop and ask again.

## Gate 2: video, frames first

For any narration, explainer, reel or AI-generated video:

1. Write the script and the scene list (scene number, time range, voiceover line, what is on screen).
2. Render **one still per scene** (and an extra one for any scene with a big change partway) as PNG, with the project's own still renderer (Remotion/Hyperframes still render, ffmpeg or an HTML screenshot). For paid AI video, the stills are the reference images or first frames: generate them (cheap) before any clip (expensive).
3. Put them on one contact sheet (`ffmpeg ... tile=` or a simple grid) labelled with scene number, time and voiceover line, and show it to the user.
4. **Stop and wait.** No paid voiceover, paid video models or full render before approval.
5. Apply the feedback, re-render only the changed frames and show them again. Repeat until approved.
6. Only then: voiceover, clips, sound, full render.

## After the job

Report the actual spend against the Gate 1 estimate. If the `spend-ledger` skill is installed, record each paid service with it.

## Rules

- Approval is per job. A yes for one estimate does not cover a later, bigger run.
- Never show, type or save API key values. The user puts keys in `.env` themselves.
- If no paid API is involved and the job is small, a one-line preflight is enough ("~50k tokens, no paid APIs. Proceed?").
