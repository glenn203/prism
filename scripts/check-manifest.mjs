#!/usr/bin/env node
/**
 * Analyse into a temporary directory and fail if the committed
 * custom-elements.json does not match. The tracked file is not rewritten.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = mkdtempSync(join(process.cwd(), '.prism-cem-'));
let code = 0;
try {
  const analyze = spawnSync(
    join('node_modules', '.bin', 'cem'),
    [
      'analyze',
      '--' + 'config',
      'custom-elements-manifest.config.mjs',
      '--' + 'outdir',
      basename(dir),
    ],
    { stdio: 'inherit' },
  );
  if (analyze.status !== 0) {
    code = analyze.status ?? 1;
  } else {
    const generated = join(dir, 'custom-elements.json');
    const diff = spawnSync('diff', ['-u', 'custom-elements.json', generated], {
      encoding: 'utf8',
    });
    if (diff.stdout) process.stdout.write(diff.stdout);
    if (diff.stderr) process.stderr.write(diff.stderr);
    if (diff.status) code = diff.status;
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (code) process.exit(code);
