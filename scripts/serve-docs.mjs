/**
 * Serve the Storybook static build for `test:docs`. If `storybook-static`
 * is missing (a fresh clone, or a clean tree), build it first so
 * `pnpm check` does not hang waiting for a server that never has index.json.
 */
import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

if (!existsSync('storybook-static/index.json')) {
  console.error('storybook-static is missing; building Storybook…');
  const built = spawnSync('pnpm', ['build-storybook'], { stdio: 'inherit' });
  if (built.status !== 0) process.exit(built.status ?? 1);
  if (!existsSync('storybook-static/index.json')) {
    console.error(
      'storybook-static/index.json was not produced; cannot run test:docs.',
    );
    process.exit(1);
  }
}

const child = spawn(
  process.execPath,
  ['scripts/serve-static.mjs', 'storybook-static', '6007'],
  { stdio: 'inherit' },
);
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
