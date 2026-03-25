import type { FetchClient } from '../http/fetch-client';
import type { SavedPaymentMethod } from '../types/payment-method';

/**
 * Methods for the /payment_methods endpoint.
 *
 * Manages saved (reusable) payment methods for recurring charges.
 *
 * @see https://yookassa.ru/developers/api#payment_methods
 */
export class PaymentMethodsResource {
    constructor(private readonly client: FetchClient) {}

    /**
     * Retrieve a saved payment method by ID.
     *
     * @example
     * ```typescript
     * const method = await sdk.paymentMethods.get('pm_...');
     * console.log(method.card?.last4); // "4242"
     * ```
     */
    get(id: string): Promise<SavedPaymentMethod> {
        return this.client.get<SavedPaymentMethod>(`/payment_methods/${id}`);
    }

    /**
     * Delete a saved payment method.
     * After deletion it cannot be used for recurring payments.
     */
    async delete(id: string): Promise<void> {
        await this.client.delete(`/payment_methods/${id}`);
    }
}
