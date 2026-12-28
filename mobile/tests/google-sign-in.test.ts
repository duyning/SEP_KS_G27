/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của Google qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «AuthError», «constructor», «load», «configure», «hasPlayServices», «signIn», «signOut».
 * google-sign-in.test.ts · F01217 · docs/modules/M04.md.
 */
/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const source = readFileSync(new URL('../src/services/google-sign-in.ts', import.meta.url), 'utf8');
/* Tổ chức phương thức và trạng thái cho tài khoản và xác thực. */
class AuthError extends Error { code: string; /* Xử lý «constructor» trong phạm vi Google. Nhận «message: string», «code: string» từ bên gọi. */ constructor(message: string, code: string) { super(message); this.code = code; } }
/*
 * Điểm gọi chính gồm «runInNewContext», «ts.transpileModule».
 * Nhận «environment = 'bare'», «platform = 'android'», «response: unknown = { type: 'success', data: { idToken: … } }», «giá trị theo khai báo» từ bên gọi.
 */
function load(
  environment = 'bare',
  platform = 'android',
  response: unknown = { type: 'success', data: { idToken: 'google-id-token' } },
  expoConfig: { android?: { package: string }; ios?: { bundleIdentifier: string } } = { android: { package: 'com.hlrcs.test' } },
) {
  const module = { exports: {} }; let nativeLoads = 0; let configuration: Record<string, unknown> | undefined; let signouts = 0;
  const env: Record<string, string> = { EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: 'web-client.apps.googleusercontent.com' };
  const urls: string[] = [];
  const sdk = {
    GoogleSignin: { /* Xử lý «configure» trong phạm vi Google. Nhận «options: Record<string, unknown>» từ bên gọi. */ configure: (options: Record<string, unknown>) => { configuration = options; }, /* Kiểm tra điều kiện «hasPlayServices» trong phạm vi dịch vụ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ hasPlayServices: async () => true, /* Xử lý «signIn» trong phạm vi Google. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ signIn: async () => response, /* Xử lý «signOut» trong phạm vi Google. */ signOut: async () => { signouts++; } },
    /*
     * Kiểm tra điều kiện «isSuccessResponse» trong phạm vi Google.
     * Nhận «data: { type: string }» từ bên gọi.
     */
    isSuccessResponse: (data: { type: string }) => data.type === 'success', /* Kiểm tra điều kiện «isErrorWithCode» trong phạm vi Google. */ isErrorWithCode: () => false, statusCodes: {},
  };
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    module, exports: module.exports, process: { env },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «name === 'expo-constants'», «name === 'react-native'», «name === 'expo-linking'».
     * Nhận «name: string» từ bên gọi.
     */
    require: (name: string) => {
      if (name === 'expo-constants') return { __esModule: true, default: { executionEnvironment: environment, expoConfig }, ExecutionEnvironment: { StoreClient: 'storeClient' } };
      if (name === 'react-native') return { Platform: { OS: platform } };
      if (name === 'expo-linking') return { /* Điểm gọi chính gồm «urls.push». Nhận «url: string» từ bên gọi. */ openURL: async (url: string) => { urls.push(url); } };
      if (name === './auth') return {
        AuthError,
        /* Xử lý «googleBrowserOrigin» trong phạm vi Google. */
        googleBrowserOrigin: () => env.EXPO_PUBLIC_GOOGLE_BROWSER_ORIGIN || null,
        authApi: { /* Điểm gọi chính gồm «a.repeat», «b.repeat». Trả về Promise khi thao tác bất đồng bộ kết thúc. */ startGoogleBrowser: async () => ({ id: 'a'.repeat(43), proof: 'b'.repeat(43) }) },
      };
      nativeLoads++; return sdk;
    },
  });
  return { api: module.exports as typeof import('../src/services/google-sign-in'), env, urls, /* Xử lý «nativeLoads» trong phạm vi Google. */ nativeLoads: () => nativeLoads, /* Xử lý «configuration» trong phạm vi Google. */ configuration: () => configuration, /* Xử lý «signouts» trong phạm vi Google. */ signouts: () => signouts };
}
test('Expo Go never imports native Google SDK and returns a clear configuration limitation', async () => {
  const f = load('storeClient');
  assert.equal(f.api.googleSignInAvailability().available, false);
  await assert.rejects(f.api.requestGoogleIdToken(), { code: 'config' });
  assert.equal(f.nativeLoads(), 0);
});
test('Expo Go opens the browser handoff without sharing the redemption proof or loading the native SDK', async () => {
  const f = load('storeClient', 'ios');
  f.env.EXPO_PUBLIC_GOOGLE_BROWSER_ORIGIN = 'https://login.example.com';
  assert.equal(f.api.googleSignInAvailability().mode, 'browser');
  const attempt = await f.api.startGoogleBrowser(new AbortController().signal);
  assert.equal(f.urls[0], `https://login.example.com/api/auth/google/mobile/browser#${attempt.id}`);
  assert.ok(!f.urls[0].includes(attempt.proof));
  await assert.rejects(f.api.requestGoogleIdToken(), { code: 'config' });
  assert.equal(f.nativeLoads(), 0);
});
test('iOS requires its actual client ID before loading native code', async () => {
  const f = load('bare', 'ios', undefined, { ios: { bundleIdentifier: 'com.hlrcs.test' } });
  await assert.rejects(f.api.requestGoogleIdToken(), { code: 'config' }); assert.equal(f.nativeLoads(), 0);
});
test('iOS requires a bundle identifier even if an iOS client ID was configured', async () => {
  const f = load('bare', 'ios');
  f.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = 'ios-client.apps.googleusercontent.com';
  await assert.rejects(f.api.requestGoogleIdToken(), { code: 'config' });
  assert.equal(f.nativeLoads(), 0);
});
test('iOS configures its own client ID and preserves the server audience', async () => {
  const f = load('bare', 'ios', undefined, { ios: { bundleIdentifier: 'com.hlrcs.test' } });
  f.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = 'ios-client.apps.googleusercontent.com';
  assert.equal(await f.api.requestGoogleIdToken(), 'google-id-token');
  assert.equal(f.configuration()?.iosClientId, f.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID);
  assert.equal(f.configuration()?.webClientId, f.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);
});
test('native sign in rejects an invalid web client ID before loading the SDK', async () => {
  const f = load();
  f.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'replace-me';
  await assert.rejects(f.api.requestGoogleIdToken(), { code: 'config' });
  assert.equal(f.nativeLoads(), 0);
});
test('native sign in requests server audience and returns ID token, not provider profile', async () => {
  const f = load(); assert.equal(await f.api.requestGoogleIdToken(), 'google-id-token');
  assert.equal(f.configuration()?.webClientId, f.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);
  assert.equal(f.configuration()?.offlineAccess, false); assert.equal(f.signouts(), 1);
});
test('cancelled Google chooser does not return a credential', async () => {
  const f = load('bare', 'android', { type: 'cancelled', data: null });
  assert.equal(await f.api.requestGoogleIdToken(), null); assert.equal(f.signouts(), 1);
});
