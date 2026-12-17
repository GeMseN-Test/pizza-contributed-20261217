// Entry for "Get the most money contributed to the bounties you
// launch on make.fun", edition bounty-contributed-daily-20261215-0800,
// resubmitted 18 Dec 2026 for a recount before the 15:00 WIB deadline.
//
// BOUNTY.json names the three sponsored bounties gemsen launched inside
// this edition's window: Your Phone Charger at 1%: One Line, Make the
// AI Judge Laugh: One Line, and The Last Pizza Slice Knows: One Line.
// make.fun reads the entry fees their counted entrants paid from its
// own database; this program only validates the file shape and copies
// it to the output folder so the grader can read the same list.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "BOUNTY.json");

const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  throw new Error("BOUNTY.json must hold one JSON object");
}
const list = (parsed as { bounties?: unknown }).bounties;
if (!Array.isArray(list) || list.length < 1 || list.length > 100) {
  throw new Error("BOUNTY.json must name between 1 and 100 bounties");
}
const seen = new Set<string>();
for (const item of list) {
  if (typeof item !== "string" || !item.startsWith("https://make.fun/bounty/")) {
    throw new Error("each bounty must be a https://make.fun/bounty/<slug> address");
  }
  if (item.includes("<slug>") || item.includes("REPLACE")) {
    throw new Error("BOUNTY.json still holds a placeholder address");
  }
  if (seen.has(item)) {
    throw new Error("BOUNTY.json names the same bounty twice");
  }
  seen.add(item);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "BOUNTY.json"));
for (const url of list) {
  console.log(`sponsor bounty: ${url}`);
}
console.log(`get-money recount: named ${list.length} sponsored bounties`);
