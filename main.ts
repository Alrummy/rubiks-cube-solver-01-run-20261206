import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName, solveFacelets } from './solver.mjs';

// We search each cube twice, with a larger second-pass node budget.
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ids = readdirSync(inputDir).sort();
const firstLengths = new Map<string, number>();

for (const id of ids) {
  let moves = [];
  try {
    moves = solveFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8'), 1400000) ?? [];
  } catch {
    moves = [];
  }
  mkdirSync(join(outDir, id), { recursive: true });
  writeFileSync(join(outDir, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
  firstLengths.set(id, moves.length);
}

for (const id of ids) {
  try {
    const moves = solveFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8'), 8000000);
    if (moves && moves.length < firstLengths.get(id)!) {
      writeFileSync(join(outDir, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
    }
  } catch {
    // Keep the pass-one solution when the longer search fails.
  }
}
