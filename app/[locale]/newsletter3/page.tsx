import type {Metadata} from "next";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import NewsletterForm from "../newsletter/NewsletterForm";
import Newsletter3Stage from "./Newsletter3Stage";
import styles from "./newsletter3.module.scss";

// Design exploration (alternative 2, "Tape bands"): grey tape strips run edge to
// edge and each holds one part of the form. Reuses the newsletter form unchanged.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return {
    ...getPageMetadata({
      title: t("metaTitle"),
      description: t("metaDescription"),
      path: "/newsletter3",
    }),
    // An unfinished alternative: keep it out of search until it replaces /newsletter.
    robots: {index: false, follow: false},
  };
}

export default async function Newsletter3Page() {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();

  return (
    <Newsletter3Stage backdropWord={t("heading")}>
      <section className={styles.stack}>
        <div className={styles.headBand}>
          <h1 className={`${styles.heading} type-display`}>
            <span className={styles.headingText}>{t("heading")}</span>
            <span className={styles.headingLogo} aria-hidden="true" />
          </h1>
          <p className={styles.lead}>{t("lead")}</p>
        </div>
        <NewsletterForm countries={getCountryOptions(locale)} />
      </section>
    </Newsletter3Stage>
  );
}
