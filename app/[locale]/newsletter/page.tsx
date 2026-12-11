import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {getPageMetadata} from "@/lib/seo";
import ArtWords from "./ArtWords";
import NewsletterArt from "./NewsletterArt";
import NewsletterCover from "./NewsletterCover";
import NewsletterStudio from "./NewsletterStudio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");

  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter",
  });
}

export default function NewsletterPage() {
  return (
    <NewsletterStudio>
      <NewsletterCover
        art={
          <NewsletterArt>
            <ArtWords />
          </NewsletterArt>
        }
      />
    </NewsletterStudio>
  );
}
