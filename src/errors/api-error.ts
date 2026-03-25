import { YooKassaError } from './base';
import type { YooKassaApiErrorBody, YooKassaErrorCode } from '../types/error';

/**
 * Thrown when the YooKassa REST API returns a non-2xx HTTP response.
 *
 * The `raw` property contains the full parsed error body from YooKassa.
 *
 * @example
 * ```typescript
 * try {
 *   await sdk.payments.create({ ... });
 * } catch (err) {
 *   if (err instanceof YooKassaApiError) {
 *     if (err.isRateLimited) {
 *       await sleep(err.retryAfter ?? 1000);
 *     } else if (err.isNotFound) {
 *       // handle 404
 *     }
 *     console.error(err.code, err.description);
 *   }
 * }
 * ```
 */
export class YooKassaApiError extends YooKassaError {
    /** HTTP status code (e.g. 400, 401, 404, 429, 500). */
    readonly statusCode: number;
    /** YooKassa error code (e.g. "invalid_request", "insufficient_funds"). */
    readonly code: YooKassaErrorCode;
    /** Unique error instance ID — include in support requests. */
    readonly errorId: string;
    /** Human-readable error description. */
    readonly description: string;
    /** The request parameter that caused the error (if applicable). */
    readonly parameter: string | undefined;
    /**
     * Seconds to wait before retrying (only present on HTTP 429 responses).
     * Already converted to milliseconds for convenience — use `retryAfter` directly with `setTimeout`.
     */
    readonly retryAfter: number | undefined;
    /** Raw parsed error body from the YooKassa API. */
    readonly raw: YooKassaApiErrorBody;

    constructor(statusCode: number, body: YooKassaApiErrorBody) {
        super(`YooKassa API error ${statusCode}: [${body.code}] ${body.description}`);
        this.name = 'YooKassaApiError';
        this.statusCode = statusCode;
        this.code = body.code;
        this.errorId = body.id;
        this.description = body.description;
        this.parameter = body.parameter;
        this.retryAfter = body.retry_after !== undefined ? body.retry_after * 1000 : undefined;
        this.raw = body;

        Object.setPrototypeOf(this, new.target.prototype);
    }

    /** Whether this is an HTTP 429 Too Many Requests error. */
    get isRateLimited(): boolean {
        return this.statusCode === 429;
    }

    /** Whether this is an HTTP 404 Not Found error. */
    get isNotFound(): boolean {
        return this.statusCode === 404;
    }

    /** Whether this is an HTTP 401 Unauthorized error (bad credentials). */
    get isUnauthorized(): boolean {
        return this.statusCode === 401;
    }

    /** Whether this is an HTTP 400 Bad Request error (invalid request data). */
    get isBadRequest(): boolean {
        return this.statusCode === 400;
    }

    /** Whether this is an HTTP 5xx server-side error. */
    get isServerError(): boolean {
        return this.statusCode >= 500;
    }
}

/**
 * Thrown when a network-level failure occurs (timeout, DNS failure, connection refused).
 * No HTTP response was received.
 *
 * @example
 * ```typescript
 * } catch (err) {
 *   if (err instanceof YooKassaNetworkError) {
 *     // retry or show offline message
 *   }
 * }
 * ```
 */
export class YooKassaNetworkError extends YooKassaError {
    constructor(message: string, cause?: unknown) {
        super(message, cause);
        this.name = 'YooKassaNetworkError';
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
