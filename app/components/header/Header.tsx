import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "../../../i18n/navigation";
import LanguageSwitch from "./LanguageSwitch";
import Navigation from "./Navigation";
import styles from "./header.module.scss";

export default async function Header() {
  const t = await getTranslations("Header");

  const navigationItems = [
    { label: t("about"), href: "/about" },
    { label: t("newsletter"), href: "/newsletter" },
    { label: t("subscribe"), href: "/subscribe" },
    // Always shown: the page itself sends signed-out visitors to sign in, so the header
    // needs no session read and every page stays prerenderable. Not prefetched: the request
    // can end in a sign-in or session-refresh redirect, which only a real click should start.
    { label: t("account"), href: "/account", prefetch: false as const },
  ];

  return (
    <header className={styles.header}>
      <LanguageSwitch label={t("languageLabel")} />

      <Link href="/" className={styles.logo}>
        <Image
          className={styles.logoText}
          src="/images/logo-text.svg"
          alt={t("logoAlt")}
          width={1223}
          height={513}
          priority
        />
        <Image
          className={styles.logoMark}
          src="/images/logo.svg"
          alt={t("logoAlt")}
          width={110}
          height={114}
          priority
        />
      </Link>

      <Navigation
        items={navigationItems}
        labels={{
          navigation: t("navigationLabel"),
          openMenu: t("openMenu"),
          closeMenu: t("closeMenu"),
        }}
      />
    </header>
  );
}
