import type {Metadata} from "next";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import NewsletterArt from "./NewsletterArt";
import NewsletterForm from "./NewsletterForm";
import styles from "./newsletter.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter",
  });
}

export default async function NewsletterPage() {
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
        <NewsletterArt />
        <p className={`${styles.free} type-mono`}>
          <span className={styles.squares} aria-hidden="true" />
          {t("free")}
        </p>
      </div>
    </main>
  );
}
