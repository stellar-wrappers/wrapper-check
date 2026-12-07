/**
 * Generate one ElevenLabs clip per shot, so each section can be placed at its
 * own timestamp instead of one continuous read that drifts out of sync.
 *
 * Timing and copy live in `docs/submission/voiceover-sections.json`. Clips are
 * written to `docs/submission/voiceover/NN-<id>.mp3`; the mux command that
 * places them is in `docs/SUBMISSION.md`.
 *
 * The key is read from the environment (the package script loads `.env.local`)
 * and is sent only in the `xi-api-key` header. It is never printed.
 *
 * Usage: pnpm voiceover:sections
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const API = "https://api.elevenlabs.io/v1/text-to-speech";
const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George (warm storyteller)
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID ?? "eleven_multilingual_v2";
const SECTIONS_PATH = "docs/submission/voiceover-sections.json";
const OUT_DIR = "docs/submission/voiceover";
const MIN_BYTES = 1_000;

interface Section {
  id: string;
  shot: string;
  start: number;
  end: number;
  text: string;
}

async function main(): Promise<void> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ELEVENLABS_API_KEY is not set. Add it to .env.local (never commit it), then run pnpm voiceover:sections.",
    );
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID ?? DEFAULT_VOICE_ID;
  const raw = await readFile(path.join(process.cwd(), SECTIONS_PATH), "utf8");
  const sections = JSON.parse(raw) as Section[];
  if (!Array.isArray(sections) || sections.length === 0) {
    throw new Error(`${SECTIONS_PATH} has no sections`);
  }

  const outDir = path.join(process.cwd(), OUT_DIR);
  await mkdir(outDir, { recursive: true });

  let index = 0;
  for (const section of sections) {
    index += 1;
    const name = `${String(index).padStart(2, "0")}-${section.id}.mp3`;
    const text = section.text.trim();
    if (!text) throw new Error(`Section ${section.id} has no text`);

    const response = await fetch(
      `${API}/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "audio/mpeg",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.75,
            style: 0,
            use_speaker_boost: true,
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(
        `ElevenLabs returned HTTP ${response.status} for section "${section.id}". Check the key, voice id, and account quota.`,
      );
    }

    const audio = new Uint8Array(await response.arrayBuffer());
    if (audio.byteLength < MIN_BYTES) {
      throw new Error(`Section "${section.id}" came back unexpectedly small`);
    }

    await writeFile(path.join(outDir, name), audio);
    console.log(
      `${name}  ${section.start}s-${section.end}s  ${audio.byteLength} bytes  ${text.length} chars  ${section.shot}`,
    );

    // Gentle spacing so a burst of requests does not trip the per-second limit.
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  console.log(`wrote ${sections.length} section clip(s) to ${OUT_DIR}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

export {};
