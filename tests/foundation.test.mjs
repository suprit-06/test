import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('Process 1 project foundation', () => {
  it('documents the small-process MVP delivery plan', () => {
    const roadmap = read('docs/mvp-process.md');

    for (const heading of [
      'Process 1 — Project and Database Foundation',
      'Process 2 — Authentication and User Preferences',
      'Process 3 — Accounts, Categories, and Transactions',
      'Process 5 — Analytics Dashboard APIs'
    ]) {
      assert.match(roadmap, new RegExp(heading));
    }
  });

  it('documents the file-system structure and feature-module convention', () => {
    const structure = read('docs/project-structure.md');

    assert.match(structure, /spendwise-mvp\//);
    assert.match(structure, /src\/modules\/<feature>\//);
    assert.match(structure, /auth\.routes\.ts/);
    assert.match(structure, /transactions\.service\.ts/);
    assert.match(structure, /npm run preview/);
  });

  it('contains the expected API foundation files', () => {
    for (const path of [
      'package.json',
      'tsconfig.json',
      '.env.example',
      'docs/project-structure.md',
      'src/app.ts',
      'src/server.ts',
      'src/config/env.ts',
      'src/db/prisma.ts',
      'src/modules/health/health.routes.ts',
      'scripts/preview.mjs',
      'preview/index.html'
    ]) {
      assert.equal(existsSync(new URL(`../${path}`, import.meta.url)), true, `${path} should exist`);
    }
  });

  it('registers the health route and a placeholder analytics route', () => {
    const app = read('src/app.ts');

    assert.match(app, /app\.use\('\/health', healthRouter\)/);
    assert.match(app, /app\.use\('\/analytics', analyticsRouter\)/);

    const health = read('src/modules/health/health.routes.ts');
    assert.match(health, /status: 'ok'/);
    assert.match(health, /service: 'spendwise-api'/);
  });

  it('exposes a dependency-free review preview command and page', () => {
    const packageJson = JSON.parse(read('package.json'));
    const previewScript = read('scripts/preview.mjs');
    const previewPage = read('preview/index.html');

    assert.equal(packageJson.scripts.preview, 'node scripts/preview.mjs');
    assert.match(previewScript, /createServer/);
    assert.match(previewPage, /SpendWise MVP Preview/);
    assert.match(previewPage, /Process 1 complete/);
    assert.match(previewPage, /npm run preview/);
  });
});
