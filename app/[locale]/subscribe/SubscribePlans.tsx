"use client";

import Image from "next/image";
import {useState, useTransition} from "react";
import Button from "@/app/components/button/Button";
import CoverSheen from "@/app/components/cover/CoverSheen";
import coverStyles from "@/app/components/cover/cover.module.scss";
import {getDefaultVariant} from "@/lib/shopify/plan-products";
import {useRouter} from "../../../i18n/navigation";
import {addToCart} from "../cart/actions";
import styles from "./subscribe.module.scss";

/** One Shopify variant, formatted by the server. */
export type Cover = {
  variantId: string;
  title: string | null;
  image: string | null;
  alt: string;
  price: string;
  availableForSale: boolean;
};

export type Plan = {
  id: string;
  name: string;
  note: string;
  /** Empty when the product could not be loaded. */
  covers: Cover[];
};

type SubscribePlansProps = {
  plans: Plan[];
  specs: {id: string; label: string; value: string}[];
  copy: {
    title: string;
    titleAccent: string;
    sectionLabel: string;
    coverChoice: string;
    soldOut: string;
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

// Client component for the add-to-cart button, the cover choice and, when several plans are
// offered, the plan choice. Everything else is static copy from the server.
export default function SubscribePlans({plans, specs, copy}: SubscribePlansProps) {
  const [selectedId, setSelectedId] = useState(plans[0].id);
  const selected = plans.find((plan) => plan.id === selectedId) ?? plans[0];
  const [chosenVariantId, setChosenVariantId] = useState<string | null>(null);
  // Until the buyer picks a cover (or after switching plans), the default one is shown.
  const cover =
    selected.covers.find((item) => item.variantId === chosenVariantId) ??
    getDefaultVariant(selected.covers);
  // The cover whose picture has arrived. It stays on screen while the chosen one loads.
  const [loadedVariantId, setLoadedVariantId] = useState(cover?.variantId);
  const shownCover =
    cover?.image
      ? (selected.covers.find((item) => item.variantId === loadedVariantId && item.image) ?? cover)
      : cover;
  const pendingCover =
    cover?.image && cover.variantId !== shownCover?.variantId ? cover : null;
  const router = useRouter();
  const [isAdding, startAdding] = useTransition();
  const [hasAddError, setHasAddError] = useState(false);

  function handleAddToCart() {
    if (!cover?.availableForSale) {
      return;
    }

    const {variantId} = cover;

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
          <CoverSheen share={0.6} followSeconds={0.8} tilt={6} sway={12}>
            <figure className={`${coverStyles.cover} ${styles.cover}`}>
              {shownCover?.image ? (
                <>
                  {/* Keyed by variant, so the loaded picture is kept, not fetched again. */}
                  <Image
                    key={shownCover.variantId}
                    src={shownCover.image}
                    alt={shownCover.alt}
                    width={960}
                    height={1358}
                    sizes="(min-width: 900px) 480px, 80vw"
                    priority
                  />
                  {pendingCover?.image ? (
                    <Image
                      key={pendingCover.variantId}
                      src={pendingCover.image}
                      alt={pendingCover.alt}
                      width={960}
                      height={1358}
                      sizes="(min-width: 900px) 480px, 80vw"
                      // It may be off screen on phones, where a lazy image would never load.
                      loading="eager"
                      className={styles.pendingCover}
                      onLoad={() => setLoadedVariantId(pendingCover.variantId)}
                      // A failed picture still replaces the old one, which would be the wrong cover.
                      onError={() => setLoadedVariantId(pendingCover.variantId)}
                    />
                  ) : null}
                </>
              ) : (
                <figcaption className={`type-mono ${styles.coverPlaceholder}`}>
                  {copy.coverPlaceholder}
                </figcaption>
              )}
            </figure>
          </CoverSheen>
        </div>

        {/* With a single variant there is nothing to choose between. */}
        {selected.covers.length > 1 ? (
          <fieldset className={styles.covers}>
            <legend className={`type-mono ${styles.coversLegend}`}>{copy.coverChoice}</legend>
            <div className={styles.thumbnails}>
              {selected.covers.map((item) => (
                <label
                  key={item.variantId}
                  className={`type-mono ${styles.thumbnail}${item.availableForSale ? "" : ` ${styles.soldOut}`}`}
                >
                  <input
                    type="radio"
                    name="cover"
                    value={item.variantId}
                    checked={item.variantId === cover?.variantId}
                    onChange={() => {
                      setChosenVariantId(item.variantId);
                      setHasAddError(false);
                    }}
                    className={styles.visuallyHidden}
                  />
                  {item.image ? (
                    // Decorative: the label's text names the cover.
                    <Image
                      src={item.image}
                      alt=""
                      width={144}
                      height={204}
                      sizes="72px"
                      className={styles.thumbnailImage}
                    />
                  ) : (
                    <span className={styles.thumbnailImage} aria-hidden="true" />
                  )}
                  <span className={styles.thumbnailName}>{item.title}</span>
                  {item.availableForSale ? null : <span>{copy.soldOut}</span>}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>

      <section className={styles.details} aria-labelledby="subscribe-heading">
        <div className={styles.titleRow}>
          <h1 id="subscribe-heading" className={styles.heading}>
            {copy.title} <em>{copy.titleAccent}</em>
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
            {cover?.price ?? copy.priceUnavailable}
          </span>
          {cover ? (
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
            disabled={!cover?.availableForSale}
            onClick={handleAddToCart}
          >
            {cover?.availableForSale ? copy.cta : copy.unavailable}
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
