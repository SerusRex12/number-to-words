# number-to-words

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-ffdd00?style=flat&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/serusrex12)

Spells out numbers and currency amounts in English words — for payroll, invoices, and checks.

- No practical size limit: grouped by thousands (thousand, million, billion, ... up to decillion), not a hardcoded case per digit count.
- Negative numbers, and zero, spelled out correctly.
- Configurable currency (name, singular/plural) — ships with PHP (Pesos) and USD (Dollars) presets.
- Configurable decimal: words ("and Fifty Centavos"), a fraction ("and 50/100"), or none.
- Throws on invalid input or a number past the largest named scale — never a silently wrong sentence.
- Accepts a string for the amount, so precision isn't limited by floating point.

| Package | What |
|---|---|
| `@serusrex/number-to-words` | The function |
| `@serusrex/number-to-words-angular` | `numberToWords` pipe |

## Plain JS/TS

```bash
npm install @serusrex/number-to-words
```

```ts
import { numberToWords, PHP, USD } from '@serusrex/number-to-words';

numberToWords(100).words;
// "One Hundred"

numberToWords('1,234.50', { currency: PHP }).words;
// "One Thousand Two Hundred Thirty Four Pesos and 50/100 Only"

numberToWords('1234.50', { currency: PHP, decimalStyle: 'words' }).words;
// "One Thousand Two Hundred Thirty Four Pesos and Fifty Centavos Only"

numberToWords(-5, { currency: USD, decimalStyle: 'none' }).words;
// "Negative Five Dollars Only"
```

### Options

| Option | Default | |
|---|---|---|
| `currency` | none | `CurrencyWords`: `{ singular, plural, subunitSingular?, subunitPlural? }`. Omit for a plain number, no "Only". |
| `decimalStyle` | `'fraction'` | `'words'` \| `'fraction'` \| `'none'` |
| `currencyPosition` | `'afterNumber'` | `'afterNumber'`: "Four Pesos and 50/100 Only". `'end'`: "Four and 50/100 Pesos Only". Forced to `'afterNumber'` when `decimalStyle` is `'words'` (the subunit already names the currency); with `'none'` both give the same output. |
| `suffix` | `'Only'` when `currency` is set, else `''` | Pass `''` to drop it. |
| `negativeWord` | `'Negative'` | |
| `zeroWord` | `'Zero'` | |

The amount can be a `number` or a `string` (commas allowed); the fraction is always rounded to 2 digits, carrying into the integer part (`"0.999"` → `"One"`, not `"Zero and 100/100"`).

Numbers larger than the largest named scale (`decillion`, ~10^36) throw a `RangeError`; anything that isn't a valid amount (`"abc"`, `NaN`, `Infinity`) throws a `TypeError`.

## Angular

```bash
npm install @serusrex/number-to-words @serusrex/number-to-words-angular
```

```ts
import { NumberToWordsPipe, PHP } from '@serusrex/number-to-words-angular';

@Component({
  standalone: true,
  imports: [NumberToWordsPipe],
  template: `<p>{{ netPay | numberToWords:{ currency: PHP, decimalStyle: 'words' } }}</p>`,
})
export class PayslipComponent {
  netPay = '15,432.50';
  readonly PHP = PHP;
}
```

The pipe returns `''` for `null`/`undefined` (so an unset form control doesn't throw); any other invalid value still throws, from the underlying function.
