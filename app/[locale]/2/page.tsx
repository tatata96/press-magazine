import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import LanguageSwitch from "@/app/components/header/LanguageSwitch";
import {SELLER} from "@/lib/legal/agreement-config";
import {getPageMetadata} from "@/lib/seo";
import poster from "./poster.module.scss";
import PosterStudio from "./PosterStudio";
import styles from "./studio.module.scss";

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

// Alternative design: the site menu as large stretched words, in layouts that can be mixed
// with a draggable cover, drawn marks and photos. The site header and footer are hidden
// here (see the poster stylesheet).
export default async function PosterPage() {
  const [metadata, header, home, footer] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("SiteFooter"),
  ]);

  return (
    <div className={`${poster.page} ${styles.root}`}>
      <PosterStudio
        content={{
          siteName: metadata("siteName"),
          issue: home("issue"),
          statement: home("about"),
          navigationLabel: header("navigationLabel"),
          logoAlt: header("logoAlt"),
          menu: {
            about: header("about"),
            newsletter: header("newsletter"),
            shop: header("subscribe"),
            account: header("account"),
          },
          email: SELLER.email,
          privacy: footer("privacy"),
          shippingAndReturns: footer("shippingAndReturns"),
        }}
        languageSwitch={<LanguageSwitch label={header("languageLabel")} />}
      />
    </div>
  );
}
