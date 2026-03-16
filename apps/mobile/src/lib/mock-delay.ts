/**
 * Mock Delay Utility
 * Simulates network latency for a realistic feel
 */

/**
 * Delay execution by a random amount between min and max milliseconds
 */
export function mockDelay(minMs: number = 300, maxMs: number = 800): Promise<void> {
    const delay = Math.random() * (maxMs - minMs) + minMs;
    return new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * Simulate a network request with random success/failure
 * Default 95% success rate
 */
export async function simulateRequest<T>(
    data: T,
    options: {
        minDelay?: number;
        maxDelay?: number;
        failureRate?: number;
        errorMessage?: string;
    } = {}
): Promise<T> {
    const {
        minDelay = 200,
        maxDelay = 600,
        failureRate = 0.05,
        errorMessage = "Network error. Please try again.",
    } = options;

    await mockDelay(minDelay, maxDelay);

    // Simulate random failures
    if (Math.random() < failureRate) {
        throw new Error(errorMessage);
    }

    return data;
}

/**
 * Simulate a request that always succeeds
 */
export async function simulateSuccessfulRequest<T>(
    data: T,
    minDelay: number = 200,
    maxDelay: number = 500
): Promise<T> {
    await mockDelay(minDelay, maxDelay);
    return data;
}
