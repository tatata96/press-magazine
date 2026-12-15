import "server-only";

import {cookies} from "next/headers";
import {parseInvoiceDetails, type InvoiceDetails} from "@/app/[locale]/buyer-details/invoice-details";
import {getHttpOnlyCookieOptions} from "./cookie-options";
import {openJson, sealJson} from "./seal";

const INVOICE_COOKIE_NAME = "press_invoice";
// Reuses the customer-session key: no new secret to deploy. `purpose` keeps the two
// ciphertexts from being swapped for each other.
const SECRET_NAME = "CUSTOMER_SESSION_SECRET";
// Only has to outlast the two checkout steps.
const INVOICE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 2;

// The payload names the cart it was saved for. A cookie from an earlier order (the cart is
// replaced after checkout) or from a tampered or expired cookie reads back as null, and callers
// must treat null as "the buyer has not chosen yet", never as an individual invoice.
type StoredInvoice = {cartReference: string; invoice: InvoiceDetails};

// Shopify cart id without its secret key, the same reference the consent attributes use.
function toCartReference(cartId: string): string {
  return cartId.split("?")[0];
}

// Invoice details hold a company's tax data, so they stay in an encrypted httpOnly cookie
// instead of the URL or browser state, and the server reads them back itself.
export async function readInvoiceDetails(cartId: string | undefined): Promise<InvoiceDetails | null> {
  const raw = (await cookies()).get(INVOICE_COOKIE_NAME)?.value;

  if (!cartId || !raw) {
    return null;
  }

  const stored = openJson(raw, {secretName: SECRET_NAME, purpose: INVOICE_COOKIE_NAME}) as Partial<StoredInvoice> | null;

  if (typeof stored !== "object" || stored === null || stored.cartReference !== toCartReference(cartId)) {
    return null;
  }

  return parseInvoiceDetails(stored.invoice);
}

// Cookies can only be written from a Server Action or Route Handler.
export async function writeInvoiceDetails(cartId: string, invoice: InvoiceDetails): Promise<void> {
  const stored: StoredInvoice = {cartReference: toCartReference(cartId), invoice};

  (await cookies()).set(
    INVOICE_COOKIE_NAME,
    sealJson(stored, {secretName: SECRET_NAME, purpose: INVOICE_COOKIE_NAME}),
    getHttpOnlyCookieOptions({
      maxAgeSeconds: INVOICE_COOKIE_MAX_AGE_SECONDS,
      secure: process.env.NODE_ENV === "production",
    }),
  );
}
