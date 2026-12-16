import {getTrimmedString} from "@/app/utils/string";
import type {FormErrors} from "./buyer-details";

// Who the invoice is made out to. Only the buyer's choice travels from the browser; the server
// parses it again before it is saved. The company address is deliberately not part of this:
// it is the billing address, which the server reads from the customer's Shopify account.
export type InvoiceDetails =
  | {type: "individual"}
  | {
      type: "corporate";
      companyName: string;
      taxNumber: string;
      taxOffice: string;
      isEInvoiceTaxpayer: boolean;
    };

export const INDIVIDUAL_INVOICE: InvoiceDetails = {type: "individual"};

export type CorporateInvoiceField = "companyName" | "taxNumber" | "taxOffice" | "eInvoiceTaxpayer";

const MAX_COMPANY_NAME_LENGTH = 200;
const MAX_TAX_OFFICE_LENGTH = 100;
// ASSUMPTION (unconfirmed with Uyumsoft): a Turkish tax number is 10 digits (VKN) or 11 digits
// (TCKN, for sole proprietors). Only the shape is checked, not the checksum.
const TAX_NUMBER_PATTERN = /^[0-9]{10,11}$/;

// Spaces are formatting, not part of the number.
export function normalizeTaxNumber(value: string): string {
  return value.replace(/\s/g, "");
}

// Shared by the browser form and the server, so both apply the same rules.
// `isEInvoiceTaxpayer` is null until the buyer picks Yes or No; there is no default.
export function validateCorporateInvoice(values: {
  companyName: string;
  taxNumber: string;
  taxOffice: string;
  isEInvoiceTaxpayer: boolean | null;
}): FormErrors {
  const errors: FormErrors = {};
  const companyName = values.companyName.trim();
  const taxOffice = values.taxOffice.trim();
  const taxNumber = normalizeTaxNumber(values.taxNumber);

  if (!companyName) {
    errors.companyName = "required";
  } else if (companyName.length > MAX_COMPANY_NAME_LENGTH) {
    errors.companyName = "invalid";
  }

  if (typeof values.isEInvoiceTaxpayer !== "boolean") {
    errors.eInvoiceTaxpayer = "required";
  }

  if (!taxNumber) {
    errors.taxNumber = "required";
  } else if (!TAX_NUMBER_PATTERN.test(taxNumber)) {
    errors.taxNumber = "invalid";
  }

  if (!taxOffice) {
    errors.taxOffice = "required";
  } else if (taxOffice.length > MAX_TAX_OFFICE_LENGTH) {
    errors.taxOffice = "invalid";
  }

  return errors;
}

// Parses untrusted input (a form submission or a stored cookie). Anything that is not a valid invoice choice is null.
// Corporate fields on an individual invoice are dropped, never carried along.
export function parseInvoiceDetails(input: unknown): InvoiceDetails | null {
  if (typeof input !== "object" || input === null) {
    return null;
  }

  const candidate = input as Partial<Record<"type" | "companyName" | "taxNumber" | "taxOffice" | "isEInvoiceTaxpayer", unknown>>;

  if (candidate.type === "individual") {
    return INDIVIDUAL_INVOICE;
  }

  if (candidate.type !== "corporate") {
    return null;
  }

  const values = {
    companyName: getTrimmedString(candidate.companyName),
    taxNumber: normalizeTaxNumber(getTrimmedString(candidate.taxNumber)),
    taxOffice: getTrimmedString(candidate.taxOffice),
  };
  const isEInvoiceTaxpayer = typeof candidate.isEInvoiceTaxpayer === "boolean" ? candidate.isEInvoiceTaxpayer : null;

  // A stored invoice from before this field existed fails here and must be chosen again.
  return isEInvoiceTaxpayer === null || Object.keys(validateCorporateInvoice({...values, isEInvoiceTaxpayer})).length > 0
    ? null
    : {type: "corporate", ...values, isEInvoiceTaxpayer};
}
