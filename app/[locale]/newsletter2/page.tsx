import type {Metadata} from "next";
import Image from "next/image";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import NewsletterForm from "../newsletter/NewsletterForm";
import styles from "./newsletter2.module.scss";

// Design exploration (alternative 3): the sign-up letter pulled out from under a pile
// of taped-down photos. Reuses the newsletter form unchanged.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return {
    ...getPageMetadata({
      title: t("metaTitle"),
      description: t("metaDescription"),
      path: "/newsletter2",
    }),
    // An unfinished alternative: keep it out of search until it replaces /newsletter.
    robots: {index: false, follow: false},
  };
}

export default async function Newsletter2Page() {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();

  return (
    <main className={styles.main}>
      <div className={styles.decor} aria-hidden="true">
        <Image
          className={styles.photoLarge}
          src="/images/newsletter/newsletter-5.jpg"
          width={2400}
          height={3272}
          alt=""
          sizes="(min-width: 900px) 24vw, 46vw"
          priority
        />
        <Image
          className={styles.photoRight}
          src="/images/newsletter/newsletter-9.jpg"
          width={2400}
          height={3272}
          alt=""
          sizes="(min-width: 900px) 14vw, 30vw"
        />
        <Image
          className={styles.photoBottom}
          src="/images/newsletter/newsletter-8.jpg"
          width={2400}
          height={3272}
          alt=""
          sizes="(min-width: 900px) 13vw, 28vw"
        />
        <span className={`${styles.tape} ${styles.tapeLarge}`} />
        <span className={`${styles.tape} ${styles.tapeRight}`} />
        <span className={`${styles.tape} ${styles.tapeBottom}`} />
      </div>
      <section className={styles.letter}>
        <h1 className={`${styles.heading} type-display`}>{t("heading")}</h1>
        <NewsletterForm countries={getCountryOptions(locale)}>
          <p className={styles.lead}>{t("lead")}</p>
        </NewsletterForm>
      </section>
    </main>
  );
}
