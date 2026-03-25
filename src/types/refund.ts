/**
 * Refund types.
 *
 * @see https://yookassa.ru/developers/payment-acceptance/after-the-payment/refunds
 */

import type { Amount, ListParams } from './common';
import type { CancellationDetails } from './payment';
import type { ReceiptRequest } from './receipt';
import type { Transfer } from './payment';

// ─── Refund (response object) ─────────────────────────────────────────────────

/** Full refund object returned by GET /refunds/{id} and POST /refunds. */
export interface Refund {
    id: string;
    payment_id: string;
    status: 'pending' | 'succeeded' | 'canceled';
    /** ISO 8601 datetime. */
    created_at: string;
    amount: Amount;
    description?: string;
    receipt_registration?: 'pending' | 'succeeded' | 'canceled';
    cancellation_details?: CancellationDetails;
    sources?: Transfer[];
    deal?: { id: string; refund_settlements: Array<{ type: 'payout'; amount: Amount }> };
}

// ─── Create refund request ────────────────────────────────────────────────────

/** Request body for POST /refunds. */
export interface CreateRefundRequest {
    /** The payment to refund. */
    payment_id: string;
    /** Amount to refund. Must not exceed the captured payment amount. */
    amount: Amount;
    /** Human-readable reason shown in the YooKassa dashboard. */
    description?: string;
    /** Fiscal refund receipt (required if original payment had a receipt). */
    receipt?: ReceiptRequest;
    sources?: Pick<Transfer, 'account_id' | 'amount' | 'platform_fee_amount'>[];
    deal?: { id: string; refund_settlements: Array<{ type: 'payout'; amount: Amount }> };
}

// ─── List refunds params ──────────────────────────────────────────────────────

/** Query parameters for GET /refunds. */
export interface ListRefundsParams extends ListParams {
    payment_id?: string;
    status?: 'pending' | 'succeeded' | 'canceled';
}
