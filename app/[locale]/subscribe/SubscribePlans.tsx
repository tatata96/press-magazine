"use client";

import Image from "next/image";
import {useState, useTransition} from "react";
import Button from "@/app/components/button/Button";
import CoverSheen from "@/app/components/cover/CoverSheen";
import coverStyles from "@/app/components/cover/cover.module.scss";
import {useRouter} from "../../../i18n/navigation";
import {addToCart} from "../cart/actions";
import styles from "./subscribe.module.scss";

export type Plan = {
  id: string;
  image: string | null;
  name: string;
  title: string;
  titleAccent: string;
  price: string | null;
  /** Shopify variant to add to the cart; null when unavailable or not loaded. */
  variantId: string | null;
  note: string;
};

type SubscribePlansProps = {
  plans: Plan[];
  specs: {id: string; label: string; value: string}[];
  copy: {
    sectionLabel: string;
    coverAlt: string;
    coverPlaceholder: string;
    priceNote: string;
    planChoice: string;
    cta: string;
    adding: string;
    priceUnavailable: string;
    unavailable: string;
    addError: string;
  };
};

// Client component for the add-to-cart button and, when several plans are offered,
// the plan choice. Everything else is static copy from the server.
export default function SubscribePlans({plans, specs, copy}: SubscribePlansProps) {
  const [selectedId, setSelectedId] = useState(plans[0].id);
  const selected = plans.find((plan) => plan.id === selectedId) ?? plans[0];
  const router = useRouter();
  const [isAdding, startAdding] = useTransition();
  const [hasAddError, setHasAddError] = useState(false);

  function handleAddToCart() {
    if (!selected.variantId) {
      return;
    }

    const {variantId} = selected;

    setHasAddError(false);
    startAdding(async () => {
      const result = await addToCart(variantId);

      if (result.ok) {
        router.push("/cart");
      } else {
        setHasAddError(true);
      }
    });
  }

  return (
    <main className={styles.main}>
      <div className={styles.showcase}>
        <div className={styles.coverStage}>
          <CoverSheen share={0.6} followSeconds={0.8}>
            <figure className={`${coverStyles.cover} ${styles.cover}`}>
              {selected.image ? (
                <Image
                  key={selected.id}
                  src={selected.image}
                  alt={copy.coverAlt}
                  width={960}
                  height={1358}
                  sizes="(min-width: 900px) 480px, 80vw"
                  priority
                />
              ) : (
                <figcaption className={`type-mono ${styles.coverPlaceholder}`}>
                  {copy.coverPlaceholder}
                </figcaption>
              )}
            </figure>
          </CoverSheen>
        </div>
      </div>

      <section className={styles.details} aria-labelledby="subscribe-heading">
        <div className={styles.titleRow}>
          <h1 id="subscribe-heading" className={styles.heading}>
            {selected.title} <em>{selected.titleAccent}</em>
          </h1>
          <p className={`type-mono ${styles.sectionLabel}`}>
            <span aria-hidden="true">(01)&ensp;</span>
            {copy.sectionLabel}
          </p>
        </div>

        {/* With a single plan there is nothing to choose between. */}
        {plans.length > 1 ? (
          <fieldset className={styles.choices}>
            <legend className={styles.visuallyHidden}>{copy.planChoice}</legend>
            {plans.map((plan) => (
              <label key={plan.id} className={`type-mono ${styles.choice}`}>
                <input
                  type="radio"
                  name="plan"
                  value={plan.id}
                  checked={plan.id === selected.id}
                  onChange={() => setSelectedId(plan.id)}
                />
                {plan.name}
              </label>
            ))}
          </fieldset>
        ) : null}

        <p className={styles.priceRow}>
          <span className={styles.price}>
            {selected.price ?? copy.priceUnavailable}
          </span>
          {selected.price ? (
            <span className={`type-mono ${styles.priceNote}`}>
              {copy.priceNote}
            </span>
          ) : null}
        </p>

        <div className={styles.purchase}>
          <Button
            className={styles.cta}
            loading={isAdding}
            loadingLabel={copy.adding}
            disabled={!selected.variantId}
            onClick={handleAddToCart}
          >
            {selected.variantId ? copy.cta : copy.unavailable}
          </Button>
          {hasAddError ? (
            <p role="alert" className={styles.addError}>
              {copy.addError}
            </p>
          ) : null}
          <p className={`type-mono ${styles.note}`}>{selected.note}</p>
        </div>

        <dl className={`type-mono ${styles.specs}`}>
          {specs.map((spec) => (
            <div key={spec.id} className={styles.spec}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
