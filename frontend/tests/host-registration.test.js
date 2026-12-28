/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «render».
 * host-registration.test.js · F00853 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { transformWithEsbuild } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const source = fs.readFileSync(new URL('../src/components/HostPropertyRegistration.jsx', import.meta.url), 'utf8');
const compiled = (await transformWithEsbuild(source, 'HostPropertyRegistration.jsx', { format: 'cjs', jsx: 'automatic' })).code;
const module = { exports: {} };
new Function('require', 'module', 'exports', compiled)(require, module, module.exports);
const Prompt = module.exports.default;
/*
 * Điểm gọi chính gồm «renderToStaticMarkup», «createElement».
 * Nhận «hasProperty» từ bên gọi.
 */
const render = hasProperty => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Prompt, { hasProperty })));

test('unregistered hosts retain registration navigation', () => {
  const html = render(false);
  assert.match(html, /Bạn chưa đăng ký nhà trọ/);
  assert.match(html, /href="\/host\/property\/new"/);
  assert.match(html, /Đăng ký nhà trọ/);
});
test('registered hosts can still register another property', () => {assert.match(render(true), /Đăng ký thêm nhà trọ/);assert.match(render(true), /href="\/host\/property\/new"/);});
test('unknown ownership retains navigation without claiming no property exists', () => {
  assert.match(render(undefined), /href="\/host\/property\/new"/);
  assert.doesNotMatch(render(undefined), /Bạn chưa đăng ký nhà trọ/);
});
