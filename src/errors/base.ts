/**
 * Base error class for all YooKassa SDK errors.
 *
 * Fixes the TypeScript/Babel prototype chain issue so that
 * `instanceof YooKassaError` works correctly in compiled JavaScript.
 */
export class YooKassaError extends Error {
    /** The original cause of this error (e.g. a network error or raw API body). */
    readonly cause: unknown;

    constructor(message: string, cause?: unknown) {
        super(message);
        this.name = 'YooKassaError';
        this.cause = cause;

        // Fix prototype chain for TypeScript + transpiled targets
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
