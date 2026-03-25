import { FetchClient, type FetchClientConfig } from './http/fetch-client';
import { PaymentsResource } from './resources/payments';
import { RefundsResource } from './resources/refunds';
import { ReceiptsResource } from './resources/receipts';
import { PaymentMethodsResource } from './resources/payment-methods';
import { validateSignature, parseEvent } from './webhooks/webhook-handler';

export interface YooKassaClientConfig {
    /** YooKassa shop ID. */
    shopId: string;
    /**
     * YooKassa secret key.
     * Use `live_...` for production, `test_...` for sandbox.
     */
    secretKey: string;
    /**
     * Request timeout in milliseconds.
     * @default 30_000
     */
    timeoutMs?: number;
    /**
     * Retry configuration for transient failures (network errors and HTTP 429/5xx).
     */
    retry?: FetchClientConfig['retry'];
    /**
     * Hooks for request/response logging or monitoring.
     *
     * @example
     * ```typescript
     * hooks: {
     *   onRequest: (url) => logger.debug(`--> ${url}`),
     *   onResponse: (url, res, ms) => logger.debug(`<-- ${res.status} ${url} (${ms}ms)`),
     * }
     * ```
     */
    hooks?: FetchClientConfig['hooks'];
}

/**
 * YooKassa API client.
 *
 * @example
 * ```typescript
 * import { YooKassaClient } from 'yookassa-sdk';
 *
 * const sdk = new YooKassaClient({
 *   shopId: process.env.YOOKASSA_SHOP_ID,
 *   secretKey: process.env.YOOKASSA_SECRET_KEY,
 * });
 *
 * // Create a payment
 * const payment = await sdk.payments.create({
 *   amount: { value: '299.00', currency: 'RUB' },
 *   capture: true,
 *   confirmation: { type: 'redirect', return_url: 'https://example.com/return' },
 *   description: 'Subscription plan: Pro',
 * });
 *
 * // Card binding (authorization hold — capture: false, 1 RUB, never settled)
 * const binding = await sdk.payments.create({
 *   amount: { value: '1.00', currency: 'RUB' },
 *   capture: false,
 *   save_payment_method: true,
 *   confirmation: { type: 'redirect', return_url: 'https://example.com/binding-return' },
 *   description: 'Card verification',
 * });
 *
 * // Validate a webhook
 * const isValid = YooKassaClient.webhooks.validateSignature(rawBody, signature, secret);
 * const event = YooKassaClient.webhooks.parseEvent(rawBody);
 * ```
 */
export class YooKassaClient {
    /** Payment operations: create, get, capture, cancel, list. */
    readonly payments: PaymentsResource;
    /** Refund operations: create, get, list. */
    readonly refunds: RefundsResource;
    /** Fiscal receipt operations: create, get, list. */
    readonly receipts: ReceiptsResource;
    /** Saved payment method operations: get, delete. */
    readonly paymentMethods: PaymentMethodsResource;

    /**
     * Static webhook utilities — do not require an SDK instance.
     *
     * @example
     * ```typescript
     * YooKassaClient.webhooks.validateSignature(rawBody, sig, secret);
     * YooKassaClient.webhooks.parseEvent(rawBody);
     * ```
     */
    static readonly webhooks = {
        validateSignature,
        parseEvent,
    } as const;

    constructor(config: YooKassaClientConfig) {
        const fetchConfig: FetchClientConfig = {
            shopId: config.shopId,
            secretKey: config.secretKey,
            ...(config.timeoutMs !== undefined ? { timeoutMs: config.timeoutMs } : {}),
            ...(config.retry !== undefined ? { retry: config.retry } : {}),
            ...(config.hooks !== undefined ? { hooks: config.hooks } : {}),
        };
        const fetchClient = new FetchClient(fetchConfig);
        this.payments = new PaymentsResource(fetchClient);
        this.refunds = new RefundsResource(fetchClient);
        this.receipts = new ReceiptsResource(fetchClient);
        this.paymentMethods = new PaymentMethodsResource(fetchClient);
    }
}
