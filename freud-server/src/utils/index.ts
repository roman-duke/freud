/**
 * Calculates the Sørensen–Dice similarity coefficient between two strings.
 *
 * Compares overlapping character bigrams (pairs of adjacent characters)
 * to produce a score between 0 and 1, where 1 means identical strings
 * and 0 means no shared bigrams.
 *
 * Note: strings shorter than 2 characters cannot form bigrams and return 0.
 *
 * @see https://en.wikipedia.org/wiki/S%C3%B8rensen%E2%80%93Dice_coefficient
 */
export function similarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigrams = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bigram = a.substring(i, i + 2);
    bigrams.set(bigram, (bigrams.get(bigram) || 0) + 1);
  }

  let intersections = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bigram = b.substring(i, i + 2);
    const count = bigrams.get(bigram) || 0;
    if (count > 0) {
      bigrams.set(bigram, count - 1);
      intersections++;
    }
  }

  return (2 * intersections) / (a.length + b.length - 2);
}

/**
 * ANSI escape codes for terminal colors.
 * \x1b[ starts the escape sequence, the number selects the color,
 * and \x1b[0m resets to default. No library needed for simple cases.
 * The color selected for this is cyan.
 *
 * Common codes: 32m green, 33m yellow, 34m blue, 35m magenta, 36m cyan
 *
 * TODO: Read a bit about the chalk library for more color customization
 */
export const toCyan = (text: string) => `\x1b[34m${text}\x1b[0m`;
