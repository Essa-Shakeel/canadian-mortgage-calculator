import { test } from 'node:test';
import assert from 'node:assert/strict';
import { payment, run, analyze } from '../js/calc.js';

const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand check: monthly i = 1.025^(1/6) - 1 = 0.00412392. F = (1+i)^300 = 1.025^50 = 3.43711.
// Payment = 500000 * i * F / (F - 1) = 500000 * 0.00581605 = 2908.03.
test('spec: $500,000 at 5% over 25 years, monthly, is about $2,908', () => {
  near(payment(500000, 0.05, 25, 12), 2908.03, 0.5);
});

test('zero rate: $240,000 over 20 years is exactly $1,000 a month', () => {
  assert.equal(payment(240000, 0, 20, 12), 1000);
});

// Zero rate: each payment is pure principal. 60 payments of 1,000 pay down 60,000.
test('zero rate: balance after 5 years is 240,000 - 60,000 = 180,000 and no interest', () => {
  const r = analyze({ price: 300000, down: 60000, rate: 0, amortYears: 20, termYears: 5 });
  assert.equal(r.loan, 240000);
  assert.equal(r.monthly, 1000);
  assert.equal(r.termBalance, 180000);
  assert.equal(r.interestSaved, 0);
});

// Accelerated biweekly pays 1000 / 2 = 500 every period. 240,000 / 500 = 480 periods.
// 480 periods / 26 per year = 18.4615 years.
test('zero rate: accelerated biweekly pays 480 times, 18.46 years', () => {
  const acc = analyze({ price: 300000, down: 60000, rate: 0, amortYears: 20, termYears: 5 }).options.find((o) => o.key === 'accBiweekly');
  assert.equal(acc.payment, 500);
  assert.equal(acc.periods, 480);
  near(acc.years, 480 / 26, 0.0001);
});

// Default home: loan 494,910 at 4.39%. Biweekly rate i = 1.02195^(1/13) - 1 = 0.00167159.
// Monthly payment is about 2,709.0, so the accelerated payment is about 1,354.5. Closed form n = -ln(1 - i x PV / pay) / ln(1 + i)
// = -ln(1 - 0.610772) / 0.00167020 = 564.96 periods, / 26 = 21.73 years.
test('default Windsor home: accelerated biweekly pays off in 21.73 years and saves interest', () => {
  const r = analyze({ price: 549900, down: 54990, rate: 4.39, amortYears: 25, termYears: 5 });
  assert.equal(r.loan, 494910);
  near(r.options.find((o) => o.key === 'accBiweekly').years, 21.73, 0.01);
  assert.ok(r.interestSaved > 40000);
  assert.ok(r.termBalance < r.loan && r.termBalance > 0);
});

// Edge: a fully down-paid purchase has no loan. Every output must be a finite number.
test('no loan (down payment covers the price): zeros, never NaN', () => {
  const r = analyze({ price: 400000, down: 400000, rate: 4.39, amortYears: 25, termYears: 5 });
  assert.equal(r.monthly, 0);
  assert.equal(r.termBalance, 0);
  for (const o of r.options) {
    assert.equal(o.periods, 0);
    assert.equal(o.years, 0);
  }
});

test('run() reports Infinity periods when the payment never covers the interest', () => {
  // 1000 at 12% a year, paying 1 a month: interest alone is about 9.8 a month, so it never ends.
  assert.equal(run(1000, 0.12, 12, 1).periods, Infinity);
});
