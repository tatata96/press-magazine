import type {InvoiceDetails} from "./invoice-details";

// The ONLY place that decides how invoice details are stored on the Shopify order.
// UNCONFIRMED: Uyumsoft's expected field names and whether it reads order attributes at all.
// Change the keys or the mapping here once that is known; nothing else needs to move.
export const INVOICE_ATTRIBUTE_KEYS = {
  type: "invoice_type",
  companyName: "invoice_company_name",
  taxNumber: "invoice_tax_number",
  taxOffice: "invoice_tax_office",
} as const;

// An individual invoice returns only the type. Shopify's cartAttributesUpdate replaces the
// whole attribute set (verified on the dev store: omitted keys are removed, empty values are
// kept as empty attributes), so omitting the corporate keys is what clears them. This relies on
// the caller sending every attribute in one call, as proceedToCheckout does.
export function buildInvoiceAttributes(invoice: InvoiceDetails): Record<string, string> {
  if (invoice.type === "corporate") {
    return {
      [INVOICE_ATTRIBUTE_KEYS.type]: "corporate",
      [INVOICE_ATTRIBUTE_KEYS.companyName]: invoice.companyName,
      [INVOICE_ATTRIBUTE_KEYS.taxNumber]: invoice.taxNumber,
      [INVOICE_ATTRIBUTE_KEYS.taxOffice]: invoice.taxOffice,
    };
  }

  return {[INVOICE_ATTRIBUTE_KEYS.type]: "individual"};
}
