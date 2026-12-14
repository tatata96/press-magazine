import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {getPageMetadata} from "@/lib/seo";

export {default} from "../page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/2",
    absoluteTitle: true,
  });

  // The home page with the alternative (ledger) footer, under review, so it
  // stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}
