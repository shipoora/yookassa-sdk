# Receipts (54-ФЗ)

Fiscal receipts are required for legal compliance in Russia. The SDK provides full support for 54-ФЗ receipts.

## Creating a Receipt

```typescript
const receipt = await sdk.receipts.create({
    customer: {
        email: 'customer@example.com',
        // or phone: '+79000000000'
    },
    items: [
        {
            description: 'Product name',
            quantity: 1,
            amount: { value: '100.00', currency: 'RUB' },
            vat_code: 1,           // See VatCode table below
            payment_mode: 'full_payment',
            payment_subject: 'commodity',
        },
    ],
    payments: [
        {
            type: 'cashless',
            amount: { value: '100.00', currency: 'RUB' },
        },
    ],
    total: { value: '100.00', currency: 'RUB' },
});
```

## VatCode Table

| Code | VAT Rate |
|------|----------|
| 1 | 20% |
| 2 | 10% |
| 3 | 0% |
| 4 | No VAT |
| 5 | 20/120 |
| 6 | 10/110 |

## PaymentMode Values

- `full_payment` — full payment
- `full_prepayment` — full prepayment
- `partial_payment` — partial payment
- `partial_prepayment` — partial prepayment
- `advance` — advance payment
- `credit` — credit
- `credit_payment` — credit payment

## PaymentSubject Values

- `commodity` — goods
- `excise` — excise goods
- `job` — work
- `service` — service
- `gambling_bet` — gambling bet
- `lottery` — lottery
- `intellectual_activity` — intellectual activity
- `payment` — payment
- `agent_commission` — agent commission
- `composite` — composite
- `another` — other

## Receipt Status

Receipts have `status`: `pending`, `succeeded`, or `canceled`.

## Listing Receipts

```typescript
const { items } = await sdk.receipts.list({
    created_at: { gte: '2024-01-01T00:00:00Z' },
    status: 'succeeded',
});
```
