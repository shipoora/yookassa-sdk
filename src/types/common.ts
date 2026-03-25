/**
 * Shared primitive types used across the YooKassa API.
 */

/** ISO 4217 currency codes supported by YooKassa. */
export type CurrencyCode = 'RUB' | 'USD' | 'EUR';

/**
 * Monetary amount. YooKassa always represents amounts as decimal strings
 * to avoid floating-point precision issues (e.g. "100.00").
 */
export interface Amount {
    value: string;
    currency: CurrencyCode;
}

/** Payment recipient — identifies the shop account and gateway. */
export interface Recipient {
    account_id: string;
    gateway_id: string;
}

/**
 * Arbitrary string key-value metadata attached to payments, refunds, etc.
 * Returned as-is by the API and stored by YooKassa.
 */
export type Metadata = Record<string, string>;

/**
 * Paginated list response returned by all list endpoints.
 * Use `next_cursor` with the `cursor` query param to fetch the next page.
 */
export interface ListResponse<T> {
    type: 'list';
    items: T[];
    /** Present when there are more items to fetch. */
    next_cursor?: string;
}

/**
 * Date range filter used in list query params.
 * All values are ISO 8601 strings (e.g. "2024-01-01T00:00:00.000Z").
 */
export interface DateRangeFilter {
    gte?: string;
    gt?: string;
    lte?: string;
    lt?: string;
}

/** Common pagination params shared by all list endpoints. */
export interface ListParams {
    /** Max items to return. Default 10, max 100. */
    limit?: number;
    /** Cursor from a previous list response for pagination. */
    cursor?: string;
    created_at?: DateRangeFilter;
}
