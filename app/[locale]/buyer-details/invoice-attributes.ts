import type {PostalAddress} from "./buyer-details";
import type {InvoiceDetails} from "./invoice-details";

// The ONLY place that decides how invoice details are stored on the Shopify order.
// UNCONFIRMED: Uyumsoft's expected field names and whether it reads order attributes at all.
// Change the keys or the mapping here once that is known; nothing else needs to move.
export const INVOICE_ATTRIBUTE_KEYS = {
  type: "invoice_type",
  companyName: "invoice_company_name",
  taxNumber: "invoice_tax_number",
  taxOffice: "invoice_tax_office",
  companyAddress: "invoice_company_address",
  eInvoiceTaxpayer: "invoice_e_invoice_taxpayer",
} as const;

// One line, locale-independent (ISO country code), as a provisional format for the company address.
function formatCompanyAddress(address: PostalAddress): string {
  return [address.address1, address.address2, `${address.zip} ${address.city}`.trim(), address.countryCode]
    .filter(Boolean)
    .join(", ");
}

// An individual invoice returns only the type. Shopify's cartAttributesUpdate replaces the
// whole attribute set (verified on the dev store: omitted keys are removed, empty values are
// kept as empty attributes), so omitting the corporate keys is what clears them. This relies on
// the caller sending every attribute in one call, as proceedToCheckout does.
// `companyAddress` is the buyer's billing address, read on the server from their account.
export function buildInvoiceAttributes(
  invoice: InvoiceDetails,
  companyAddress: PostalAddress,
): Record<string, string> {
  if (invoice.type === "corporate") {
    return {
      [INVOICE_ATTRIBUTE_KEYS.type]: "corporate",
      [INVOICE_ATTRIBUTE_KEYS.companyName]: invoice.companyName,
      [INVOICE_ATTRIBUTE_KEYS.taxNumber]: invoice.taxNumber,
      [INVOICE_ATTRIBUTE_KEYS.taxOffice]: invoice.taxOffice,
      [INVOICE_ATTRIBUTE_KEYS.companyAddress]: formatCompanyAddress(companyAddress),
      [INVOICE_ATTRIBUTE_KEYS.eInvoiceTaxpayer]: invoice.isEInvoiceTaxpayer ? "yes" : "no",
    };
  }

  return {[INVOICE_ATTRIBUTE_KEYS.type]: "individual"};
}
