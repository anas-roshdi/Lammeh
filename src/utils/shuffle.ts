/**
 * Returns a new array containing the same elements as `arr` but in a random
 * order produced by the Fisher-Yates (Knuth) shuffle algorithm.
 *
 * The original array is never mutated.
 *
 * @param arr - A readonly array of any type T.
 * @returns   A new shuffled array of type T[].
 */
export function shuffle<T>(arr: readonly T[]): T[] {
    const result = [...arr]; // create a mutable copy — never touches the original
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        // Swap elements at indices i and j
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
