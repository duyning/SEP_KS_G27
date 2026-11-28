/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');

function loadTs<T>(relPath: string, mocks: Record<string, unknown> = {}): T {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    require: (id: string) => {
      if (id in mocks) return mocks[id];
      throw new Error(`Unexpected require: ${id}`);
    },
    URL,
    URLSearchParams,
    Intl,
    Math,
    Number,
    Object,
    Array,
    Map,
    Set,
    JSON,
    String,
    Boolean,
    Date,
    Error,
    AbortController,
    Response,
    setTimeout,
    clearTimeout,
  });
  return mod.exports as T;
}

const roomSearch = loadTs<typeof import('../src/services/room-search')>(
  '../src/services/room-search.ts'
);

function createTroMayModule(options: {
  token?: string | null;
  requestJson?: (url: string, init: RequestInit, opts?: unknown) => Promise<{ response: Response; result: unknown }>;
} = {}) {
  return loadTs<typeof import('../src/services/tro-may')>('../src/services/tro-may.ts', {
    './accommodations': {
      AMENITY_LABELS: {
        airConditioner: 'Điều hòa',
        waterHeater: 'Bình nóng lạnh',
        balcony: 'Ban công',
        kitchen: 'Bếp nấu',
        flexibleHours: 'Tự do giờ giấc',
      },
      getApiBase: () => 'https://api.nesthub.test',
      requestJson:
        options.requestJson ??
        (async () => {
          throw new Error('Unexpected HTTP');
        }),
    },
    './auth': {
      tokenStore: {
        get: async () => (options.token === undefined ? 'jwt-token-123' : options.token),
      },
    },
    './room-search': roomSearch,
  });
}

test('shouldShowTroMayFloating restricts visibility strictly to Tenant Home & Explore without conflicts', () => {
  const tm = createTroMayModule();

  // Visible on tenant Home and Explore
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'home'],
      isHostMode: false,
      userRole: 'USER',
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    true
  );
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'explore'],
      isHostMode: false,
      userRole: null, // guest can see launcher & get friendly sign-in sheet
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    true
  );

  // Hidden on Host Mode, Staff, Admin
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'home'],
      isHostMode: true,
      userRole: 'ROOM_HOST',
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    false
  );
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'home'],
      isHostMode: false,
      userRole: 'STAFF',
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    false
  );
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'home'],
      isHostMode: false,
      userRole: 'ADMIN',
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    false
  );

  // Hidden on auth, community, favorites, compare, detail, contract, keyboard, modal, or open sheet
  for (const segments of [
    ['login'],
    ['register'],
    ['favorites'],
    ['rooms', 'compare'],
    ['rooms', '[roomTypeId]'],
    ['host', 'contract-sign'],
    ['(main)', 'services'],
    ['(main)', 'community'],
    ['(main)', 'account'],
  ]) {
    assert.equal(
      tm.shouldShowTroMayFloating({
        segments,
        isHostMode: false,
        userRole: 'USER',
        keyboardOpen: false,
        suppressedCount: 0,
        sheetOpen: false,
      }),
      false
    );
  }

  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'explore'],
      isHostMode: false,
      userRole: 'USER',
      keyboardOpen: true,
      suppressedCount: 0,
      sheetOpen: false,
    }),
    false
  );
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'explore'],
      isHostMode: false,
      userRole: 'USER',
      keyboardOpen: false,
      suppressedCount: 1,
      sheetOpen: false,
    }),
    false
  );
  assert.equal(
    tm.shouldShowTroMayFloating({
      segments: ['(main)', 'home'],
      isHostMode: false,
      userRole: 'USER',
      keyboardOpen: false,
      suppressedCount: 0,
      sheetOpen: true,
    }),
    false
  );
});

test('validateTroMayInput enforces 1200-char limit and clarification rules matching backend DTO', () => {
  const tm = createTroMayModule();

  assert.equal(tm.validateTroMayInput({ description: '   ' }).ok, false);
  assert.equal(tm.validateTroMayInput({ description: 'a'.repeat(1201) }).ok, false);

  const missingAnswer = tm.validateTroMayInput({
    description: 'Phòng gần FPT',
    question: 'Bạn muốn khoảng giá bao nhiêu?',
    answer: '   ',
  });
  assert.equal(missingAnswer.ok, false);

  const validFollowUp = tm.validateTroMayInput({
    description: 'Phòng gần FPT',
    question: 'Bạn muốn khoảng giá bao nhiêu?',
    answer: 'Dưới 2,5 triệu',
  });
  assert.equal(validFollowUp.ok, true);
  if (validFollowUp.ok) {
    assert.equal(validFollowUp.description, 'Phòng gần FPT');
    assert.equal(validFollowUp.clarification, 'Bạn muốn khoảng giá bao nhiêu?\nDưới 2,5 triệu');
  }
});

