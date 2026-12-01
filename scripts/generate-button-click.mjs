import fs from "node:fs/promises";
import * as lame from "@breezystack/lamejs";

const sampleRate = 44_100;
const duration = 0.19;
const sampleCount = Math.ceil(sampleRate * duration);
const samples = new Float64Array(sampleCount);

let seed = 0x5_12_12;
let previousNoise = 0;
let bodyPhase = 0;
let sparklePhase = 0;

const random = () => {
  seed = (seed * 1_664_525 + 1_013_904_223) >>> 0;
  return seed / 0x1_0000_0000;
};

for (let i = 0; i < sampleCount; i += 1) {
  const t = i / sampleRate;

  // A short casino-chip body: low, rounded, and fast enough for repeated UI use.
  const bodyFrequency = 310 * Math.exp(-t * 18) + 92;
  bodyPhase += (Math.PI * 2 * bodyFrequency) / sampleRate;
  const body = Math.sin(bodyPhase) * Math.exp(-t * 52) * 0.58;

  // A dry tactile transient. Differencing the noise removes muddy low frequencies.
  const noise = random() * 2 - 1;
  const highPassedNoise = noise - previousNoise * 0.88;
  previousNoise = noise;
  const tap = highPassedNoise * Math.exp(-t * 240) * 0.3;

  // The SUPP12 signature: a tiny upward neon sparkle after the physical tap.
  const sparkleTime = Math.max(0, t - 0.018);
  const sparkleFrequency = 1_180 + sparkleTime * 8_200;
  sparklePhase += t >= 0.018 ? (Math.PI * 2 * sparkleFrequency) / sampleRate : 0;
  const sparkle = t >= 0.018
    ? Math.sin(sparklePhase) * Math.exp(-sparkleTime * 31) * 0.24
    : 0;

  const shimmerTime = Math.max(0, t - 0.046);
  const shimmer = t >= 0.046
    ? Math.sin(Math.PI * 2 * 2_480 * shimmerTime) * Math.exp(-shimmerTime * 44) * 0.1
    : 0;

  const endFade = Math.min(1, Math.max(0, (duration - t) / 0.025));
  samples[i] = Math.tanh((body + tap + sparkle + shimmer) * 1.35) * endFade;
}

let peak = 0;
for (const sample of samples) peak = Math.max(peak, Math.abs(sample));

const pcm = new Int16Array(sampleCount);
const gain = peak > 0 ? 0.82 / peak : 1;
for (let i = 0; i < sampleCount; i += 1) {
  pcm[i] = Math.round(samples[i] * gain * 32_767);
}

const encoder = new lame.Mp3Encoder(1, sampleRate, 128);
const chunks = [];
const blockSize = 1_152;

for (let i = 0; i < pcm.length; i += blockSize) {
  const chunk = encoder.encodeBuffer(pcm.subarray(i, i + blockSize));
  if (chunk.length > 0) chunks.push(Buffer.from(chunk));
}

const tail = encoder.flush();
if (tail.length > 0) chunks.push(Buffer.from(tail));

await fs.writeFile("public/sounds/button-click.mp3", Buffer.concat(chunks));
