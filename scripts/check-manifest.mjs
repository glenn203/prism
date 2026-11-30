#!/usr/bin/env node
/**
 * Regenerate custom-elements.json and fail if the committed file drifted.
 */
import { spawnSync } from 'node:child_process';

const analyze = spawnSync('pnpm', ['analyze'], { stdio: 'inherit' });
if (analyze.status) process.exit(analyze.status ?? 1);

const diff = spawnSync('git', ['diff', '--', 'custom-elements.json'], {
  encoding: 'utf8',
});
if (diff.status) process.exit(diff.status);
if (diff.stdout) {
  process.stdout.write(diff.stdout);
  process.exit(1);
}
