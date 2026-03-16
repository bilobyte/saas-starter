/**
 * Converts empty or whitespace-only strings to null.
 * Useful for database fields that should be null rather than empty string.
 * 
 * @param value - The string value to check
 * @returns Trimmed string if non-empty, null otherwise
 * 
 * @example
 * nullIfEmpty("")        // null
 * nullIfEmpty("  ")      // null
 * nullIfEmpty(null)      // null
 * nullIfEmpty(undefined) // null
 * nullIfEmpty("hello")   // "hello"
 * nullIfEmpty("  hi  ")  // "hi"
 */
export function nullIfEmpty(value: string | null | undefined): string | null {
    if (!value) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}