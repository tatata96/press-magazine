import { getTranslations } from "next-intl/server";
import { Link } from "../../../i18n/navigation";
import { instagramHref } from "../../../lib/social-links";
import Logo from "../logo/Logo";
import LogoMark from "../logo/LogoMark";
import FooterTeam from "./FooterTeam";
import LedgerTweaks from "./LedgerTweaks";
import {
  inquiryEmail,
  septemberHref,
  siteUrlLabel,
  toStrings,
} from "./footer-shared";
import styles from "./ledger-footer.module.scss";

// The size controls are a review tool, so they exist in development only.
const hasControls = process.env.NODE_ENV === "development";

// Alternative footer: light, in labelled rows like a printed colophon, with
// a modest wordmark above the legal links.
export default async function LedgerFooter() {
  const t = await getTranslations("SiteFooter");

  // Shown in the extra row below, or at the right of the contact row when the
  // review panel turns the extra row off.
  const logo = (
    <>
      <Logo className={styles.wordmarkLogo} />
      <LogoMark className={styles.emblem} />
    </>
  );

  const content = (
    <div className={styles.page}>
      <section className={styles.row} aria-labelledby="ledger-about">
        <h2 id="ledger-about" className={`${styles.label} type-mono`}>
          {t("sectionAbout")}
        </h2>
        <div className={styles.body}>
          <p className="type-mono">
            {t.rich("byline", {
              link: (chunks) => (
                <a
                  href={septemberHref}
                  className={styles.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p className="type-mono">{t("tagline")}</p>
          <p className="type-mono">{t("location")}</p>
          <p className="type-mono">
            <a
              href={instagramHref}
              className={styles.link}
              lang="en"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          </p>
        </div>
      </section>

      <section className={styles.row} aria-labelledby="ledger-team">
        <h2 id="ledger-team" className={`${styles.label} type-mono`}>
          {t("sectionTeam")}
        </h2>
        <FooterTeam
          className={`${styles.body} ${styles.team}`}
          roleClassName={styles.role}
          nameClassName={styles.name}
        />
      </section>

      <section className={styles.row} aria-labelledby="ledger-contact">
        <h2 id="ledger-contact" className={`${styles.label} type-mono`}>
          {t("sectionContact")}
        </h2>
        <div className={styles.body}>
          <p className="type-mono">
            {t("inquiries")}
            <br />
            <a href={`mailto:${inquiryEmail}`} className={styles.link}>
              {inquiryEmail}
            </a>
          </p>
          <address className={`${styles.address} type-mono`}>
            {toStrings(t.raw("address")).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <div className={styles.contactLogo} aria-hidden="true">
            {logo}
          </div>
        </div>
      </section>

      <div className={styles.wordmark} aria-hidden="true">
        {logo}
      </div>

      <div className={`${styles.legal} type-mono`}>
        <span className={styles.legalLinks}>
          <Link href="/privacy" className={styles.link} target="_blank" rel="noopener noreferrer">
            {t("privacy")}
          </Link>
          <Link
            href="/shipping-and-returns"
            className={styles.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("shippingAndReturns")}
          </Link>
        </span>
        <span>{siteUrlLabel}</span>
      </div>
    </div>
  );

  return (
    <footer className={styles.footer}>
      {hasControls ? <LedgerTweaks>{content}</LedgerTweaks> : content}
    </footer>
  );
}
