export function isUndefined(value: unknown): value is undefined {
    return value === undefined;
}

/**  */
export function definedFields<T extends Record<string, unknown>>(input: T): Partial<T> {
    const output: Partial<T> = {};

    for (const [key, value] of Object.entries(input)) {
        if (!isUndefined(value)) {
            output[key as keyof T] = value as T[keyof T];
        }
    }

    return output;
}