import { describe, expect, it } from 'vitest';
import { numberToWords, PHP, USD, SCALES, MAX_SUPPORTED } from '../src/index.js';

describe('numberToWords: plain integers', () => {
  it('spells out small numbers', () => {
    expect(numberToWords(0).words).toBe('Zero');
    expect(numberToWords(7).words).toBe('Seven');
    expect(numberToWords(19).words).toBe('Nineteen');
    expect(numberToWords(45).words).toBe('Forty Five');
  });

  it('spells out hundreds, including a zero tens-and-ones remainder', () => {
    expect(numberToWords(345).words).toBe('Three Hundred Forty Five');
    expect(numberToWords(300).words).toBe('Three Hundred');
    expect(numberToWords(100).words).toBe('One Hundred');
  });

  it('does not drop a scale word when the group below it is zero', () => {
    expect(numberToWords(100000).words).toBe('One Hundred Thousand');
    expect(numberToWords(100500).words).toBe('One Hundred Thousand Five Hundred');
    expect(numberToWords(120000000).words).toBe('One Hundred Twenty Million');
    expect(numberToWords(1001000).words).toBe('One Million One Thousand');
  });

  it('handles the exact boundary the old switch/case got wrong (zero)', () => {
    expect(numberToWords(0).words).toBe('Zero');
  });

  it('goes well past the old 999,999,999,999 cap', () => {
    expect(numberToWords('1000000000000').words).toBe('One Trillion');
    expect(numberToWords(MAX_SUPPORTED.toString()).words.length).toBeGreaterThan(0);
  });

  it('throws, rather than returning "out of range" as if it were a real answer, past the largest scale', () => {
    expect(() => numberToWords((MAX_SUPPORTED + 1n).toString())).toThrow(RangeError);
  });
});

describe('numberToWords: sign', () => {
  it('prefixes negative amounts, and is suppressed once rounding reaches zero', () => {
    expect(numberToWords(-500).words).toBe('Negative Five Hundred');
    expect(numberToWords('-0.001').words).toBe('Zero');
  });

  it('accepts a custom negative word', () => {
    expect(numberToWords(-5, { negativeWord: 'Minus' }).words).toBe('Minus Five');
  });
});

describe('numberToWords: invalid input', () => {
  it('throws instead of silently producing a wrong answer', () => {
    expect(() => numberToWords('abc')).toThrow(TypeError);
    expect(() => numberToWords('')).toThrow(TypeError);
    expect(() => numberToWords(NaN)).toThrow(TypeError);
    expect(() => numberToWords(Infinity)).toThrow(TypeError);
    expect(() => numberToWords('1.2.3')).toThrow(TypeError);
  });

  it('accepts thousands-separated strings', () => {
    expect(numberToWords('1,234,567').words).toBe('One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven');
  });
});

describe('numberToWords: currency', () => {
  it('appends "Only" and pluralizes the currency name', () => {
    expect(numberToWords(100, { currency: PHP }).words).toBe('One Hundred Pesos Only');
    expect(numberToWords(1, { currency: PHP }).words).toBe('One Peso Only');
  });

  it('spells the fraction as a slash by default, with the carried-over whole amount', () => {
    const r = numberToWords('100.5', { currency: PHP });
    expect(r.words).toBe('One Hundred Pesos and 50/100 Only');
    expect(r.fraction).toBe('50');
  });

  it('spells the fraction in words when asked, pluralizing the subunit too', () => {
    expect(numberToWords('100.50', { currency: PHP, decimalStyle: 'words' }).words).toBe('One Hundred Pesos and Fifty Centavos Only');
    expect(numberToWords('100.01', { currency: PHP, decimalStyle: 'words' }).words).toBe('One Hundred Pesos and One Centavo Only');
  });

  it('drops the fraction entirely on "none"', () => {
    expect(numberToWords('100.99', { currency: PHP, decimalStyle: 'none' }).words).toBe('One Hundred Pesos Only');
  });

  it('supports another currency', () => {
    expect(numberToWords('2.50', { currency: USD, decimalStyle: 'words' }).words).toBe('Two Dollars and Fifty Cents Only');
  });

  it('carries a rounded-up fraction into the integer part, including its currency pluralization', () => {
    // 0.999 rounds to 1.00, not "0 and 100/100"
    expect(numberToWords('0.999', { currency: PHP }).words).toBe('One Peso Only');
  });

  it('supports a custom or absent suffix', () => {
    expect(numberToWords(5, { currency: PHP, suffix: '' }).words).toBe('Five Pesos');
    expect(numberToWords(5, { currency: PHP, suffix: 'Even' }).words).toBe('Five Pesos Even');
  });
});

describe('numberToWords: currencyPosition', () => {
  it('puts the currency at the end, after the fraction, when asked', () => {
    expect(numberToWords('1234.50', { currency: PHP, currencyPosition: 'end' }).words).toBe(
      'One Thousand Two Hundred Thirty Four and 50/100 Pesos Only',
    );
    expect(numberToWords(1000, { currency: PHP, currencyPosition: 'end' }).words).toBe('One Thousand Pesos Only');
    expect(numberToWords('1.05', { currency: PHP, currencyPosition: 'end' }).words).toBe('One and 05/100 Peso Only');
  });

  it('keeps the currency after the number with decimalStyle "words", even when "end" is requested', () => {
    expect(numberToWords('2.50', { currency: USD, decimalStyle: 'words', currencyPosition: 'end' }).words).toBe(
      'Two Dollars and Fifty Cents Only',
    );
  });

  it('gives the same output in both positions with decimalStyle "none"', () => {
    const afterNumber = numberToWords('100.99', { currency: PHP, decimalStyle: 'none', currencyPosition: 'afterNumber' }).words;
    const end = numberToWords('100.99', { currency: PHP, decimalStyle: 'none', currencyPosition: 'end' }).words;
    expect(afterNumber).toBe(end);
    expect(afterNumber).toBe('One Hundred Pesos Only');
  });
});

describe('SCALES', () => {
  it('is exported for callers who want to know the supported range', () => {
    expect(SCALES[0]).toBe('');
    expect(SCALES).toContain('trillion');
  });
});
