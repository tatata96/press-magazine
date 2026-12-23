import { getTranslations } from "next-intl/server";
import { Link } from "../../../i18n/navigation";
import Logo from "../logo/Logo";
import LogoMark from "../logo/LogoMark";
import FooterTeam from "./FooterTeam";
import {
  inquiryEmail,
  instagramHandle,
  septemberHref,
  toStrings,
} from "./footer-shared";
import styles from "./site-footer.module.scss";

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
        {/* The tagline is English in every locale. lang="en" keeps uppercase from turning "Fashion" into "FASHİON" on Turkish pages. */}
        <p lang="en" className={`${styles.upper} type-mono`}>
          {t("tagline")}
        </p>
        <p className="type-mono">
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
          <a
            href={`https://www.instagram.com/${instagramHandle.slice(1)}/`}
            className={`${styles.link} ${styles.social}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <span className={styles.legalLinks}>
            <Link
              href="/privacy"
              className={styles.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("privacy")}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/shipping-and-returns"
              className={styles.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("shippingAndReturns")}
            </Link>
          </span>
        </span>
        <span>{t("location")}</span>
      </div>
    </div>
  );

  return <footer className={styles.footer}>{card}</footer>;
}
