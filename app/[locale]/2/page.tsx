import type {Metadata} from "next";
import Image from "next/image";
import {getTranslations} from "next-intl/server";
import LanguageSwitch from "@/app/components/header/LanguageSwitch";
import {Link} from "@/i18n/navigation";
import {SELLER} from "@/lib/legal/agreement-config";
import {getPageMetadata} from "@/lib/seo";
import DraggableCover from "./DraggableCover";
import styles from "./poster.module.scss";
import StretchedWord from "./StretchedWord";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/2",
    absoluteTitle: true,
  });

  // An alternative home page design under review, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

// Alternative design: the site menu as full-width type, with the cover pasted over it.
// The site header and footer are hidden here (see the module stylesheet).
export default async function PosterPage() {
  const [metadata, header, home, cover, footer] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("Cover"),
    getTranslations("SiteFooter"),
  ]);

  const rows = [
    {label: header("newsletter"), href: "/newsletter"},
    {label: header("subscribe"), href: "/subscribe"},
    {label: header("account"), href: "/account"},
  ];

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        {/* The brand name keeps English capitals, so Turkish does not dot its "i". */}
        <h1 className={styles.barText} lang="en">
          {metadata("siteName")}
        </h1>
        <p className={styles.barText}>{home("issue")}</p>
        <LanguageSwitch label={header("languageLabel")} />
      </header>

      <main className={styles.composition}>
        <nav
          className={styles.navigation}
          aria-label={header("navigationLabel")}
        >
          <Link href="/about" className={styles.row}>
            <StretchedWord>{header("about")}</StretchedWord>
          </Link>

          <p
            className={`${styles.bar} ${styles.barText} ${styles.statementBar}`}
          >
            {home("about")}
          </p>

          <ul className={styles.rows}>
            {rows.map(({label, href}) => (
              <li key={href}>
                <Link href={href} className={styles.row}>
                  <StretchedWord>{label}</StretchedWord>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Lies over the type like a pasted print and can be dragged out of the way. */}
        <DraggableCover>
          <Image
            src="/images/newsletter/newsletter-11.jpg"
            alt={cover("alt")}
            width={2599}
            height={3544}
            sizes="(min-width: 768px) 24vw, 34vw"
            priority
          />
        </DraggableCover>
      </main>

      <footer className={`${styles.bar} ${styles.footer}`}>
        <a href={`mailto:${SELLER.email}`} lang="en">
          {SELLER.email}
        </a>
        <Link href="/privacy">{footer("privacy")}</Link>
        <Link href="/shipping-and-returns">{footer("shippingAndReturns")}</Link>
      </footer>
    </div>
  );
}
