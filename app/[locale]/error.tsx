"use client";

import Image from "next/image";
import {useTranslations} from "next-intl";
import styles from "./fallback.module.scss";

// Shown in place of a page that failed to render. The envelope is the cover, so the
// visitor still lands on something recognisable.
// The message and button reuse existing strings; dedicated copy is still to be written.
export default function Error({reset}: {error: Error; reset: () => void}) {
  const metadata = useTranslations("Metadata");
  const form = useTranslations("NewsletterForm");
  const signIn = useTranslations("SignInFailed");

  return (
    <main className={styles.main}>
      <Image
        className={styles.envelope}
        src="/images/metalic-envelope.png"
        alt={metadata("siteName")}
        width={2660}
        height={3815}
        sizes="(min-width: 768px) 360px, 60vw"
      />
      <p role="alert" className={styles.message}>
        {form("error")}
      </p>
      <button type="button" className={styles.action} onClick={reset}>
        {signIn("retry")}
      </button>
    </main>
  );
}
