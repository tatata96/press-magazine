import { getTranslations } from "next-intl/server";
import { Link } from "../../../i18n/navigation";
import Logo from "../logo/Logo";
import LogoMark from "../logo/LogoMark";
import FooterTeam from "./FooterTeam";
import FooterTweaks from "./FooterTweaks";
import {
  inquiryEmail,
  septemberHref,
  toStrings,
} from "./footer-shared";
import styles from "./site-footer.module.scss";

// The size controls are a review tool, so they exist in development only.
const hasControls = process.env.NODE_ENV === "development";

// Standard footer, modelled on the printed sticker: one full-width dark block
// with the site details, team credits and legal links.
export default async function SiteFooter() {
  const t = await getTranslations("SiteFooter");

  const card = (
    <div className={styles.card}>
      <div className={styles.top} aria-hidden="true">
        <LogoMark className={styles.emblem} />
        <Logo className={styles.logo} />
      </div>

      <div className={styles.info}>
        <p className={`${styles.upper} type-mono`}>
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
        <p className={`${styles.upper} type-mono`}>{t("tagline")}</p>
        <p className="type-mono">
          {t("inquiries")}
          <br />
          <a href={`mailto:${inquiryEmail}`} className={styles.link}>
            {inquiryEmail}
          </a>
        </p>
        <address className={`${styles.upper} ${styles.address} type-mono`}>
          {toStrings(t.raw("address")).map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
      </div>

      <FooterTeam
        className={styles.team}
        roleClassName={styles.role}
        nameClassName={styles.name}
      />

      <div className={`${styles.bottom} ${styles.upper} type-mono`}>
        <span className={styles.legal}>
          <Link
            href="/privacy"
            className={styles.link}
            target="_blank"
            rel="noopener noreferrer"
          >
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
        <span>{t("location")}</span>
      </div>
    </div>
  );

  return (
    <footer className={styles.footer}>
      {hasControls ? <FooterTweaks>{card}</FooterTweaks> : card}
    </footer>
  );
}
