// UI wiring for the Canadian Mortgage Calculator. All math lives in calc.js.
import { $, money, num, months, readForm, onInput, kpis, table, ready } from './ui.js';
import { lineChart } from './chart.js';
import { analyze } from './calc.js';

function render() {
  const r = analyze(readForm($('#inputs')));
  const std = r.options[0];
  const acc = r.options.find((o) => o.key === 'accBiweekly');

  kpis($('#kpis'), [
    { label: 'Monthly payment', value: money(r.monthly), tone: 'main' },
    { label: 'Loan amount', value: money(r.loan, 0) },
    { label: 'Total interest, monthly', value: money(std.interest, 0) },
    { label: 'Balance at end of term', value: money(r.termBalance, 0) },
    { label: 'Accelerated biweekly payoff', value: months(acc.years * 12) },
    { label: 'Interest saved, accelerated biweekly', value: money(r.interestSaved, 0), tone: r.interestSaved > 0 ? 'good' : '' },
  ]);

  $('#verdict').textContent = r.loan <= 0
    ? 'The down payment covers the price, so there is no mortgage to pay.'
    : `Accelerated biweekly pays the loan off in ${months(acc.years * 12)} and saves ${money(r.interestSaved, 0)} in interest over regular monthly payments.`;

  table($('#table'), ['Option', 'Payment', 'Payments a year', 'Pays off in', 'Total interest'],
    r.options.map((o) => [o.label, money(o.payment), num(o.perYear), months(o.years * 12), money(o.interest, 0)]),
    { num: [1, 2, 3, 4], highlight: [r.options.indexOf(acc)] });

  lineChart($('#chart'), {
    labels: r.chart.labels.map(String),
    series: [
      { name: 'Regular monthly', data: r.chart.monthly },
      { name: 'Accelerated biweekly', data: r.chart.accBiweekly },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
