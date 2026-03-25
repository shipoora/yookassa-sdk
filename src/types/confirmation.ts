/**
 * Payment confirmation types.
 *
 * Two shapes exist for each confirmation type:
 *  - Response objects (`Confirmation*`) — returned by the API, include `confirmation_url` etc.
 *  - Request objects (`ConfirmationRequest`) — sent by the caller to specify the desired flow.
 */

// ─── Response types ────────────────────────────────────────────────────────────

export interface ConfirmationRedirect {
    type: 'redirect';
    /** URL where the user should be redirected after completing payment. */
    return_url?: string;
    /** The YooKassa-generated URL to redirect the user to for payment. */
    confirmation_url: string;
    /** When true, user cannot choose a different payment method in the YooKassa UI. */
    enforce?: boolean;
}

export interface ConfirmationEmbedded {
    type: 'embedded';
    /** Token for the YooKassa Checkout Widget (embedded iframe flow). */
    confirmation_token: string;
}

export interface ConfirmationQr {
    type: 'qr';
    /** QR code data string (to be rendered as a QR code image). */
    confirmation_data: string;
}

export interface ConfirmationExternal {
    type: 'external';
}

export interface ConfirmationMobileApplication {
    type: 'mobile_application';
    confirmation_url: string;
}

/** Discriminated union of all confirmation response objects. */
export type Confirmation =
    | ConfirmationRedirect
    | ConfirmationEmbedded
    | ConfirmationQr
    | ConfirmationExternal
    | ConfirmationMobileApplication;

// ─── Request types ─────────────────────────────────────────────────────────────

/** UI language for the YooKassa payment page. */
export type ConfirmationLocale = 'ru_RU' | 'en_US';

/** Sent inside CreatePaymentRequest to specify the desired confirmation flow. */
export type ConfirmationRequest =
    | {
          type: 'redirect';
          /** URL to redirect back to after payment completes or fails. */
          return_url: string;
          /** Force the user to pay with the chosen method (no method switching). */
          enforce?: boolean;
          locale?: ConfirmationLocale;
      }
    | {
          type: 'embedded';
          locale?: ConfirmationLocale;
      }
    | {
          type: 'external';
          locale?: ConfirmationLocale;
      }
    | {
          type: 'qr';
          locale?: ConfirmationLocale;
      }
    | {
          type: 'mobile_application';
          return_url: string;
      };
