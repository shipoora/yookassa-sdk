/**
 * Payment method types — represents the instrument used for a payment.
 *
 * The `PaymentMethod` union covers all methods YooKassa supports.
 * Each variant is discriminated by the `type` field.
 */

/** All payment method type identifiers. */
export type PaymentMethodType =
    | 'bank_card'
    | 'yoo_money'
    | 'sberbank'
    | 'sberpay'
    | 'tinkoff_bank'
    | 'cash'
    | 'mobile_balance'
    | 'installments'
    | 'b2b_sberbank'
    | 'wechat'
    | 'apple_pay'
    | 'google_pay';

interface PaymentMethodBase {
    /** Present only on saved (reusable) payment methods. */
    id?: string;
    /** Whether the payment method was saved for future use. */
    saved: boolean;
    /** Human-readable label for the method (e.g. "Visa *4242"). */
    title?: string;
}

/** Card details returned with bank_card payment methods. */
export interface BankCardDetails {
    /** First 6 digits (BIN). May be absent on some card types. */
    first6?: string;
    /** Last 4 digits. */
    last4: string;
    expiry_year?: string;
    expiry_month?: string;
    card_type: 'Visa' | 'MasterCard' | 'Mir' | 'UnionPay' | 'JCB' | 'AmericanExpress' | 'DinersClub' | 'Unknown';
    card_product?: { code: string; name: string };
    issuer_country?: string;
    issuer_name?: string;
    /** Indicates the card was tokenised via a wallet. */
    source?: 'google_pay' | 'apple_pay';
}

export interface PaymentMethodBankCard extends PaymentMethodBase {
    type: 'bank_card';
    card?: BankCardDetails;
}

export interface PaymentMethodYooMoney extends PaymentMethodBase {
    type: 'yoo_money';
    account_number?: string;
}

export interface PaymentMethodSberbank extends PaymentMethodBase {
    type: 'sberbank';
    phone?: string;
}

export interface PaymentMethodSberPay extends PaymentMethodBase {
    type: 'sberpay';
}

export interface PaymentMethodTinkoffBank extends PaymentMethodBase {
    type: 'tinkoff_bank';
}

export interface PaymentMethodCash extends PaymentMethodBase {
    type: 'cash';
    phone?: string;
}

export interface PaymentMethodMobileBalance extends PaymentMethodBase {
    type: 'mobile_balance';
    phone?: string;
}

export interface PaymentMethodInstallments extends PaymentMethodBase {
    type: 'installments';
}

export interface PaymentMethodB2bSberbank extends PaymentMethodBase {
    type: 'b2b_sberbank';
    payment_purpose?: string;
    vat_data?: {
        type: 'untaxed' | 'calculated' | 'mixed';
        rate?: '7' | '10' | '20';
        amount?: { value: string; currency: string };
    };
}

/** Fallback for any payment method type not explicitly modelled. */
export interface PaymentMethodGeneric extends PaymentMethodBase {
    type: Exclude<PaymentMethodType, 'bank_card' | 'yoo_money' | 'sberbank' | 'sberpay' | 'tinkoff_bank' | 'cash' | 'mobile_balance' | 'installments' | 'b2b_sberbank'>;
}

/** Discriminated union of all payment method response objects. */
export type PaymentMethod =
    | PaymentMethodBankCard
    | PaymentMethodYooMoney
    | PaymentMethodSberbank
    | PaymentMethodSberPay
    | PaymentMethodTinkoffBank
    | PaymentMethodCash
    | PaymentMethodMobileBalance
    | PaymentMethodInstallments
    | PaymentMethodB2bSberbank
    | PaymentMethodGeneric;

// ─── Request: payment_method_data ─────────────────────────────────────────────

/** Data sent in CreatePaymentRequest to specify a payment instrument explicitly. */
export type PaymentMethodData =
    | {
          type: 'bank_card';
          card: {
              number: string;
              expiry_year: string;
              expiry_month: string;
              csc?: string;
              cardholder?: string;
          };
      }
    | { type: 'yoo_money' }
    | { type: 'sberbank'; phone: string }
    | { type: 'mobile_balance'; phone: string };

// ─── Saved payment method (GET /payment_methods/{id}) ─────────────────────────

/**
 * A reusable payment method saved by YooKassa.
 * Returned by GET /payment_methods/{id}.
 */
export interface SavedPaymentMethod {
    id: string;
    type: 'bank_card';
    saved: boolean;
    title?: string;
    card?: BankCardDetails;
    metadata?: Record<string, string>;
    created_at: string;
}
