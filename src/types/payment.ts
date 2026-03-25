/**
 * Payment types — core resource of the YooKassa API.
 *
 * @see https://yookassa.ru/developers/payment-acceptance/getting-started/payment-process
 */

import type { Amount, Metadata, Recipient, ListParams } from './common';
import type { Confirmation, ConfirmationRequest } from './confirmation';
import type { PaymentMethod, PaymentMethodData, PaymentMethodType } from './payment-method';
import type { ReceiptRequest } from './receipt';

// ─── Payment status ────────────────────────────────────────────────────────────

/**
 * Payment lifecycle status.
 *
 * | Status              | Description                                                    |
 * |---------------------|----------------------------------------------------------------|
 * | pending             | Payment created, awaiting user action                          |
 * | waiting_for_capture | Payment authorized, waiting for merchant to capture            |
 * | succeeded           | Payment completed successfully                                 |
 * | canceled            | Payment canceled (by user, merchant, or timeout)               |
 */
export type PaymentStatus = 'pending' | 'waiting_for_capture' | 'succeeded' | 'canceled';

// ─── Cancellation details ──────────────────────────────────────────────────────

/** Who initiated the cancellation. */
export type CancellationParty = 'yoo_money' | 'payment_network' | 'merchant';

/** Details about why and by whom a payment was canceled. */
export interface CancellationDetails {
    party: CancellationParty;
    reason: string;
}

// ─── Authorization details ────────────────────────────────────────────────────

/** 3DS authentication result. */
export interface AuthorizationDetails {
    rrn?: string;
    auth_code?: string;
    three_d_secure?: {
        applied: boolean;
    };
}

// ─── Transfer (Marketplace / splits) ─────────────────────────────────────────

/** Money transfer to a connected account (marketplace split). */
export interface Transfer {
    account_id: string;
    amount: Amount;
    status?: 'pending' | 'succeeded' | 'canceled';
    platform_fee_amount?: Amount;
    metadata?: Metadata;
    description?: string;
}

// ─── Deal ─────────────────────────────────────────────────────────────────────

/** Deal (сделка) for Safe Deal marketplace transactions. */
export interface Deal {
    id: string;
    settlements: Array<{
        type: 'payout';
        amount: Amount;
    }>;
}

// ─── Payment (response object) ────────────────────────────────────────────────

/** Full payment object returned by GET /payments/{id} and POST /payments. */
export interface Payment {
    id: string;
    status: PaymentStatus;
    amount: Amount;
    /** Amount charged to the buyer (may differ from amount due to promotions). */
    income_amount?: Amount;
    description?: string;
    recipient: Recipient;
    payment_method?: PaymentMethod;
    /** ISO 8601 datetime when the payment was created. */
    created_at: string;
    /**
     * ISO 8601 datetime — the payment must be captured before this time
     * (present only when status is `waiting_for_capture`).
     */
    expires_at?: string;
    confirmation?: Confirmation;
    /** Whether a fiscal receipt was sent. */
    test: boolean;
    refunded_amount?: Amount;
    /** Whether the payment method was saved for future use. */
    paid: boolean;
    refundable: boolean;
    receipt_registration?: 'pending' | 'succeeded' | 'canceled';
    metadata?: Metadata;
    cancellation_details?: CancellationDetails;
    authorization_details?: AuthorizationDetails;
    transfers?: Transfer[];
    deal?: Deal;
    merchant_customer_id?: string;
    /** Whether the payment method was saved for future reuse. */
    save_payment_method?: boolean;
}

// ─── Create payment request ───────────────────────────────────────────────────

/**
 * Request body for POST /payments.
 *
 * Key notes:
 * - Set `capture: false` to authorize without settling (for card binding / 2-step payments).
 * - Set `save_payment_method: true` to store the method for future recurring charges.
 * - Set `payment_method_id` to charge a previously saved method without user interaction.
 */
export interface CreatePaymentRequest {
    /** The payment amount. */
    amount: Amount;
    /**
     * Whether to capture (settle) the payment immediately.
     *
     * - `true` (default) — charge immediately.
     * - `false` — only authorize; call capture() to settle later.
     *   Use this for card binding (authorization hold, never settled).
     */
    capture?: boolean;
    /**
     * ID of a previously saved payment method for recurring/autopay charges.
     * When provided, the payment is processed without user interaction.
     */
    payment_method_id?: string;
    /**
     * Explicit payment method data (e.g. raw card numbers for PCI-DSS compliant flows).
     * Mutually exclusive with payment_method_id.
     */
    payment_method_data?: PaymentMethodData;
    /**
     * Restrict available payment methods shown to the user.
     * Leave unset to show all available methods.
     */
    payment_method_types?: PaymentMethodType[];
    /**
     * Whether to save the payment method after a successful payment
     * (for future recurring charges via payment_method_id).
     */
    save_payment_method?: boolean;
    /** How to confirm the payment (redirect, embedded widget, QR, etc.). */
    confirmation?: ConfirmationRequest;
    /** Human-readable description shown in the YooKassa dashboard and receipt. */
    description?: string;
    /** Fiscal receipt data (required if the shop uses a cash register). */
    receipt?: ReceiptRequest;
    /** Arbitrary key-value metadata attached to the payment (returned as-is). */
    metadata?: Metadata;
    /** Marketplace split — distribute the payment amount across connected accounts. */
    transfers?: Transfer[];
    /** Safe Deal reference. */
    deal?: { id: string };
    /** Merchant's internal customer ID for recurring payment identification. */
    merchant_customer_id?: string;
}

// ─── Capture payment request ──────────────────────────────────────────────────

/**
 * Request body for POST /payments/{id}/capture.
 * All fields are optional — omit to capture the full authorized amount.
 */
export interface CapturePaymentRequest {
    /** Capture a partial amount (≤ authorized amount). */
    amount?: Amount;
    /** Override or add receipt data at capture time. */
    receipt?: ReceiptRequest;
    transfers?: Transfer[];
    deal?: { id: string };
}

// ─── List payments params ─────────────────────────────────────────────────────

/** Query parameters for GET /payments. */
export interface ListPaymentsParams extends ListParams {
    /** Filter by payment status. */
    status?: PaymentStatus;
    /** Filter by payment method type. */
    payment_method?: PaymentMethodType;
    captured_at?: import('./common').DateRangeFilter;
}
