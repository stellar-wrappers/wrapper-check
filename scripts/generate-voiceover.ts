/**
 * Generate the submission demo voiceover with ElevenLabs.
 *
 * The key is read from the environment (the package script loads `.env.local`)
 * and is sent only in the `xi-api-key` header. It is never printed.
 *
 * Usage: pnpm voiceover
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const API = "https://api.elevenlabs.io/v1/text-to-speech";
const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George (warm storyteller)
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID ?? "eleven_multilingual_v2";
const SCRIPT_PATH = "docs/submission/voiceover.txt";
const OUT_PATH = "docs/submission/wrapper-check-voiceover.mp3";

async function main(): Promise<void> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ELEVENLABS_API_KEY is not set. Add it to .env.local (never commit it), then run pnpm voiceover.",
    );
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID ?? DEFAULT_VOICE_ID;
  const text = (await readFile(path.join(process.cwd(), SCRIPT_PATH), "utf8")).trim();
  if (!text) throw new Error(`${SCRIPT_PATH} is empty`);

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
      `ElevenLabs returned HTTP ${response.status}. Check the key, voice id, and account quota.`,
    );
  }

  const audio = new Uint8Array(await response.arrayBuffer());
  if (audio.byteLength < 1_000) {
    throw new Error("ElevenLabs returned an unexpectedly small audio file");
  }

  const target = path.join(process.cwd(), OUT_PATH);
  await writeFile(target, audio);
  console.log(
    `wrote ${OUT_PATH} (${audio.byteLength} bytes; ${text.length} characters; voice ${voiceId})`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

export {};
