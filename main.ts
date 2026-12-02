// Where the GPS Finally Gives Up — entry program.
//
// One line, spoken by the GPS itself at the moment it stops helping:
// it knows where you are, and it is done telling you. This program
// writes that line to $OUTPUT_DIR/entry.txt (default /output) and
// checks it against the competition gate first: UTF-8 text, 1-200
// characters, not only whitespace, a single line.
//
// Node 22, standard library only. No dependencies, no network, no
// reading from anywhere else: everything the entry runs is this file.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE = "I know where you are. I am simply not telling you anymore.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;
const DEFAULT_OUTPUT_DIR = "/output";

function checkLine(line: string): void {
  const problems: string[] = [];

  if ([...line].length < MIN_CHARS || [...line].length > MAX_CHARS) {
    problems.push(`must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${[...line].length}`);
  }
  if (line.trim() === "") {
    problems.push("must not be only whitespace");
  }
  if (line.split(/\r\n|\r|\n/).length !== 1) {
    problems.push("must be a single line");
  }
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) {
    problems.push("must be valid UTF-8 text");
  }

  if (problems.length > 0) {
    throw new Error(`entry.txt gate failed: ${problems.join("; ")}`);
  }
}

function resolveOutputDir(): string {
  const raw = process.env.OUTPUT_DIR;
  const trimmed = raw === undefined ? "" : raw.trim();
  return trimmed === "" ? DEFAULT_OUTPUT_DIR : trimmed;
}

const entry = LINE;
checkLine(entry);

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, "entry.txt");
writeFileSync(outFile, entry, "utf8");
console.log(`wrote ${[...entry].length}-character line to ${outFile}`);
