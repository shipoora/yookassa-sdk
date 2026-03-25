import type { FetchClient } from '../http/fetch-client';
import type { ListResponse } from '../types/common';
import type { Refund, CreateRefundRequest, ListRefundsParams } from '../types/refund';

/**
 * Methods for the /refunds endpoint.
 *
 * @see https://yookassa.ru/developers/api#refunds
 */
export class RefundsResource {
    constructor(private readonly client: FetchClient) {}

    /**
     * Create a refund.
     *
     * @example
     * ```typescript
     * const refund = await sdk.refunds.create({
     *   payment_id: 'pay_...',
     *   amount: { value: '50.00', currency: 'RUB' },
     *   description: 'Customer requested refund',
     * });
     * ```
     */
    create(data: CreateRefundRequest, idempotencyKey?: string): Promise<Refund> {
        return this.client.post<Refund>('/refunds', data, idempotencyKey);
    }

    /**
     * Retrieve a refund by ID.
     */
    get(id: string): Promise<Refund> {
        return this.client.get<Refund>(`/refunds/${id}`);
    }

    /**
     * List refunds with optional filters.
     */
    list(params?: ListRefundsParams): Promise<ListResponse<Refund>> {
        return this.client.get<ListResponse<Refund>>('/refunds', params as Record<string, unknown>);
    }
}
