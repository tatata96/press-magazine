import type {ReactNode} from "react";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import NewsletterForm from "./NewsletterForm";
import styles from "./newsletter.module.scss";

type Props = {
  // The animation behind the card; it takes the .art style.
  art: ReactNode;
};

// The newsletter page's layout, shared by its versions.
export default async function NewsletterCover({art}: Props) {
  const [t, locale] = await Promise.all([
    getTranslations("NewsletterPage"),
    getLocale(),
  ]);

  return (
    <main className={styles.main}>
      <div className={styles.poster}>
        <h1 className={styles.lead}>{t("lead")}</h1>
        <div className={styles.signupColumn}>
          <section className={styles.signup} aria-label={t("signupTitle")}>
            <NewsletterForm countries={getCountryOptions(locale)} />
          </section>
        </div>
        {art}
        <p className={`${styles.free} type-mono`}>
          <span className={styles.squares} aria-hidden="true" />
          {t("free")}
        </p>
      </div>
    </main>
  );
}
