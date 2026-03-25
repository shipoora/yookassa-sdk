# Payment Methods

Saved payment methods allow recurring charges without user interaction.

## Getting a Saved Payment Method

```typescript
const method = await sdk.paymentMethods.get('pm_123...');

console.log(method.type);           // 'bank_card', 'yoo_money', etc.
console.log(method.last4);         // '1234'
console.log(method.card_brand);     // 'Visa', 'Mastercard', 'MIR'
console.log(method.expires_month);  // 12
console.log(method.expires_year);   // 2025
```

## Payment Method Types

| Type | Description |
|------|-------------|
| `bank_card` | Bank card (Visa, Mastercard, MIR, etc.) |
| `yoo_money` | YooMoney wallet |
| `sberbank` | Sberbank online |
| `sber_pay` | SberPay |
| `tinkoff_bank` | Tinkoff Bank |
| `mobile_balance` | Mobile balance (Beeline, MegaFon, etc.) |
| `cash` | Cash at kiosk |
| `installments` | Installments (分期) |
| `b2b_sberbank` | B2B Sberbank |

## Deleting a Saved Payment Method

```typescript
await sdk.paymentMethods.delete('pm_123...');
```

Deleting a payment method prevents future recurring charges but does not affect in-progress payments.

## Card Binding Flow

To save a new card:

1. Create a payment with `capture: false` and `save_payment_method: true`
2. Redirect user to `confirmation_url`
3. After redirect, check payment status
4. Use `payment.payment_method.id` for future charges

```typescript
// Create binding payment
const binding = await sdk.payments.create({
    amount: { value: '1.00', currency: 'RUB' },
    capture: false,
    save_payment_method: true,
    confirmation: { type: 'redirect', return_url: 'https://example.com/return' },
    description: 'Card binding',
});

// After user returns, get the payment
const saved = await sdk.payments.get(binding.id);

// Use the saved method for future payments
const charge = await sdk.payments.create({
    amount: { value: '299.00', currency: 'RUB' },
    payment_method_id: saved.payment_method?.id,
});
```
