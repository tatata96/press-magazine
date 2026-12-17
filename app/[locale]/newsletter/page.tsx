import type {Metadata} from "next";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import NewsletterForm from "./NewsletterForm";
import NewsletterStage from "./NewsletterStage";
import styles from "./stage.module.scss";

// "Tape bands" layout: grey tape strips run edge to edge and each holds one
// part of the form.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter",
  });
}

export default async function NewsletterPage() {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();

  return (
    <NewsletterStage backdropWord={t("heading")}>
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
    </NewsletterStage>
  );
}
