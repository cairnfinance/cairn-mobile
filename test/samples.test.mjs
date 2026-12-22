import test from 'node:test';
import assert from 'node:assert/strict';
import { baskets, calculate } from '../src/baskets.ts';
import { updateWaitlist } from '../src/waitlistApi.ts';

test('Everyday example and all supported share counts reconcile to reserves', () => {
  assert.deepEqual(calculate(baskets[0], '3'), { shares: 3, xlm: 3, usdc: 1.5 });
  for (const b of baskets) {
    for (let n = 1; n <= b.supply; n++) {
      const result = calculate(b, String(n));
      assert.equal(result.xlm * b.supply, b.xlm * n);
      assert.equal(result.usdc * b.supply, b.usdc * n);
    }
    for (const input of ['', '0', ' 1', '1e1', '1.5', '-1', 'NaN', String(b.supply + 1)]) {
      assert.equal(calculate(b, input), null);
    }
  }
});

test('waitlist requires consent and sends only the needed fields, including on removal', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_, { method, body }) => {
    calls.push([method, JSON.parse(body)]);
    return Response.json({ ok: true });
  });
  const join = {
    action: 'join',
    email: ' SAMPLE@example.org ',
    pilotConsent: true,
    betaConsent: false,
  };
  await assert.rejects(updateWaitlist({ ...join, pilotConsent: false }), /Allow/);
  await assert.rejects(updateWaitlist({ ...join, email: '@' }), /valid email/);
  await updateWaitlist(join);
  await updateWaitlist({ action: 'remove', email: join.email });
  assert.deepEqual(calls, [
    ['POST', { email: 'sample@example.org', pilotConsent: true, betaConsent: false }],
    ['DELETE', { email: 'sample@example.org' }],
  ]);
});

test('an explained failure shows the reason from the service', async (t) => {
  const reason = 'Signups are temporarily unavailable. Please try again later.';
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: reason }, { status: 503 }));
  await assert.rejects(updateWaitlist({ action: 'remove', email: 'sample@example.org' }), { message: reason });
});

test('rejected, malformed and disconnected responses never confirm signup', async (t) => {
  const join = {
    action: 'join',
    email: 'sample@example.org',
    pilotConsent: true,
    betaConsent: false,
  };
  for (const result of [
    Response.json({ ok: true }, { status: 503 }),
    Response.json({}),
    new Response('unexpected'),
    null,
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => {
      if (!result) throw new TypeError();
      return result;
    });
    await assert.rejects(updateWaitlist(join), /confirm/);
    mock.mock.restore();
  }
});
