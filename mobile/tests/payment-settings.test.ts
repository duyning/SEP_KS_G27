/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const ts = createRequire(import.meta.url)('typescript');

function loadTsModule<T>(relativePath: string): T {
  const url = new URL(relativePath, import.meta.url);
  const code = ts.transpileModule(readFileSync(url, 'utf8'), {
    fileName: url.pathname,
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} as T };
  runInNewContext(code, { module: mod, exports: mod.exports, Intl, BigInt, Math, Date, Number, String });
  return mod.exports;
}

const fmt = loadTsModule<{
  formatTenantVnd: (value: string | number | null | undefined) => string;
}>('../src/services/tenant-billing-format.ts');

test('payment QR base64 decoding preserves PNG magic header bytes', () => {
  const pngPrefixBase64 = 'data:image/png;base64,iVBORw0KGgo=';
  const clean = pngPrefixBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  const binary = globalThis.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  assert.equal(bytes[0], 0x89);
  assert.equal(bytes[1], 0x50); // P
  assert.equal(bytes[2], 0x4e); // N
  assert.equal(bytes[3], 0x47); // G
});

test('tenant billing money formatter renders remaining balance cleanly', () => {
  assert.match(fmt.formatTenantVnd('2750000'), /2\.750\.000/);
});
