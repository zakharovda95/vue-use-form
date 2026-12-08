import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';

test('resolves the published ESM entry and its declarations', async () => {
  const packageName = '@zakharovda95/vue-use-form';
  assert.ok(await import(packageName));
  assert.ok(existsSync(new URL('../dist/index.d.ts', import.meta.url)));
});
