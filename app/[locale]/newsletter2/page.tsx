import type {Metadata} from "next";
import Image from "next/image";
import type {ReactNode} from "react";
import {Suspense} from "react";
import {getLocale, getTranslations} from "next-intl/server";
import {getCountryOptions} from "@/app/api/newsletter/countries";
import {getPageMetadata} from "@/lib/seo";
import metallicEnvelope from "@/public/images/newsletter/metallic-envelope.webp";
import NewsControls from "../newsletter/NewsControls";
import NewsletterForm from "../newsletter/NewsletterForm";
import ReachMain from "../newsletter/ReachMain";
import variants from "../newsletter/variants.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterPage");


  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/newsletter2",
  });
}

// THROWAWAY: motion options under review, picked with ?m=3|4 (default 3).
const MOTIONS = [
  {id: "3", label: "3 · slide, drift, reach"},
  {id: "4", label: "4 · stop motion"},
] as const;

const DEFAULT_MOTION = "3";

// Reading searchParams is request-time data, so it lives behind Suspense. The
// fallback renders the same page with the default motion and stays prerendered.
async function MotionShell({
  searchParams,
  children,
}: {
  searchParams: Promise<{m?: string}>;
  children: ReactNode;
}) {
  const {m = DEFAULT_MOTION} = await searchParams;

  return (
    <ReachMain motion={m}>
      {children}
      <NewsControls motions={MOTIONS} current={m} />
    </ReachMain>
  );
}

export default async function NewsletterMotionPage({
  searchParams,
}: {
  searchParams: Promise<{m?: string}>;
}) {
  const t = await getTranslations("NewsletterPage");
  const locale = await getLocale();

  const content = (
    <>
      <NewsletterForm countries={getCountryOptions(locale)}>
        <h1 className={`type-title ${variants.headline} ${variants.stackHeadline}`}>{t("lead")}</h1>
      </NewsletterForm>
      <Image className={`${variants.stackEnvelope} ${variants.fromLeft}`} src={metallicEnvelope} alt="" sizes="(min-width: 900px) 30vw, 40vw" />
      <Image className={`${variants.stackEnvelope} ${variants.fromRight}`} src={metallicEnvelope} alt="" sizes="(min-width: 900px) 30vw, 40vw" />
    </>
  );

  return (
    <Suspense
      fallback={
        <ReachMain motion={DEFAULT_MOTION}>
          {content}
          <NewsControls motions={MOTIONS} current={DEFAULT_MOTION} />
        </ReachMain>
      }
    >
      <MotionShell searchParams={searchParams}>{content}</MotionShell>
    </Suspense>
  );
}
