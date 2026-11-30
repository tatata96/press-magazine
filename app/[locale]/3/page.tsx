import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {getPageMetadata} from "@/lib/seo";
import styles from "./text-image.module.scss";
import TextImageStudio from "./TextImageStudio";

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

// Alternative design: close to the home page, with only images, text and the newsletter link
// between the site header and footer.
export default async function TextImagePage() {
  const [metadata, home, about] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("HomeStage"),
    getTranslations("AboutPage"),
  ]);

  return (
    <main className={styles.root}>
      <TextImageStudio
        content={{
          siteName: metadata("siteName"),
          caption: home("issue"),
          text: {
            short: home("about"),
            long: about.rich("what.body", {b: (chunks) => chunks}),
          },
          linkLabel: home("newsletter"),
        }}
      />
    </main>
  );
}
