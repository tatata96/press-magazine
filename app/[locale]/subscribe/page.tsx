import type {Metadata} from "next";
import {getLocale, getTranslations} from "next-intl/server";
import {formatMoney} from "@/lib/shopify/money";
import {OFFERED_PLAN_IDS} from "@/lib/shopify/plan-products";
import {getPlanProducts} from "@/lib/shopify/products";
import {getPageMetadata} from "@/lib/seo";
import SubscribePlans, {type Plan} from "./SubscribePlans";

// Message keys under SubscribePage.plans hold the editorial copy. Prices, variants and
// availability and imagery always come from Shopify (see lib/shopify/products.ts).
const SPEC_IDS = ["pages", "languages"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SubscribePage");

  return getPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/subscribe",
  });
}

export default async function SubscribePage() {
  const t = await getTranslations("SubscribePage");
  const locale = await getLocale();
  const result = await getPlanProducts();
  const plans: Plan[] = OFFERED_PLAN_IDS.map((id) => {
    const product = result.status === "ok" ? result.products[id] : null;

    return {
      id,
      name: t(`plans.${id}.name`),
      note: t(`plans.${id}.note`),
      covers: (product?.variants ?? []).map((variant) => ({
        variantId: variant.variantId,
        title: variant.title,
        image: variant.imageUrl,
        alt: variant.title ? t("coverAltNamed", {cover: variant.title}) : t("coverAlt"),
        price: formatMoney(variant.price, locale),
        availableForSale: variant.availableForSale,
      })),
    };
  });

  return (
    <SubscribePlans
      plans={plans}
      specs={SPEC_IDS.map((id) => ({
        id,
        label: t(`specs.${id}.label`),
        value: t(`specs.${id}.value`),
      }))}
      copy={{
        title: t("title"),
        titleAccent: t("titleAccent"),
        sectionLabel: t("sectionLabel"),
        coverChoice: t("coverChoice"),
        soldOut: t("soldOut"),
        coverPlaceholder: t("coverPlaceholder"),
        priceNote: t("priceNote"),
        planChoice: t("planChoice"),
        cta: t("cta"),
        adding: t("adding"),
        priceUnavailable: t("priceUnavailable"),
        unavailable: t("unavailable"),
        addError: t("addError"),
      }}
    />
  );
}
