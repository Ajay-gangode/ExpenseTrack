/**
 * Automated checks that do NOT need a database: validation, error shapes,
 * routing and the "database unavailable" behaviour.
 * Create/read/update/delete against MongoDB Atlas are tested manually (see README).
 *
 * Run with:  npm test
 */
process.env.NODE_ENV = 'test';

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const { transactionSchema, parseDate } = require('../validators/transactionValidator');

let server;
let base;

before(
  () =>
    new Promise((resolve) => {
      server = app.listen(0, () => {
        base = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    })
);
after(() => new Promise((resolve) => server.close(resolve)));

async function call(method, path, body, rawBody) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, json: await response.json() };
}

const validBody = {
  title: 'Lunch',
  amount: 120.5,
  type: 'expense',
  category: 'Food',
  date: '2026-12-20',
  note: '',
};

describe('health and routing', () => {
  test('GET /api/health responds with ok', async () => {
    const { status, json } = await call('GET', '/api/health');
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.status, 'ok');
  });

  test('unknown route returns a JSON 404', async () => {
    const { status, json } = await call('GET', '/api/nope');
    assert.equal(status, 404);
    assert.equal(json.success, false);
  });
});

describe('ID handling', () => {
  for (const method of ['GET', 'DELETE']) {
    test(`${method} with a malformed id returns 400`, async () => {
      const { status, json } = await call(method, '/api/transactions/not-an-id');
      assert.equal(status, 400);
      assert.equal(json.success, false);
    });
  }

  test('PUT with a malformed id returns 400', async () => {
    const { status } = await call('PUT', '/api/transactions/123', validBody);
    assert.equal(status, 400);
  });
});

describe('POST /api/transactions validation', () => {
  const badCases = {
    'amount is 0': { ...validBody, amount: 0 },
    'amount is negative': { ...validBody, amount: -5 },
    'amount is not a number': { ...validBody, amount: 'abc' },
    'amount is missing': { ...validBody, amount: undefined },
    'title is missing': { ...validBody, title: undefined },
    'title is too short': { ...validBody, title: 'a' },
    'title is too long': { ...validBody, title: 'x'.repeat(81) },
    'type is unsupported': { ...validBody, type: 'transfer' },
    'category is missing': { ...validBody, category: undefined },
    'category is unsupported': { ...validBody, category: 'Crypto' },
    'category does not match type': { ...validBody, category: 'Salary' },
    'date is invalid': { ...validBody, date: 'not-a-date' },
    'date is impossible (31 Feb)': { ...validBody, date: '2026-02-31' },
    'date is missing': { ...validBody, date: undefined },
    'note is too long': { ...validBody, note: 'n'.repeat(251) },
  };

  for (const [name, body] of Object.entries(badCases)) {
    test(`rejects when ${name}`, async () => {
      const { status, json } = await call('POST', '/api/transactions', body);
      assert.equal(status, 400);
      assert.equal(json.success, false);
      assert.ok(json.message.length > 0);
      assert.ok(Array.isArray(json.errors) && json.errors.length > 0);
    });
  }

  test('malformed JSON returns 400', async () => {
    const { status, json } = await call('POST', '/api/transactions', undefined, '{"title": ');
    assert.equal(status, 400);
    assert.equal(json.message, 'Malformed JSON in request body');
  });
});

describe('database unavailable', () => {
  test('a valid request returns 503 (not 500) and leaks no internals', async () => {
    const { status, json } = await call('POST', '/api/transactions', validBody);
    assert.equal(status, 503);
    assert.equal(json.success, false);
    assert.doesNotMatch(JSON.stringify(json), /mongodb|stack|at \w+/i);
  });

  test('GET /api/summary returns 503', async () => {
    const { status } = await call('GET', '/api/summary');
    assert.equal(status, 503);
  });
});

describe('GET /api/transactions query validation', () => {
  const badQueries = [
    '?type=transfer',
    '?category=Crypto',
    '?from=2026-13-01',
    '?from=20-12-2026',
    '?from=2026-12-20&to=2026-12-01',
  ];
  for (const query of badQueries) {
    test(`rejects ${query}`, async () => {
      const { status } = await call('GET', `/api/transactions${query}`);
      assert.equal(status, 400);
    });
  }
});

describe('transactionSchema (unit)', () => {
  test('trims text, rounds amount to 2 decimals and accepts numeric strings', () => {
    const result = transactionSchema.parse({ ...validBody, title: '  Lunch  ', amount: '10.456', note: '  hi  ' });
    assert.equal(result.title, 'Lunch');
    assert.equal(result.amount, 10.46);
    assert.equal(result.note, 'hi');
    assert.ok(result.date instanceof Date);
  });

  test('defaults a missing note to an empty string', () => {
    const { note, ...withoutNote } = validBody;
    assert.equal(transactionSchema.parse(withoutNote).note, '');
  });

  test('rejects amounts that round down to zero', () => {
    assert.equal(transactionSchema.safeParse({ ...validBody, amount: 0.001 }).success, false);
  });

  test('rejects Infinity and NaN amounts', () => {
    assert.equal(transactionSchema.safeParse({ ...validBody, amount: Infinity }).success, false);
    assert.equal(transactionSchema.safeParse({ ...validBody, amount: NaN }).success, false);
  });

  test('parseDate flags impossible calendar days', () => {
    assert.ok(Number.isNaN(parseDate('2026-02-31').getTime()));
    assert.ok(!Number.isNaN(parseDate('2026-02-28').getTime()));
  });
});
