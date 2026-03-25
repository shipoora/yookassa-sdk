import { createHmac, timingSafeEqual } from 'node:crypto';
import { YooKassaError } from '../errors/base';
import type { WebhookEvent } from '../types/webhook';

/**
 * Validate an incoming YooKassa webhook signature.
 *
 * YooKassa signs webhook payloads with HMAC-SHA256 using your webhook secret.
 * Uses `timingSafeEqual` to prevent timing-based attacks.
 *
 * @param rawBody - The raw UTF-8 request body string (before JSON.parse).
 * @param signature - The value of the `X-YooKassa-Signature` header.
 * @param secret - Your webhook secret from the YooKassa dashboard.
 * @returns `true` if the signature is valid, `false` otherwise.
 *
 * @example
 * ```typescript
 * app.post('/webhooks/yookassa', (req, res) => {
 *   const rawBody = req.body; // must be a raw string, not parsed JSON
 *   const sig = req.headers['x-yookassa-signature'] as string;
 *   if (!validateSignature(rawBody, sig, process.env.YOOKASSA_WEBHOOK_SECRET)) {
 *     return res.status(401).send('Invalid signature');
 *   }
 *   const event = parseEvent(rawBody);
 *   // handle event...
 *   res.status(200).send('OK');
 * });
 * ```
 */
export function validateSignature(rawBody: string, signature: string, secret: string): boolean {
    try {
        const expected = createHmac('sha256', secret)
            .update(rawBody, 'utf8')
            .digest('hex');

        const expectedBuf = Buffer.from(expected, 'hex');
        const actualBuf = Buffer.from(signature, 'hex');

        if (expectedBuf.length !== actualBuf.length) return false;

        return timingSafeEqual(expectedBuf, actualBuf);
    } catch {
        return false;
    }
}

/**
 * Parse a raw YooKassa webhook body into a typed `WebhookEvent`.
 *
 * @param rawBody - The raw request body string or a pre-parsed object.
 * @throws {YooKassaError} If the body is not valid JSON or is missing required fields.
 *
 * @example
 * ```typescript
 * const event = parseEvent(req.body);
 * if (event.event === 'payment.succeeded') {
 *   await fulfillOrder(event.object.id, event.object.amount);
 * }
 * ```
 */
export function parseEvent(rawBody: string | object): WebhookEvent {
    let data: unknown;

    if (typeof rawBody === 'string') {
        try {
            data = JSON.parse(rawBody);
        } catch {
            throw new YooKassaError('Failed to parse webhook body as JSON');
        }
    } else {
        data = rawBody;
    }

    if (!data || typeof data !== 'object') {
        throw new YooKassaError('Webhook body must be a JSON object');
    }

    const payload = data as Record<string, unknown>;

    if (payload['type'] !== 'notification') {
        throw new YooKassaError(`Unexpected webhook type: ${String(payload['type'])}`);
    }

    if (typeof payload['event'] !== 'string') {
        throw new YooKassaError('Webhook event field is missing or not a string');
    }

    if (!payload['object'] || typeof payload['object'] !== 'object') {
        throw new YooKassaError('Webhook object field is missing or invalid');
    }

    return data as WebhookEvent;
}
