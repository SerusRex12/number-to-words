const ONES_AND_TEENS = [
  '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** Scale names, index = group position counted in groups of 3 digits from the ones group. */
export const SCALES = [
  '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion',
  'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion',
];

/** The largest integer this module can spell out, given SCALES. */
export const MAX_SUPPORTED = 10n ** BigInt(SCALES.length * 3) - 1n;

function twoDigitWords(n: number): string {
  if (n < 20) return ONES_AND_TEENS[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones ? `${TENS[tens]} ${ONES_AND_TEENS[ones]}` : TENS[tens];
}

function threeDigitWords(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds) parts.push(ONES_AND_TEENS[hundreds], 'hundred');
  if (rest) parts.push(twoDigitWords(rest));
  return parts.join(' ');
}

/**
 * Spells out a non-negative integer, grouped in thousands using SCALES.
 * Throws RangeError past MAX_SUPPORTED, since there is no name for the next scale.
 */
export function integerToWords(value: bigint): string {
  if (value < 0n) throw new RangeError('integerToWords expects a non-negative integer; handle the sign separately.');
  if (value > MAX_SUPPORTED) throw new RangeError(`${value} has no name past "${SCALES[SCALES.length - 1]}".`);
  if (value === 0n) return 'zero';

  const groups: number[] = [];
  let n = value;
  while (n > 0n) {
    groups.push(Number(n % 1000n));
    n /= 1000n;
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g === 0) continue;
    const scale = SCALES[i];
    parts.push(scale ? `${threeDigitWords(g)} ${scale}` : threeDigitWords(g));
  }
  return parts.join(' ');
}

/** Title-cases a words phrase ("one hundred" -> "One Hundred"). */
export function toTitleCase(input: string): string {
  return input.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}
