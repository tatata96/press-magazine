import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import type {ReactNode} from "react";
import {getPageMetadata} from "@/lib/seo";
import Logo from "@/app/components/logo/Logo";
import AboutMap from "./AboutMap";
import AboutStage from "./AboutStage";
import {followLinks} from "@/lib/social-links";
import Team from "@/app/components/team/Team";
import styles from "./about.module.scss";

function toStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

const bold = (chunks: ReactNode) => <strong>{chunks}</strong>;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AboutPage");

  // The hero line is the page's existing summary, reused as the description.
  return getPageMetadata({
    title: t("title"),
    description: t("hero.description"),
    path: "/about",
  });
}

export default async function AboutPage() {
  const t = await getTranslations("AboutPage");

  return (
    <main className={styles.main}>
      <AboutStage>
        <section className={`${styles.hero} ${styles.section}`}>
          <p className={`type-mono ${styles.upperCase} ${styles.heroTagline}`}>
            {toStrings(t.raw("hero.tagline")).map((line) => (
              <span key={line} className={styles.block}>
                {line}
              </span>
            ))}
          </p>
          <h1 className={styles.logo} aria-label="Press">
            <Logo className={styles.logoImage} />
          </h1>
          <p className={`type-mono ${styles.upperCase} ${styles.heroIssue}`}>
            {t("hero.issue")}
          </p>
          <p className={`${styles.heroText}`}>{t("hero.description")}</p>
        </section>

        <section className={styles.section} aria-labelledby="what-heading">
          <h2 id="what-heading" className={styles.heading}>
            {t("what.heading")}
          </h2>
          <div className={styles.copy}>
            <p>{t.rich("what.body", {b: bold})}</p>
          </div>
          <div className={`${styles.section} ${styles.pair} ${styles.nested}`}>
            <div className={styles.pairItem}>
              <h2 className={styles.heading}>{t("where.heading")}</h2>
              <div className={styles.copy}>
                {toStrings(t.raw("where.paragraphs")).map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </div>
            <div className={styles.pairItem}>
              <h2 className={styles.heading}>{t("when.heading")}</h2>
              <div className={styles.copy}>
                <p>{t("when.body")}</p>
              </div>
            </div>
          </div>
        </section>
      </AboutStage>

      <AboutMap />

      <section className={styles.section} aria-labelledby="how-heading">
        <div className={styles.column}>
          <h2 id="how-heading" className={styles.heading}>
            {t("how.heading")}
          </h2>
          <div className={styles.copy}>
            <p className={styles.lead}>
              <strong>{t("how.lead")}</strong>
            </p>
            <p>{t("how.body")}</p>
          </div>
        </div>
        <div className={styles.copy}>
          {toStrings(t.raw("how.notes")).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="why-heading">
        <div className={styles.column}>
          <h2 id="why-heading" className={styles.heading}>
            {t("why.heading")}
          </h2>
          <div className={styles.copy}>
            <p className={styles.lead}>
              <strong>{t("why.lead")}</strong>
            </p>
            <p>{t("why.body")}</p>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="who-heading">
        <div className={styles.column}>
          <h2 id="who-heading" className={styles.heading}>
            {t("who.heading")}
          </h2>
          <div className={styles.copy}>
            {toStrings(t.raw("who.paragraphs")).map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <Team className={styles.team} />
        <div className={styles.follow}>
          <p>{t("who.followLabel")}</p>
          {followLinks.map(({label, href}) => (
            <a
              key={label}
              href={href}
              className={styles.followLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
