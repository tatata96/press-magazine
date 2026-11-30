import type {Metadata} from "next";
import Image from "next/image";
import {getTranslations} from "next-intl/server";
import Envelope from "@/app/components/envelope/Envelope";
import LanguageSwitch from "@/app/components/header/LanguageSwitch";
import {Link} from "@/i18n/navigation";
import {SELLER} from "@/lib/legal/agreement-config";
import {getPageMetadata} from "@/lib/seo";
import poster from "../2/poster.module.scss";
import StretchedWord from "../2/StretchedWord";
import styles from "./grid.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/3",
    absoluteTitle: true,
  });

  // An alternative home page design under review, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

// Alternative design: a black-and-white grid with the logotype, the emblem, a drawn
// envelope, a photo and menu words that fill their cells.
export default async function GridPage() {
  const [metadata, header, home, footer] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("SiteFooter"),
  ]);

  const links = [
    {id: "about", label: header("about"), href: "/about", isDark: true},
    {
      id: "newsletter",
      label: header("newsletter"),
      href: "/newsletter",
      isDark: false,
    },
    {id: "shop", label: header("subscribe"), href: "/subscribe", isDark: true},
    {id: "account", label: header("account"), href: "/account", isDark: false},
  ];

  return (
    <div className={poster.page}>
      <header className={poster.bar}>
        <h1 className={poster.barText} lang="en">
          {metadata("siteName")}
        </h1>
        <p className={poster.barText}>{home("issue")}</p>
        <LanguageSwitch label={header("languageLabel")} />
      </header>

      <main className={styles.grid}>
        <nav className={styles.menu} aria-label={header("navigationLabel")}>
          {links.map(({id, label, href, isDark}) => (
            <Link
              key={id}
              href={href}
              className={`${poster.row} ${styles.cell} ${isDark ? styles.dark : styles.light} ${styles[id]}`}
            >
              <StretchedWord>{label}</StretchedWord>
            </Link>
          ))}
        </nav>

        {/* The emblem and logotype share one area; the logotype fills what the emblem leaves. */}
        <div className={styles.marks}>
          <div
            className={styles.logo}
            role="img"
            aria-label={header("logoAlt")}
          >
            {/* The footer's round emblem, loaded eagerly because it is above the fold here. */}
            <Image
              src="/images/logo.svg"
              alt=""
              width={110}
              height={114}
              loading="eager"
            />
          </div>

          <div className={styles.wordmark}>
            {/* A copy of the logotype that stretches to its box, as the menu words do. */}
            <Image
              src="/images/logo-text-stretch.svg"
              alt=""
              width={1223}
              height={513}
              loading="eager"
            />
          </div>
        </div>

        <div className={styles.photo}>
          <Image
            src="/images/newsletter/newsletter-10.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            loading="eager"
          />
        </div>

        <div className={styles.envelope}>
          <Envelope />
        </div>
      </main>

      <footer className={`${poster.bar} ${poster.footer}`}>
        <p className={poster.barText}>{home("about")}</p>
        <a href={`mailto:${SELLER.email}`} lang="en">
          {SELLER.email}
        </a>
        <Link href="/privacy">{footer("privacy")}</Link>
        <Link href="/shipping-and-returns">{footer("shippingAndReturns")}</Link>
      </footer>
    </div>
  );
}
