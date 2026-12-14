// The two legal documents shown in the checkout consent modals. Each key is also the
// message namespace under "LegalDocuments".
export const legalDocuments = {
  distanceSalesAgreement: {},
  preInformation: {},
} as const;

export type LegalDocumentKey = keyof typeof legalDocuments;
