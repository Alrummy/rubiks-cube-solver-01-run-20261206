import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName, solveFacelets } from './solver.mjs';

// We search the cube from both sides; even cubes deserve a second opinion.
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(inputDir).sort()) {
  let moves = [];
  try {
    moves = solveFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8')) ?? [];
  } catch {
    moves = [];
  }
  mkdirSync(join(outDir, id), { recursive: true });
  writeFileSync(join(outDir, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
