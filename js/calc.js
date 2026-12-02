// Canadian fixed-rate mortgage math. Pure functions, no DOM: unit-tested in Node.
// Rates are fractions inside these functions; analyze() takes a percent (4.39 = 4.39%) and converts it.
import { periodicRate, pmt, clamp } from './fin.js';

/** Payment frequencies. accel = accelerated payments are the monthly payment divided by this. */
export const FREQUENCIES = [
  { key: 'monthly', label: 'Monthly', perYear: 12 },
  { key: 'semimonthly', label: 'Semi-monthly', perYear: 24 },
  { key: 'biweekly', label: 'Biweekly', perYear: 26 },
  { key: 'accBiweekly', label: 'Accelerated biweekly', perYear: 26, accel: 2 },
  { key: 'weekly', label: 'Weekly', perYear: 52 },
  { key: 'accWeekly', label: 'Accelerated weekly', perYear: 52, accel: 4 },
];

/**
 * Regular payment per period. Canadian fixed mortgages compound semi-annually,
 * so the periodic rate is (1 + r/2)^(2/perYear) - 1, not r/perYear.
 * @param {number} loan amount borrowed
 * @param {number} rate annual rate as a fraction (0.0439)
 */
export function payment(loan, rate, amortYears, perYear = 12) {
  return pmt(periodicRate(rate, 2, perYear), amortYears * perYear, loan);
}

/**
 * Step through the loan one payment at a time, rounding nothing.
 * Returns the balance after each payment and total interest. Capped at 600 months.
 * periods is Infinity when the payment never pays the loan off.
 */
export function run(loan, rate, perYear, pay) {
  const i = periodicRate(rate, 2, perYear);
  const cap = Math.round((600 * perYear) / 12);
  const balances = [loan];
  let bal = loan, interest = 0;
  while (bal > 0.005 && balances.length - 1 < cap) {
    const int = bal * i;
    const paid = Math.min(pay, bal + int);
    interest += int;
    bal = bal + int - paid;
    balances.push(Math.max(0, bal));
  }
  return { periods: bal > 0.005 ? Infinity : balances.length - 1, interest, balances };
}

/** Balance lookup that stays on the last value once the loan is paid off. */
const at = (balances, idx) => balances[Math.min(idx, balances.length - 1)];

/**
 * Compare payment options for one mortgage.
 * @param {{price:number, down:number, rate:number, amortYears:number, termYears:number}} input rate in percent
 */
export function analyze(input = {}) {
  const price = Math.max(0, Number(input.price) || 0);
  const down = clamp(Number(input.down) || 0, 0, price);
  const loan = price - down;
  const rate = Math.max(0, Number(input.rate) || 0) / 100;
  const amort = Math.max(1, Math.round(Number(input.amortYears) || 25));
  const term = clamp(Math.round(Number(input.termYears) || 0), 0, amort);

  const monthly = payment(loan, rate, amort, 12);
  const options = FREQUENCIES.map((f) => {
    // Accelerated options add up to 13 monthly payments a year (26 x monthly/2 or 52 x monthly/4).
    // That extra principal is what shortens the amortization.
    const pay = f.accel ? monthly / f.accel : payment(loan, rate, amort, f.perYear);
    const r = run(loan, rate, f.perYear, pay);
    return { key: f.key, label: f.label, perYear: f.perYear, payment: pay, periods: r.periods, years: r.periods / f.perYear, interest: r.interest, balances: r.balances };
  });
  const std = options[0];
  const acc = options.find((o) => o.key === 'accBiweekly');

  const years = Array.from({ length: amort + 1 }, (_, y) => y);
  return {
    loan,
    monthly,
    options,
    termBalance: at(std.balances, term * 12),
    interestSaved: std.interest - acc.interest,
    chart: {
      labels: years,
      monthly: years.map((y) => at(std.balances, y * 12)),
      accBiweekly: years.map((y) => at(acc.balances, y * 26)),
    },
  };
}