test('requestTroMayRecommendations calls exact POST /api/properties/recommendations contract and validates response', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;
  let capturedOpts: { timeoutMs?: number } | undefined;

  const tm = createTroMayModule({
    requestJson: async (url, init, opts) => {
      capturedUrl = url;
      capturedInit = init;
      capturedOpts = opts as { timeoutMs?: number };
      return {
        response: new Response(null, { status: 200 }),
        result: {
          success: true,
          data: {
            status: 'RESULTS',
            question: null,
            criteria: {
              minBudget: null,
              maxBudget: 2_500_000,
              location: 'tan-xa',
              roomType: 'all',
              minCapacity: 2,
              minAreaSqm: null,
              amenities: ['airConditioner', 'balcony'],
            },
            items: [
              {
                propertyId: 10,
                roomTypeId: 101,
                propertyName: 'Nhà trọ An Khang',
                roomTypeName: 'Phòng Ban Công',
                address: 'Tân Xã, Thạch Thất',
                price: 2_400_000,
                areaSqm: 22,
                verificationStatus: 'APPROVED',
                availableRooms: 2,
                match: {
                  score: 8,
                  matchedCriteria: ['location', 'budget', 'capacity', 'airConditioner'],
                  unmatchedCriteria: ['balcony'],
                },
              },
            ],
          },
        },
      };
    },
  });

  const data = await tm.requestTroMayRecommendations(
    'Phòng dưới 2,5 triệu ở Tân Xã cho 2 người, có điều hòa và ban công',
    ''
  );

  assert.equal(capturedUrl, 'https://api.nesthub.test/api/properties/recommendations');
  assert.equal(capturedInit?.method, 'POST');
  assert.equal((capturedInit?.headers as Record<string, string>).Authorization, 'Bearer jwt-token-123');
  assert.equal(capturedOpts?.timeoutMs, 30_000);
  assert.equal(data.status, 'RESULTS');
  if (data.status === 'RESULTS') {
    assert.equal(data.items.length, 1);
    assert.equal(data.items[0].match.score, 8);
    const filters = tm.criteriaToSearchFilters(data.criteria);
    assert.equal(filters.location, 'tan-xa');
    assert.equal(filters.maxPrice, 2_500_000);
    assert.equal(filters.minCapacity, 2);
    assert.equal(filters.availableOnly, true);
    assert.equal(filters.amenities, 'airConditioner,balcony');
  }
});

test('requestTroMayRecommendations rejects unauthenticated calls, malformed scores, and flags 429/5xx for filter fallback', async () => {
  const guestTm = createTroMayModule({ token: null });
  await assert.rejects(guestTm.requestTroMayRecommendations('Phòng gần FPT', ''), {
    status: 401,
  });

  const rateLimitedTm = createTroMayModule({
    requestJson: async () => ({
      response: new Response(null, { status: 429 }),
      result: { success: false, message: 'Quá nhiều yêu cầu.' },
    }),
  });
  await assert.rejects(rateLimitedTm.requestTroMayRecommendations('Phòng gần FPT', ''), (err: unknown) => {
    assert.ok(err instanceof rateLimitedTm.TroMayApiError);
    assert.equal(err.status, 429);
    assert.equal(err.showFilters, true);
    return true;
  });

  // Malformed score (claims 10/10 when 1 of 2 criteria unmatched) must be rejected
  const malformedTm = createTroMayModule({
    requestJson: async () => ({
      response: new Response(null, { status: 200 }),
      result: {
        success: true,
        data: {
          status: 'RESULTS',
          criteria: {
            minBudget: null,
            maxBudget: 2_500_000,
            location: 'tan-xa',
            roomType: 'all',
            minCapacity: null,
            minAreaSqm: null,
            amenities: [],
          },
          items: [
            {
              propertyId: 10,
              roomTypeId: 101,
              propertyName: 'Nhà trọ X',
              roomTypeName: 'Phòng X',
              price: 2_400_000,
              areaSqm: 20,
              verificationStatus: 'APPROVED',
              availableRooms: 1,
              match: {
                score: 10,
                matchedCriteria: ['budget'],
                unmatchedCriteria: ['location'],
              },
            },
          ],
        },
      },
    }),
  });
  await assert.rejects(malformedTm.requestTroMayRecommendations('Phòng dưới 2,5tr ở Tân Xã', ''), {
    status: 502,
  });
});
