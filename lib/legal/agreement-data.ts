import "server-only";

import type {Locale} from "next-intl";
import {getLocale, getTranslations} from "next-intl/server";
import {
  BUSINESS_TERMS,
  SELLER,
  type BusinessTermField,
  type SellerField,
} from "./agreement-config";

// Every value the Distance Sales Agreement text fills in, already formatted for display.
export type AgreementData = {
  seller: Record<SellerField, string>;
  buyer: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    shippingAddress: string;
    billingAddress: string;
  };
  /** One entry per cart line. */
  products: {
    name: string;
    type: string;
    quantity: string;
    unitPrice: string;
    totalPrice: string;
  }[];
  order: {
    subtotal: string;
    discount: string;
    taxAmount: string;
    shippingCost: string;
    total: string;
    currency: string;
    paymentMethod: string;
    date: string;
  };
  agreementDate: string;
  /** Whether the documents include the clauses about digital (PDF) publications. */
  includesDigitalContent: boolean;
};

// The Pre-Contractual Information Form shows the same data plus the business terms.
export type PreInformationData = AgreementData & {
  terms: Record<BusinessTermField, string>;
};

// Seller details come from one place. A missing value shows a visible marker, never a guess.
export async function getSellerValues(locale?: Locale): Promise<AgreementData["seller"]> {
  const t = await getTranslations({locale: locale ?? await getLocale(), namespace: "Agreement"});
  const value = (field: SellerField) =>
    SELLER[field] ?? t("placeholderValue", {name: `seller.${field}`});

  return {
    legalName: value("legalName"),
    address: value("address"),
    taxNumber: value("taxNumber"),
    phone: value("phone"),
    email: value("email"),
    supportEmail: value("supportEmail"),
  };
}

// Business terms come from one place. A missing value shows a visible marker, never a guess.
export async function getBusinessTermValues(locale?: Locale): Promise<PreInformationData["terms"]> {
  const resolvedLocale = locale ?? await getLocale();
  const t = await getTranslations({locale: resolvedLocale, namespace: "Agreement"});
  const value = (field: BusinessTermField) =>
    BUSINESS_TERMS[field]?.[resolvedLocale] ??
    t("placeholderValue", {name: `terms.${field}`});

  return {
    physicalDeliveryTime: value("physicalDeliveryTime"),
    returnCarrier: value("returnCarrier"),
    digitalAccess: value("digitalAccess"),
    digitalProtection: value("digitalProtection"),
  };
}
