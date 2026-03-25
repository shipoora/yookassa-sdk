/**
 * Russian fiscal receipt types (54-ФЗ).
 *
 * Receipts are required for all real payments in Russia.
 * YooKassa sends the receipt to the fiscal operator (e.g. OFD) automatically.
 *
 * @see https://yookassa.ru/developers/payment-acceptance/receipts/54fz/basics
 */

import type { Amount } from './common';

// ─── VAT codes ────────────────────────────────────────────────────────────────

/**
 * Russian VAT (НДС) code.
 *
 * | Code | Rate  | Meaning                        |
 * |------|-------|--------------------------------|
 * | 1    | —     | VAT not applicable             |
 * | 2    | 0%    | VAT 0%                         |
 * | 3    | 10%   | VAT 10%                        |
 * | 4    | 20%   | VAT 20%                        |
 * | 5    | 10/110 | Calculated 10/110             |
 * | 6    | 20/120 | Calculated 20/120             |
 */
export type VatCode = 1 | 2 | 3 | 4 | 5 | 6;

// ─── Payment mode ─────────────────────────────────────────────────────────────

/** How the payment is structured from a fiscal perspective. */
export type PaymentMode =
    | 'full_prepayment'    // Полная предоплата
    | 'partial_prepayment' // Частичная предоплата
    | 'advance'            // Аванс
    | 'full_payment'       // Полный расчёт
    | 'partial_payment'    // Частичный расчёт с кредитом
    | 'credit'             // Передача в кредит
    | 'credit_payment';    // Оплата кредита

// ─── Payment subject ─────────────────────────────────────────────────────────

/** What the payment item represents fiscally. */
export type PaymentSubject =
    | 'commodity'              // Товар
    | 'excise'                 // Подакцизный товар
    | 'job'                    // Работа
    | 'service'                // Услуга
    | 'gambling_bet'           // Ставка в азартной игре
    | 'gambling_prize'         // Выигрыш азартной игры
    | 'lottery'                // Лотерейный билет
    | 'lottery_prize'          // Выигрыш лотереи
    | 'intellectual_activity'  // РИД
    | 'payment'                // Платёж
    | 'agent_commission'       // Агентское вознаграждение
    | 'property_right'         // Имущественное право
    | 'non_operating_gain'     // Внереализационный доход
    | 'insurance_premium'      // Страховые взносы
    | 'sales_tax'              // Торговый сбор
    | 'resort_fee'             // Курортный сбор
    | 'composite'              // Несколько предметов расчёта
    | 'another';               // Иной предмет расчёта

// ─── Tax system code ──────────────────────────────────────────────────────────

/**
 * Russian tax system (система налогообложения).
 *
 * | Code | System                                      |
 * |------|---------------------------------------------|
 * | 1    | ОСН (General)                               |
 * | 2    | УСН доходы                                  |
 * | 3    | УСН доходы – расходы                        |
 * | 4    | ЕНВД                                        |
 * | 5    | ЕСН                                         |
 * | 6    | Патент                                      |
 */
export type TaxSystemCode = 1 | 2 | 3 | 4 | 5 | 6;

// ─── Customer ─────────────────────────────────────────────────────────────────

/** Buyer contact details for the fiscal receipt. */
export interface ReceiptCustomer {
    /** Full name of the buyer (for B2B receipts). */
    full_name?: string;
    /** INN (ИНН) for B2B receipts. */
    inn?: string;
    /** Email address to send the receipt to. */
    email?: string;
    /** Phone number in E.164 format (e.g. "+79001234567"). */
    phone?: string;
}

// ─── Receipt item ─────────────────────────────────────────────────────────────

/** A single line item in a fiscal receipt. */
export interface ReceiptItem {
    /** Item description (max 128 characters). */
    description: string;
    /**
     * Quantity as a string decimal (e.g. "1.000").
     * YooKassa requires a string to preserve precision.
     */
    quantity: string;
    /** Price for the full quantity. */
    amount: Amount;
    vat_code: VatCode;
    payment_mode?: PaymentMode;
    payment_subject?: PaymentSubject;
    /** ISO 3166-1 alpha-2 country code (e.g. "RU"). */
    country_of_origin_code?: string;
    customs_declaration_number?: string;
    excise?: string;
    product_code?: string;
    /** Unit of measure (e.g. "шт", "кг"). */
    measure?: string;
    mark_code_info?: Record<string, unknown>;
    mark_mode?: string;
    payment_subject_industry_details?: unknown[];
}

// ─── Receipt request (embedded in payments / sent standalone) ─────────────────

/**
 * Receipt data to embed in a CreatePaymentRequest or CreateRefundRequest,
 * or to send to POST /receipts directly.
 */
export interface ReceiptRequest {
    customer: ReceiptCustomer;
    items: ReceiptItem[];
    tax_system_code?: TaxSystemCode;
    /** Deprecated shorthand — prefer customer.phone. */
    phone?: string;
    /** Deprecated shorthand — prefer customer.email. */
    email?: string;
}

// ─── Receipt response (GET /receipts/{id}) ────────────────────────────────────

/** Full receipt object returned by GET /receipts/{id}. */
export interface Receipt {
    id: string;
    type: 'payment' | 'refund';
    payment_id?: string;
    refund_id?: string;
    status: 'pending' | 'succeeded' | 'canceled';
    fiscal_document_number?: string;
    fiscal_storage_number?: string;
    fiscal_attribute?: string;
    registered_at?: string;
    fiscal_provider_id?: string;
    tax_system_code?: TaxSystemCode;
    on_behalf_of?: string;
    send: boolean;
    items: ReceiptItem[];
    customer?: ReceiptCustomer;
    created_at?: string;
}

// ─── Standalone create receipt request (POST /receipts) ───────────────────────

/** Request body for POST /receipts (creating a receipt independently of a payment). */
export interface CreateReceiptRequest {
    /** Whether YooKassa should send the receipt to the fiscal operator. */
    send: boolean;
    type: 'payment' | 'refund';
    /** Required when type is 'payment'. */
    payment_id?: string;
    /** Required when type is 'refund'. */
    refund_id?: string;
    customer: ReceiptCustomer;
    items: ReceiptItem[];
    tax_system_code?: TaxSystemCode;
    on_behalf_of?: string;
}
