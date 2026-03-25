import type { FetchClient } from '../http/fetch-client';
import type { ListResponse } from '../types/common';
import type {
    Payment,
    CreatePaymentRequest,
    CapturePaymentRequest,
    ListPaymentsParams,
} from '../types/payment';

/**
 * Methods for the /payments endpoint.
 *
 * @see https://yookassa.ru/developers/api#payments
 */
export class PaymentsResource {
    constructor(private readonly client: FetchClient) {}

    /**
     * Create a new payment.
     *
     * @param data - Payment details.
     * @param idempotencyKey - Optional idempotency key. A UUID is generated automatically if omitted.
     *
     * @example
     * ```typescript
     * const payment = await sdk.payments.create({
     *   amount: { value: '100.00', currency: 'RUB' },
     *   capture: true,
     *   confirmation: { type: 'redirect', return_url: 'https://example.com/return' },
     *   description: 'Order #42',
     * });
     * redirect(payment.confirmation.confirmation_url);
     * ```
     */
    create(data: CreatePaymentRequest, idempotencyKey?: string): Promise<Payment> {
        return this.client.post<Payment>('/payments', data, idempotencyKey);
    }

    /**
     * Retrieve a payment by ID.
     */
    get(id: string): Promise<Payment> {
        return this.client.get<Payment>(`/payments/${id}`);
    }

    /**
     * Capture an authorized payment (status `waiting_for_capture`).
     *
     * @param id - Payment ID.
     * @param data - Optional: capture a partial amount or override receipt.
     * @param idempotencyKey - Optional idempotency key.
     */
    capture(id: string, data?: CapturePaymentRequest, idempotencyKey?: string): Promise<Payment> {
        return this.client.post<Payment>(`/payments/${id}/capture`, data ?? {}, idempotencyKey);
    }

    /**
     * Cancel an authorized payment (status `waiting_for_capture`).
     *
     * @param id - Payment ID.
     * @param idempotencyKey - Optional idempotency key.
     */
    cancel(id: string, idempotencyKey?: string): Promise<Payment> {
        return this.client.post<Payment>(`/payments/${id}/cancel`, {}, idempotencyKey);
    }

    /**
     * List payments with optional filters.
     */
    list(params?: ListPaymentsParams): Promise<ListResponse<Payment>> {
        return this.client.get<ListResponse<Payment>>('/payments', params as Record<string, unknown>);
    }
}
