# Refunds

Refunds allow returning money to the customer. Full and partial refunds are supported.

## Creating a Refund

```typescript
// Full refund (amount defaults to payment amount)
const refund = await sdk.refunds.create({
    payment_id: paymentId,
    amount: { value: '299.00', currency: 'RUB' },
});

// Partial refund
const partialRefund = await sdk.refunds.create({
    payment_id: paymentId,
    amount: { value: '100.00', currency: 'RUB' },
    description: 'Partial return for item #42',
});
```

## Retrieving a Refund

```typescript
const refund = await sdk.refunds.get(refundId);
```

## Listing Refunds

```typescript
const { items } = await sdk.refunds.list({
    payment_id: paymentId,
    created_at: { gte: '2024-01-01T00:00:00Z' },
});
```

## Refund Status

Refund objects contain:
- `id` — unique refund ID
- `status` — `succeeded`, `canceled`, or `pending`
- `amount` — refunded amount
- `payment_id` — related payment ID

Refunds are processed asynchronously. For immediate confirmation, use webhooks.
