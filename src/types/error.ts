/**
 * YooKassa API error types.
 *
 * Uses an open string union for error codes so the SDK does not break when
 * YooKassa introduces new error codes — callers can still match known codes
 * with full autocomplete, and unknown codes fall through to the `string` branch.
 */

// Known YooKassa error codes (non-exhaustive — see YooKassa docs for the full list)
type KnownErrorCode =
    | 'invalid_request'
    | 'invalid_credentials'
    | 'forbidden'
    | 'internal_server_error'
    | 'not_found'
    | 'too_many_requests'
    | 'payment_method_not_available'
    | 'card_expired'
    | 'insufficient_funds'
    | 'invalid_card'
    | 'canceled_by_merchant'
    | 'deal_already_closed'
    | 'recipient_not_found'
    | 'account_closed'
    | 'account_blocked'
    | 'invalid_amount'
    | 'refund_not_possible'
    | 'amount_greater_than_payment_amount';

/**
 * Open union of YooKassa error codes.
 * Known codes have autocomplete; unknown codes are accepted as plain strings.
 */
export type YooKassaErrorCode = KnownErrorCode | (string & Record<never, never>);

/** Shape of the error body returned by the YooKassa REST API on non-2xx responses. */
export interface YooKassaApiErrorBody {
    type: 'error';
    /** Unique ID of this error instance — useful for support requests. */
    id: string;
    code: YooKassaErrorCode;
    description: string;
    /** The request parameter that caused the error, if applicable. */
    parameter?: string;
    /** Seconds to wait before retrying. Present on HTTP 429 responses. */
    retry_after?: number;
}
