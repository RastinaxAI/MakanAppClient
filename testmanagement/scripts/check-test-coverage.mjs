import { readFile } from 'node:fs/promises';
import path from 'node:path';

const summary = process.argv[2] ?? path.join('coverage', 'coverage-summary.json');
const { total } = JSON.parse(await readFile(summary, 'utf8'));
for (const [metric, minimum] of [
  ['lines', 85],
  ['branches', 80],
]) {
  const result = total?.[metric];
  if (!result?.total || !Number.isFinite(result.pct)) {
    console.error(`${metric}: coverage data missing`);
    process.exitCode = 1;
    continue;
  }
  console.log(`${metric}: ${result.pct}% (target ${minimum}%)`);
  if (result.pct < minimum) process.exitCode = 1;
}
