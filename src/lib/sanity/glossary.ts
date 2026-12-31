/** Groups terms under their first letter, in the order they come. Accents don't open a new letter. */
export function groupByLetter<T extends { term: string }>(
    terms: T[]
): { letter: string; terms: T[] }[] {
    const groups = new Map<string, T[]>();
    for (const entry of terms) {
        const first = entry.term.normalize('NFD').charAt(0).toUpperCase();
        const letter = /[A-Z]/.test(first) ? first : '#';
        groups.set(letter, [...(groups.get(letter) ?? []), entry]);
    }
    return [...groups].map(([letter, terms]) => ({ letter, terms }));
}
