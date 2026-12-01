import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const root = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'storybook-static',
);
const indexPath = join(root, 'index.json');

function docsIds(): string[] {
  if (!existsSync(indexPath)) {
    throw new Error(
      'storybook-static/index.json is missing. Run `pnpm build-storybook` first.',
    );
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as {
    entries?: Record<string, { id?: string; type?: string }>;
  };
  const ids = Object.values(index.entries ?? {})
    .filter((entry) => entry.type === 'docs' && entry.id)
    .map((entry) => entry.id as string)
    .sort();
  if (ids.length === 0) {
    throw new Error('storybook-static/index.json has no docs entries.');
  }
  return ids;
}

for (const id of docsIds()) {
  test(`docs page ${id} loads`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    const response = await page.goto(`/iframe.html?id=${id}&viewMode=docs`, {
      waitUntil: 'domcontentloaded',
    });
    expect(response, `no response for ${id}`).toBeTruthy();
    expect(response!.ok(), `${id} returned ${response!.status()}`).toBeTruthy();
    const docs = page.locator('#storybook-docs');
    await expect(docs).toBeVisible({ timeout: 15_000 });
    await expect(docs.locator('.sbdocs-wrapper')).toBeVisible();
    // Storybook keeps .sb-errordisplay in the iframe DOM even when idle.
    await expect(page.locator('.sb-errordisplay')).toBeHidden();
    expect(errors, errors.join('\n')).toEqual([]);
  });
}
