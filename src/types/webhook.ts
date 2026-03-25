/**
 * Webhook event types.
 *
 * YooKassa sends a POST request to your webhook URL on payment and refund events.
 * The `event` field discriminates the union — use it in switch/if statements.
 *
 * @see https://yookassa.ru/developers/using-api/webhooks
 */

import type { Payment } from './payment';
import type { Refund } from './refund';

// ─── Webhook event union ───────────────────────────────────────────────────────

/**
 * Discriminated union of all YooKassa webhook notification payloads.
 *
 * @example
 * ```typescript
 * const event = parseEvent(rawBody);
 * switch (event.event) {
 *   case 'payment.succeeded':
 *     await fulfillOrder(event.object.id);
 *     break;
 *   case 'payment.waiting_for_capture':
 *     await capturePayment(event.object.id);
 *     break;
 *   case 'refund.succeeded':
 *     await processRefund(event.object.payment_id);
 *     break;
 * }
 * ```
 */
export type WebhookEvent =
    | {
          type: 'notification';
          event: 'payment.succeeded';
          object: Payment;
      }
    | {
          type: 'notification';
          event: 'payment.canceled';
          object: Payment;
      }
    | {
          type: 'notification';
          event: 'payment.waiting_for_capture';
          object: Payment;
      }
    | {
          type: 'notification';
          event: 'refund.succeeded';
          object: Refund;
      };

/** All webhook event type strings. */
export type WebhookEventType = WebhookEvent['event'];
