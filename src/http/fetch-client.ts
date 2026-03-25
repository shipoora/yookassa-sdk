import { randomUUID } from 'node:crypto';
import { YooKassaApiError, YooKassaNetworkError } from '../errors';
import type { YooKassaApiErrorBody } from '../types/error';
import { withRetry, type RetryConfig } from './retry';

// ─── Config ────────────────────────────────────────────────────────────────────

export interface FetchClientConfig {
    shopId: string;
    secretKey: string;
    /** Request timeout in milliseconds. Default: 30_000. */
    timeoutMs?: number;
    /** Retry configuration. */
    retry?: RetryConfig;
    hooks?: {
        /** Called before every request. */
        onRequest?: (url: string, init: RequestInit) => void;
        /** Called after every completed request (including error responses). */
        onResponse?: (url: string, response: Response, durationMs: number) => void;
    };
}

// ─── Query param helpers ───────────────────────────────────────────────────────

/**
 * Serialises a flat object of query params to a URL search string.
 * Nested objects (e.g. DateRangeFilter) are expanded to `key[subkey]=value`.
 */
function buildQueryString(params: Record<string, unknown>): string {
    const pairs: string[] = [];

    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;

        if (typeof value === 'object') {
            for (const [subKey, subValue] of Object.entries(value as Record<string, unknown>)) {
                if (subValue !== undefined && subValue !== null) {
                    pairs.push(`${encodeURIComponent(`${key}[${subKey}]`)}=${encodeURIComponent(String(subValue))}`);
                }
            }
        } else {
            pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
        }
    }

    return pairs.length > 0 ? `?${pairs.join('&')}` : '';
}

// ─── FetchClient ───────────────────────────────────────────────────────────────

const BASE_URL = 'https://api.yookassa.ru/v3';

/**
 * Low-level HTTP client for the YooKassa REST API.
 *
 * Handles:
 * - Basic Auth (shopId:secretKey)
 * - Idempotency-Key injection (auto-generated UUID if not provided)
 * - Request timeout via AbortSignal.timeout()
 * - Structured error parsing (throws YooKassaApiError or YooKassaNetworkError)
 * - Request/response hooks for logging
 * - Retry logic via withRetry()
 */
export class FetchClient {
    private readonly authHeader: string;
    private readonly timeoutMs: number;
    private readonly retry: RetryConfig;
    private readonly hooks: NonNullable<FetchClientConfig['hooks']>;

    constructor(config: FetchClientConfig) {
        this.authHeader =
            'Basic ' + Buffer.from(`${config.shopId}:${config.secretKey}`).toString('base64');
        this.timeoutMs = config.timeoutMs ?? 30_000;
        this.retry = config.retry ?? {};
        this.hooks = config.hooks ?? {};
    }

    async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
        const qs = params ? buildQueryString(params) : '';
        return this.request<T>('GET', `${path}${qs}`);
    }

    async post<T>(path: string, body: unknown, idempotencyKey?: string): Promise<T> {
        return this.request<T>('POST', path, body, idempotencyKey);
    }

    async delete(path: string): Promise<void> {
        await this.request<void>('DELETE', path);
    }

    private async request<T>(
        method: string,
        path: string,
        body?: unknown,
        idempotencyKey?: string,
    ): Promise<T> {
        const url = `${BASE_URL}${path}`;

        const headers: Record<string, string> = {
            Authorization: this.authHeader,
            'Content-Type': 'application/json',
            'Idempotence-Key': idempotencyKey ?? randomUUID(),
        };

        const init: RequestInit = {
            method,
            headers,
            signal: AbortSignal.timeout(this.timeoutMs),
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        };

        return withRetry(async () => {
            this.hooks.onRequest?.(url, init);
            const start = Date.now();

            let response: Response;
            try {
                response = await fetch(url, init);
            } catch (err) {
                // Network failure — no response received
                const message =
                    err instanceof Error ? err.message : 'Network request failed';
                throw new YooKassaNetworkError(message, err);
            }

            const durationMs = Date.now() - start;
            this.hooks.onResponse?.(url, response, durationMs);

            // 204 No Content (DELETE responses)
            if (response.status === 204) {
                return undefined as T;
            }

            // Parse response body
            let data: unknown;
            try {
                data = await response.json();
            } catch {
                throw new YooKassaNetworkError(
                    `Failed to parse JSON response (HTTP ${response.status})`,
                );
            }

            if (!response.ok) {
                throw new YooKassaApiError(
                    response.status,
                    data as YooKassaApiErrorBody,
                );
            }

            return data as T;
        }, this.retry);
    }
}
