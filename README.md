# Canadian Mortgage Calculator

Mortgage math done the Canadian way: semi-annual compounding and accelerated payments.

**Live demo: [essa-shakeel.github.io/canadian-mortgage-calculator/](https://essa-shakeel.github.io/canadian-mortgage-calculator/)**

[![Canadian Mortgage Calculator screenshot](assets/preview.png)](https://essa-shakeel.github.io/canadian-mortgage-calculator/)

[![tests](https://github.com/Essa-Shakeel/canadian-mortgage-calculator/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/canadian-mortgage-calculator/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #22 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Housing & Real Estate.

## Features

- Monthly payment on a fixed rate with semi-annual compounding, as Canadian lenders quote it
- Compares monthly, semi-monthly, biweekly, weekly and accelerated payment schedules
- Payoff time and interest saved for accelerated biweekly and accelerated weekly
- Balance at the end of your fixed term and a balance-over-time chart
- Runs in your browser with no sign-up, nothing sent anywhere

## How it works

Canadian fixed rates compound semi-annually, so the periodic rate is `(1 + rate / 2)^(2 / payments per year) - 1`. The payment is the annuity formula over `amortization years x payments per year`. Accelerated options pay the monthly payment divided by 2 (biweekly) or 4 (weekly), which adds up to 13 monthly payments a year.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/canadian-mortgage-calculator.git
cd canadian-mortgage-calculator
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
