"use client";

import Image from "next/image";
import {useState, useTransition} from "react";
import LoadingScreen from "@/app/components/loading-screen/LoadingScreen";
import type {Cart} from "@/lib/shopify/cart";
import {formatMoney} from "@/lib/shopify/money";
import {removeFromCart, updateCartLine, type CartActionResult} from "./actions";
import styles from "./cart.module.scss";

type CartLinesProps = {
  cart: Cart;
  locale: string;
  /** The review step shows the order without quantity controls. */
  readOnly?: boolean;
  copy: {
    itemsLabel: string;
    quantity: string;
    decrease: string;
    increase: string;
    remove: string;
    updating: string;
    subtotal: string;
    updateError: string;
  };
};

// Client component for the interactive parts only. Quantities and totals shown are
// always the ones Shopify returned; nothing is calculated in the browser.
export default function CartLines({cart, locale, readOnly = false, copy}: CartLinesProps) {
  const [isPending, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);

  function runAction(action: () => Promise<CartActionResult>) {
    setHasError(false);
    startTransition(async () => {
      const result = await action();

      setHasError(!result.ok);
    });
  }

  return (
    <div aria-busy={isPending}>
      {isPending ? <LoadingScreen label={copy.updating} subtle /> : null}
      <ul className={styles.lines} aria-label={copy.itemsLabel}>
        {cart.lines.map((line) => {
          // Two covers share a product title, so controls name the cover too.
          const lineName = line.variantTitle
            ? `${line.productTitle}, ${line.variantTitle}`
            : line.productTitle;

          return (
          <li key={line.id} className={`${styles.line}${readOnly ? ` ${styles.lineReadOnly}` : ""}`}>
            <div className={styles.lineInfo}>
              {line.imageUrl ? (
                // Decorative: the cover is named next to it.
                <Image
                  src={line.imageUrl}
                  alt=""
                  width={112}
                  height={158}
                  sizes="56px"
                  className={styles.lineImage}
                />
              ) : null}
              <div className={styles.lineText}>
                <p className={styles.lineTitle}>{line.productTitle}</p>
                {line.variantTitle ? (
                  <p className={`type-mono ${styles.unitPrice}`}>{line.variantTitle}</p>
                ) : null}
                <p className={`type-mono ${styles.unitPrice}`}>
                  {formatMoney(line.unitPrice, locale)}
                  {readOnly ? ` × ${line.quantity}` : ""}
                </p>
              </div>
            </div>

            {readOnly ? null : (
            <div
              role="group"
              aria-label={`${copy.quantity}: ${lineName}`}
              className={styles.quantity}
            >
              <button
                type="button"
                className={styles.stepper}
                aria-label={`${copy.decrease}: ${lineName}`}
                disabled={isPending || line.quantity <= 1}
                onClick={() =>
                  runAction(() => updateCartLine(line.id, line.quantity - 1))
                }
              >
                −
              </button>
              <span className={`type-mono ${styles.quantityValue}`}>
                {line.quantity}
              </span>
              <button
                type="button"
                className={styles.stepper}
                aria-label={`${copy.increase}: ${lineName}`}
                disabled={isPending}
                onClick={() =>
                  runAction(() => updateCartLine(line.id, line.quantity + 1))
                }
              >
                +
              </button>
            </div>
            )}

            <p className={styles.lineTotal}>
              {formatMoney(line.totalPrice, locale)}
            </p>

            {readOnly ? null : (
            <button
              type="button"
              className={`type-mono ${styles.remove}`}
              disabled={isPending}
              onClick={() => runAction(() => removeFromCart(line.id))}
            >
              {copy.remove}
              <span className={styles.visuallyHidden}>
                : {lineName}
              </span>
            </button>
            )}
          </li>
          );
        })}
      </ul>

      <div className={styles.summary}>
        <p className={`type-mono ${styles.subtotalLabel}`}>{copy.subtotal}</p>
        <p className={styles.subtotal}>{formatMoney(cart.subtotal, locale)}</p>
      </div>

      <p role="status" className={`type-mono ${styles.status}`}>
        {isPending ? copy.updating : ""}
      </p>
      {hasError ? (
        <p role="alert" className={styles.message}>
          {copy.updateError}
        </p>
      ) : null}
    </div>
  );
}
