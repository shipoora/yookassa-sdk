# Webhooks

YooKassa sends webhooks to notify about payment events. The SDK provides secure signature validation and type-safe event parsing.

## Setting Up Webhooks

Configure webhooks in your YooKassa merchant dashboard. The endpoint should accept POST requests.

## Validating Signatures

Always validate the webhook signature to ensure requests are from YooKassa:

```typescript
import { validateSignature } from 'yookassa-sdk';

function handleWebhook(rawBody: string, signature: string, secret: string) {
    // Use timingSafeEqual to prevent timing attacks
    const isValid = validateSignature(rawBody, signature, secret);
    if (!isValid) {
        throw new Error('Invalid webhook signature');
    }
}
```

The `validateSignature` function uses `crypto.timingSafeEqual()` to prevent timing attacks.

## Parsing Events

```typescript
import { parseEvent } from 'yookassa-sdk';

function handleWebhook(rawBody: string) {
    const event = parseEvent(rawBody);

    if (event.type === 'notification') {
        switch (event.event) {
            case 'payment.succeeded':
                // Payment completed
                const payment = event.object;
                break;

            case 'payment.waiting_for_capture':
                // Payment authorized, awaiting capture
                const payment = event.object;
                // Call sdk.payments.capture(payment.id) if needed
                break;

            case 'payment.canceled':
                // Payment was canceled
                const payment = event.object;
                break;

            case 'refund.succeeded':
                // Refund completed
                const refund = event.object;
                break;
        }
    }
}
```

## Event Types

| Event | Object Type | Description |
|-------|-------------|-------------|
| `payment.succeeded` | Payment | Payment completed successfully |
| `payment.waiting_for_capture` | Payment | Payment authorized, awaiting capture |
| `payment.canceled` | Payment | Payment was canceled |
| `refund.succeeded` | Refund | Refund completed |

## Using the Client

```typescript
const sdk = new YooKassaClient({ shopId, secretKey });

// Via static methods
const isValid = YooKassaClient.webhooks.validateSignature(body, sig, secret);
const event = YooKassaClient.webhooks.parseEvent(body);

// Or instance methods
const isValid = sdk.webhooks.validateSignature(body, sig, secret);
const event = sdk.webhooks.parseEvent(body);
```
