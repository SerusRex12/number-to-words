export interface ParsedAmount {
  negative: boolean;
  integer: bigint;
  /** Exactly 2 digits, rounded (half away from zero), with carry already applied to `integer`. */
  fraction: string;
}

const AMOUNT_PATTERN = /^-?\d[\d,]*(\.\d+)?$/;

/**
 * Parses a currency-shaped amount: optional sign, optional thousands commas,
 * optional decimal part. Throws TypeError on anything else (not "NaN", not
 * silently zero) so a bad value never turns into a bad sentence.
 */
export function parseAmount(value: number | string): ParsedAmount {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`numberToWords: not a finite number (${value}).`);
    return parseAmount(value.toFixed(10));
  }

  const trimmed = value.trim();
  if (!AMOUNT_PATTERN.test(trimmed)) {
    throw new TypeError(`numberToWords: "${value}" is not a valid amount.`);
  }

  const negative = trimmed.startsWith('-');
  const unsigned = (negative ? trimmed.slice(1) : trimmed).replace(/,/g, '');
  const [intPart, fracPart = ''] = unsigned.split('.');
  let integer = BigInt(intPart === '' ? '0' : intPart);

  // Round the fraction to exactly 2 digits, carrying into the integer part on a round-up to 100.
  const fracDigits = (fracPart + '00').slice(0, 3);
  let fraction = Math.round(Number(fracDigits) / 10);
  if (fraction >= 100) {
    fraction -= 100;
    integer += 1n;
  }

  return { negative: negative && (integer !== 0n || fraction !== 0), integer, fraction: String(fraction).padStart(2, '0') };
}
