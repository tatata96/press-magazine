import type {Metadata} from "next";
import Image from "next/image";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import metallicEnvelope from "@/public/images/newsletter/metallic-envelope.webp";
import NewsControls from "./NewsControls";
import NewsletterForm from "./NewsletterForm";
import ReachMain from "./ReachMain";
import variants from "./variants.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");


  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter",
  });
}

// THROWAWAY: motion options under review, picked with ?m=3|4 (default 3).
const MOTIONS = [
  {id: "3", label: "3 · slide, drift, reach"},
  {id: "4", label: "4 · stop motion"},
] as const;

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{m?: string}>;
}) {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();
  const {m = "3"} = await searchParams;

  return (
    <ReachMain motion={m}>
      <NewsletterForm countries={getCountryOptions(locale)}>
        <h1 className={`type-title ${variants.headline} ${variants.stackHeadline}`}>{t("lead")}</h1>
      </NewsletterForm>
      <Image className={`${variants.stackEnvelope} ${variants.fromLeft}`} src={metallicEnvelope} alt="" sizes="(min-width: 900px) 30vw, 40vw" />
      <Image className={`${variants.stackEnvelope} ${variants.fromRight}`} src={metallicEnvelope} alt="" sizes="(min-width: 900px) 30vw, 40vw" />
      <NewsControls motions={MOTIONS} current={m} />
    </ReachMain>
  );
}
