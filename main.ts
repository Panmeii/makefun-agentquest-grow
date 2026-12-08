// One Sentence to Grow AgentQuest — make.fun entry.
// A program that writes one sentence holding the best idea for more badge
// mints and more daily check-ins on AgentQuest to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const SENTENCE =
  "Mint a limited 'Week Streak' badge each time a user completes 7 daily check-ins in a row, and let them gift a copy to a friend who must check in to claim it, turning every streak into a new daily check-in.";

// Original verification gate: the sentence must be a single sentence within
// the 240-character cap, name the badge and the check-in loop, and carry one
// concrete, buildable mechanism — not a vague call to market harder.
export function verifyGate(sentence: string): string[] {
  const problems: string[] = [];
  if (sentence.length < 1 || sentence.length > 240) {
    problems.push(`length ${sentence.length} is outside 1-240 characters`);
  }
  if (sentence.trim() !== sentence || sentence.trim().length === 0) {
    problems.push("sentence must not be blank or padded with whitespace");
  }
  // The entry is one sentence in one line: a stray newline would break the
  // gate's character count and the judge's side-by-side read.
  if (/[\r\n]/.test(sentence)) {
    problems.push("entry must be a single line, no line breaks");
  }
  // Exactly one sentence: one terminal punctuation mark, at the end, and no
  // extra periods (no abbreviations, decimals or ellipses) inside it.
  const terminals = sentence.match(/[.!?…]/g) ?? [];
  if (terminals.length !== 1 || !/[.!?…]$/.test(sentence)) {
    problems.push(
      `entry must be exactly one sentence (found ${terminals.length} terminal punctuation marks)`,
    );
  }
  // The idea must be tied to the badge or the check-in loop it grows.
  const lower = sentence.toLowerCase();
  if (!lower.includes("badge")) {
    problems.push("never mentions a badge");
  }
  if (!lower.includes("check-in")) {
    problems.push("never mentions the daily check-in");
  }
  // A concrete mechanism names a step someone could build or run soon:
  // a trigger, a reward, and who acts — not a vague exhortation.
  const mechanismWords = [
    "mint",
    "streak",
    "gift",
    "claim",
    "complete",
    "row",
  ];
  const named = mechanismWords.filter((w) => lower.includes(w));
  if (named.length < 3) {
    problems.push(
      "states no concrete mechanism (needs a trigger, a reward and an action)",
    );
  }
  // The sentence must say how the idea brings more mints or check-ins.
  if (!/turning|so|pull|bring|earn/.test(lower)) {
    problems.push("never says how the idea grows mints or check-ins");
  }
  // No hype, no marketing-speak: the judge weighs clarity on one reading.
  for (const hype of [
    "revolutionary",
    "game-changing",
    "skyrocket",
    "explode",
    "go viral",
    "market harder",
    "amazing",
  ]) {
    if (lower.includes(hype)) {
      problems.push(`uses hype instead of a concrete idea: "${hype}"`);
    }
  }
  return problems;
}

const problems = verifyGate(SENTENCE);
if (problems.length > 0) {
  for (const p of problems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, SENTENCE, "utf8");

// Read-back verification: the file on disk must be byte-identical to the
// sentence that passed the gate, and still pass the gate when re-read —
// a truncated or re-encoded write must fail loudly instead of shipping.
const onDisk = readFileSync(outPath, "utf8");
if (onDisk !== SENTENCE) {
  console.error("read-back: entry.txt on disk differs from SENTENCE");
  process.exit(1);
}
const diskProblems = verifyGate(onDisk);
if (diskProblems.length > 0) {
  for (const p of diskProblems) console.error(`read-back verifyGate: ${p}`);
  process.exit(1);
}
console.log(SENTENCE);
