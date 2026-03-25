# Payments

The Payments resource is the core of the YooKassa API — it handles all payment operations.

## Creating a Payment

```typescript
const payment = await sdk.payments.create({
    amount: { value: '299.00', currency: 'RUB' },
    capture: true,
    confirmation: { type: 'redirect', return_url: 'https://example.com/return' },
    description: 'Order #123',
});

// Redirect the user
if (payment.confirmation?.type === 'redirect') {
    window.location.href = payment.confirmation.confirmation_url;
}
```

## Card Binding (Authorization Hold)

To save a card for future payments without charging it immediately:

```typescript
// 1. Create authorization hold with 1 RUB (YooKassa doesn't accept 0)
const binding = await sdk.payments.create({
    amount: { value: '1.00', currency: 'RUB' },
    capture: false,                    // Don't settle — just authorize
    save_payment_method: true,         // Save the card
    confirmation: { type: 'redirect', return_url: 'https://example.com/binding-return' },
    description: 'Card verification',
});

// 2. After user completes redirect, check payment status
const saved = await sdk.payments.get(binding.id);
if (saved.status === 'succeeded') {
    // Card saved! Get the payment method ID
    const methodId = saved.payment_method?.id;
}
```

The authorization hold is automatically canceled after 7 days if not captured.

## Capturing a Payment

For payments created with `capture: false`:

```typescript
// Full capture
const captured = await sdk.payments.capture(paymentId);

// Partial capture (amount must be <= authorized)
const partial = await sdk.payments.capture(paymentId, {
    amount: { value: '100.00', currency: 'RUB' },
});
```

## Canceling a Payment

Only authorized payments (`waiting_for_capture`) can be canceled:

```typescript
const canceled = await sdk.payments.cancel(paymentId);
```

## Listing Payments

```typescript
const { items, next_cursor } = await sdk.payments.list({
    status: 'succeeded',
    created_at: { gte: '2024-01-01T00:00:00Z' },
    limit: 50,
});

// Pagination
if (next_cursor) {
    const nextPage = await sdk.payments.list({ cursor: next_cursor });
}
```

## Payment Statuses

| Status | Description |
|--------|-------------|
| `pending` | Payment created, awaiting user action |
| `waiting_for_capture` | Authorized, waiting for `capture()` call |
| `succeeded` | Payment completed successfully |
| `canceled` | Payment canceled (by user, merchant, or timeout) |
