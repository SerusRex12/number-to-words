import { Pipe, type PipeTransform } from '@angular/core';
import { numberToWords, type NumberToWordsOptions } from '@serusrex/number-to-words';

/**
 * {{ amount | numberToWords }}
 * {{ amount | numberToWords:{ currency: PHP, decimalStyle: 'words' } }}
 *
 * Returns '' for null/undefined so an unset form control doesn't throw;
 * any other invalid value still throws, from numberToWords itself.
 */
@Pipe({ name: 'numberToWords', standalone: true, pure: true })
export class NumberToWordsPipe implements PipeTransform {
  transform(value: number | string | null | undefined, options?: NumberToWordsOptions): string {
    if (value == null || value === '') return '';
    return numberToWords(value, options).words;
  }
}
