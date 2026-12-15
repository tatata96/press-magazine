"use client";

import {useTranslations} from "next-intl";
import TextField from "@/app/components/text-field/TextField";
import type {FormErrors} from "./buyer-details";
import type {CorporateInvoiceField, InvoiceDetails} from "./invoice-details";
import styles from "./buyer-details.module.scss";

type InvoiceSectionProps = {
  type: "individual" | "corporate";
  onTypeChange: (type: "individual" | "corporate") => void;
  /** What was saved before, so coming back from the review step keeps what was typed. */
  defaults: InvoiceDetails;
  errors: FormErrors;
};

// Individual or corporate invoice. The corporate fields are part of the checkout's single
// form and are only rendered, so only rendered values are ever read or sent.
export default function InvoiceSection({type, onTypeChange, defaults, errors}: InvoiceSectionProps) {
  const t = useTranslations("BuyerDetails");

  const saved = defaults.type === "corporate" ? defaults : {companyName: "", taxNumber: "", taxOffice: "", isEInvoiceTaxpayer: null};

  function errorText(field: Exclude<CorporateInvoiceField, "eInvoiceTaxpayer">): string | undefined {
    const code = errors[field];

    if (!code) {
      return undefined;
    }

    return t(code === "required" ? "required" : field === "taxNumber" ? "taxNumberInvalid" : "invalid");
  }

  return (
    <section className={styles.group} aria-labelledby="invoice-heading">
      <div className={styles.sectionHeader}>
        <h2 id="invoice-heading" className={`type-mono ${styles.legend}`}>
          {t("invoiceHeading")}
        </h2>
      </div>
      <div className={styles.choices} role="radiogroup" aria-labelledby="invoice-heading">
        {(["individual", "corporate"] as const).map((option) => (
          <label key={option} className={styles.choice}>
            <input
              type="radio"
              name="invoiceType"
              value={option}
              checked={type === option}
              onChange={() => onTypeChange(option)}
              className={styles.radio}
            />
            <span className={styles.choiceText}>
              {option === "individual" ? t("invoiceIndividual") : t("invoiceCorporate")}
            </span>
          </label>
        ))}
      </div>
      {type === "corporate" ? (
        <div className={styles.addForm}>
          <TextField
            name="companyName"
            label={t("companyName")}
            autoComplete="organization"
            defaultValue={saved.companyName}
            required
            error={errorText("companyName")}
          />
          <div className={styles.row}>
            <TextField
              name="taxNumber"
              label={t("taxNumber")}
              inputMode="numeric"
              defaultValue={saved.taxNumber}
              autoComplete="off"
              required
              error={errorText("taxNumber")}
            />
            <TextField
              name="taxOffice"
              label={t("taxOffice")}
              autoComplete="off"
              defaultValue={saved.taxOffice}
              required
              error={errorText("taxOffice")}
            />
          </div>
          <fieldset className={styles.fieldset} aria-describedby={errors.eInvoiceTaxpayer ? "e-invoice-error" : undefined}>
            <legend className={styles.fieldsetLegend}>
              {t("eInvoiceTaxpayer")}
              <span aria-hidden="true"> *</span>
            </legend>
            <div className={styles.inlineChoices}>
              {(["yes", "no"] as const).map((answer) => (
                <label key={answer} className={styles.checkLabel}>
                  <input
                    type="radio"
                    name="eInvoiceTaxpayer"
                    value={answer}
                    required
                    defaultChecked={saved.isEInvoiceTaxpayer === (answer === "yes")}
                    className={styles.checkbox}
                  />
                  <span>{t(answer)}</span>
                </label>
              ))}
            </div>
            {errors.eInvoiceTaxpayer ? (
              <p id="e-invoice-error" role="alert" className={styles.message}>
                {t("required")}
              </p>
            ) : null}
          </fieldset>
          <p className={styles.helper}>{t("companyAddressNote")}</p>
        </div>
      ) : null}
    </section>
  );
}
