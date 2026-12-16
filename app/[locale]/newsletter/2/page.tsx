import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {getPageMetadata} from "@/lib/seo";
import ArtWords from "../ArtWords";
import NewsletterCover from "../NewsletterCover";
import GlitchArt from "./GlitchArt";
import GlitchStudio from "./GlitchStudio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");
  const metadata = await getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter/2",
  });

  // An alternative newsletter design under review, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

export default function GlitchNewsletterPage() {
  return (
    <GlitchStudio>
      <NewsletterCover
        art={
          <GlitchArt>
            <ArtWords />
          </GlitchArt>
        }
      />
    </GlitchStudio>
  );
}
