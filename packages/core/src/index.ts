import { integerToWords, toTitleCase } from './words.js';
import { parseAmount } from './parse.js';

export { MAX_SUPPORTED, SCALES } from './words.js';

/** Singular/plural names for a currency and its subunit (e.g. peso/pesos, centavo/centavos). */
export interface CurrencyWords {
  singular: string;
  plural: string;
  subunitSingular?: string;
  subunitPlural?: string;
}

export const PHP: CurrencyWords = { singular: 'Peso', plural: 'Pesos', subunitSingular: 'Centavo', subunitPlural: 'Centavos' };
export const USD: CurrencyWords = { singular: 'Dollar', plural: 'Dollars', subunitSingular: 'Cent', subunitPlural: 'Cents' };

/** How the fraction (centavos/cents) is rendered. */
export type DecimalStyle = 'words' | 'fraction' | 'none';

/** Where the currency name goes: right after the integer, or after the fraction. */
export type CurrencyPosition = 'afterNumber' | 'end';

export interface NumberToWordsOptions {
  /** Spells out "<currency> Only" when set; omitted for a plain number. */
  currency?: CurrencyWords;
  /** 'fraction' (default): "and 50/100"; 'words': "and Fifty Centavos"; 'none': drop the fraction. */
  decimalStyle?: DecimalStyle;
  /**
   * 'afterNumber' (default): "Four Pesos and 50/100 Only". 'end': "Four and
   * 50/100 Pesos Only". With decimalStyle 'words' the currency always stays
   * after the integer, since the subunit word already names it; with 'none'
   * both positions produce the same output.
   */
  currencyPosition?: CurrencyPosition;
  /** Appended after the currency, when currency is set. Default "Only"; pass '' for none. */
  suffix?: string;
  negativeWord?: string;
  zeroWord?: string;
}

export interface NumberToWordsResult {
  /** The full phrase, e.g. "One Hundred Pesos and 50/100 Only". */
  words: string;
  negative: boolean;
  integer: bigint;
  /** Exactly 2 digits, e.g. "50". */
  fraction: string;
}

function pluralize(n: bigint | number, words: CurrencyWords, part: 'main' | 'subunit'): string {
  const isOne = (typeof n === 'bigint' ? n : BigInt(n)) === 1n;
  if (part === 'main') return isOne ? words.singular : words.plural;
  return isOne ? words.subunitSingular ?? words.subunitPlural ?? '' : words.subunitPlural ?? words.subunitSingular ?? '';
}

/**
 * Spells out a number or currency amount in English words.
 *
 * Accepts a number or a string (so large/precise amounts aren't limited by
 * floating point); thousands commas in a string are ignored. Throws
 * TypeError on anything that is not a valid amount, and RangeError past the
 * largest named scale (see SCALES) — never a silent wrong answer.
 */
export function numberToWords(value: number | string, options: NumberToWordsOptions = {}): NumberToWordsResult {
  const {
    currency,
    decimalStyle = 'fraction',
    currencyPosition = 'afterNumber',
    suffix = currency ? 'Only' : '',
    negativeWord = 'Negative',
    zeroWord = 'Zero',
  } = options;
  const { negative, integer, fraction } = parseAmount(value);

  // 'words' already names the subunit, so the currency can only go after the integer.
  const currencyAfterNumber = currency && (currencyPosition === 'afterNumber' || decimalStyle === 'words');

  const integerWords = integer === 0n ? zeroWord : toTitleCase(integerToWords(integer));
  const parts: string[] = [];
  if (negative) parts.push(negativeWord);
  parts.push(integerWords);
  if (currencyAfterNumber) parts.push(pluralize(integer, currency, 'main'));

  const fractionNum = Number(fraction);
  if (fractionNum > 0 && decimalStyle !== 'none') {
    parts.push('and');
    if (decimalStyle === 'fraction') {
      parts.push(`${fraction}/100`);
    } else {
      parts.push(toTitleCase(integerToWords(BigInt(fractionNum))));
      if (currency) parts.push(pluralize(fractionNum, currency, 'subunit'));
    }
  }
  if (currency && !currencyAfterNumber) parts.push(pluralize(integer, currency, 'main'));
  if (suffix) parts.push(suffix);

  return { words: parts.join(' '), negative, integer, fraction };
}
