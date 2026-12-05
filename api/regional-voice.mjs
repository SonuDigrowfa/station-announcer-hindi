import initEngine from "@echogarden/espeak-ng-emscripten";

const languages = new Set(["mr", "ta", "te", "kn", "ml", "bn", "or", "gu", "pa", "as"]);
const maxSamples = 1400000;
let synthesizer;

function getSynthesizer() {
  if (!synthesizer) {
    synthesizer = initEngine()
      .then(mod => new mod.eSpeakNGWorker())
      .catch(error => { synthesizer = undefined; throw error; });
  }
  return synthesizer;
}

function makeWav(chunks, count, hz) {
  const wav = Buffer.allocUnsafe(44 + count * 2);
  wav.write("RIFF", 0); wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(hz, 24); wav.writeUInt32LE(hz * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write("data", 36); wav.writeUInt32LE(count * 2, 40);
  let pos = 44;
  for (const chunk of chunks) for (const value of chunk) { wav.writeInt16LE(value, pos); pos += 2; }
  return wav;
}

function splitByPronunciation(text, language) {
  const runs = [];
  let mode = null, chunk = "", lead = "";
  for (const token of text.match(/\p{L}[\p{L}\p{M}\u200c\u200d]*|[^\p{L}]+/gu) || []) {
    let next = null;
    if (/\p{Script=Latin}/u.test(token)) next = "en-in";
    else if (language !== "mr" && /\p{Script=Devanagari}/u.test(token)) next = "hi";
    else if (/\p{L}/u.test(token)) next = language;
    if (!next) {
      if (mode) chunk += token; else lead += token;
    } else {
      if (mode && next !== mode) {
        runs.push([mode, chunk.trim()]);
        chunk = "";
      }
      chunk += lead + token;
      lead = "";
      mode = next;
    }
  }
  if (chunk.trim()) runs.push([mode, chunk.trim()]);
  return runs.length && runs.length <= 28 ? runs : [[language, text]];
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }
  if (req.headers["sec-fetch-site"] === "cross-site") {
    return res.status(403).json({ error: "Use the app to generate audio." });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    return res.status(415).json({ error: "Expected JSON." });
  }
  let body = req.body;
  try { if (typeof body === "string") body = JSON.parse(body); }
  catch { return res.status(400).json({ error: "Invalid JSON." }); }
  const language = body?.language;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!languages.has(language) || !text || text.includes("\u0000") || Array.from(text).length > 1400) {
    return res.status(400).json({ error: "A supported language and up to 1,400 characters are required." });
  }
  try {
    const voice = await getSynthesizer();
    const chunks = [];
    let count = 0, tooLong = false;
    const runs = splitByPronunciation(text, language);
    for (const [locale, phrase] of runs) {
      if (voice.set_voice("", locale, 0, 0, "") !== 0) throw Error("Voice unavailable");
      voice.set_rate(135);
      voice.set_pitch(47);
      voice.synthesize(phrase, chunk => {
        if (!chunk?.length) return false;
        if (count + chunk.length > maxSamples) { tooLong = true; return true; }
        count += chunk.length;
        chunks.push(chunk.slice());
        return false;
      });
      if (tooLong) break;
    }
    if (tooLong) return res.status(422).json({ error: "The audio is too long. Try fewer via stations." });
    if (!count) throw Error("Empty audio");
    res.setHeader("Content-Type", "audio/wav");
    return res.status(200).send(makeWav(chunks, count, voice.samplerate));
  } catch (error) {
    console.error("Regional speech synthesis failed:", error?.message || "Unknown error");
    return res.status(503).json({ error: "Regional audio is temporarily unavailable." });
  }
}
