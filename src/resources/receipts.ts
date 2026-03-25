import type { FetchClient } from '../http/fetch-client';
import type { ListResponse, ListParams } from '../types/common';
import type { Receipt, CreateReceiptRequest } from '../types/receipt';

/**
 * Methods for the /receipts endpoint.
 *
 * Used to create fiscal receipts (54-ФЗ) independently of payments.
 *
 * @see https://yookassa.ru/developers/api#receipts
 */
export class ReceiptsResource {
    constructor(private readonly client: FetchClient) {}

    /**
     * Create a standalone receipt.
     *
     * @example
     * ```typescript
     * const receipt = await sdk.receipts.create({
     *   type: 'payment',
     *   payment_id: 'pay_...',
     *   send: true,
     *   customer: { email: 'user@example.com' },
     *   items: [{
     *     description: 'Coffee subscription',
     *     quantity: '1.000',
     *     amount: { value: '299.00', currency: 'RUB' },
     *     vat_code: 1,
     *   }],
     * });
     * ```
     */
    create(data: CreateReceiptRequest, idempotencyKey?: string): Promise<Receipt> {
        return this.client.post<Receipt>('/receipts', data, idempotencyKey);
    }

    /**
     * Retrieve a receipt by ID.
     */
    get(id: string): Promise<Receipt> {
        return this.client.get<Receipt>(`/receipts/${id}`);
    }

    /**
     * List receipts with optional pagination.
     */
    list(params?: ListParams): Promise<ListResponse<Receipt>> {
        return this.client.get<ListResponse<Receipt>>('/receipts', params as Record<string, unknown>);
    }
}
