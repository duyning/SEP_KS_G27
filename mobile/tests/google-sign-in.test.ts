/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const source = readFileSync(new URL('../src/services/google-sign-in.ts', import.meta.url), 'utf8');
class AuthError extends Error { code: string; constructor(message: string, code: string) { super(message); this.code = code; } }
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
    GoogleSignin: { configure: (options: Record<string, unknown>) => { configuration = options; }, hasPlayServices: async () => true, signIn: async () => response, signOut: async () => { signouts++; } },
    isSuccessResponse: (data: { type: string }) => data.type === 'success', isErrorWithCode: () => false, statusCodes: {},
  };
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    module, exports: module.exports, process: { env },
    require: (name: string) => {
      if (name === 'expo-constants') return { __esModule: true, default: { executionEnvironment: environment, expoConfig }, ExecutionEnvironment: { StoreClient: 'storeClient' } };
      if (name === 'react-native') return { Platform: { OS: platform } };
      if (name === 'expo-linking') return { openURL: async (url: string) => { urls.push(url); } };
      if (name === './auth') return {
        AuthError,
        googleBrowserOrigin: () => env.EXPO_PUBLIC_GOOGLE_BROWSER_ORIGIN || null,
        authApi: { startGoogleBrowser: async () => ({ id: 'a'.repeat(43), proof: 'b'.repeat(43) }) },
      };
      nativeLoads++; return sdk;
    },
  });
  return { api: module.exports as typeof import('../src/services/google-sign-in'), env, urls, nativeLoads: () => nativeLoads, configuration: () => configuration, signouts: () => signouts };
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
