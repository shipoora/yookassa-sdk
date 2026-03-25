import { setTimeout } from 'node:timers';
import { YooKassaApiError, YooKassaNetworkError } from '../errors';

// ─── Retry config ──────────────────────────────────────────────────────────────

export interface RetryConfig {
    /** Maximum number of attempts (including the first). Default: 3. */
    maxAttempts?: number;
    /** Base delay in milliseconds for exponential backoff. Default: 500. */
    baseDelayMs?: number;
    /** Maximum delay cap in milliseconds. Default: 10_000. */
    maxDelayMs?: number;
}

const DEFAULTS: Required<RetryConfig> = {
    maxAttempts: 3,
    baseDelayMs: 500,
    maxDelayMs: 10_000,
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Returns true when the error is transient and the request should be retried. */
export function shouldRetry(error: unknown): boolean {
    if (error instanceof YooKassaNetworkError) return true;
    if (error instanceof YooKassaApiError) {
        return error.isRateLimited || error.isServerError;
    }
    return false;
}

/**
 * Calculates the delay before the next attempt.
 *
 * Uses exponential backoff with 50–100% jitter to prevent thundering herd.
 * For rate-limited responses, respects the `Retry-After` header value.
 */
export function calculateDelay(
    attempt: number,
    config: Required<RetryConfig>,
    error?: unknown,
): number {
    // Respect Retry-After from YooKassa on 429 responses
    if (error instanceof YooKassaApiError && error.retryAfter !== undefined) {
        return Math.min(error.retryAfter, config.maxDelayMs);
    }

    const exponential = config.baseDelayMs * Math.pow(2, attempt - 1);
    const capped = Math.min(exponential, config.maxDelayMs);

    // Jitter: random value between 50% and 100% of the capped delay
    const jitter = 0.5 + Math.random() * 0.5;
    return Math.round(capped * jitter);
}

// ─── withRetry ─────────────────────────────────────────────────────────────────

/**
 * Wraps an async operation with exponential backoff retry logic.
 *
 * Retries only on transient errors (`YooKassaNetworkError` and HTTP 429/5xx).
 * Non-transient errors (400, 401, 404, etc.) are thrown immediately.
 */
export async function withRetry<T>(
    operation: () => Promise<T>,
    config: RetryConfig = {},
): Promise<T> {
    const cfg: Required<RetryConfig> = { ...DEFAULTS, ...config };
    let lastError: unknown;

    for (let attempt = 1; attempt <= cfg.maxAttempts; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error;

            const isLast = attempt === cfg.maxAttempts;
            if (isLast || !shouldRetry(error)) {
                throw error;
            }

            const delayMs = calculateDelay(attempt, cfg, error);
            await sleep(delayMs);
        }
    }

    // Unreachable — satisfies TypeScript
    throw lastError;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}
