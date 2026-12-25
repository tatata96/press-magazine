import type {Money} from "./money";

// Which issue is on sale is managed in Shopify Admin with product tags, not in code:
// the issue currently for sale carries `current`, and the format is `digital` or `print`.
// Old issues keep their `digital`/`print` tag but lose `current`.
export const CURRENT_TAG = "current";
export const PLAN_TAGS = {digital: "digital", print: "print"} as const;

export type PlanId = keyof typeof PLAN_TAGS;

// The plans the storefront offers for sale, in display order. The digital edition is
// temporarily withdrawn: everything that supports it stays, and adding "digital" here offers
// it again (see README, "Digital edition").
export const OFFERED_PLAN_IDS: readonly PlanId[] = ["print"];

export type PlanVariant = {
  variantId: string;
  /** What tells this variant apart (the cover name); null for a single default variant. */
  title: string | null;
  selectedOptions: {name: string; value: string}[];
  price: Money;
  availableForSale: boolean;
  /** Shopify answers with the product's featured image when the variant has none of its own. */
  imageUrl: string | null;
};

export type PlanProduct = {
  /** Product's featured image in Shopify; null until one is uploaded. */
  imageUrl: string | null;
  /** At least one, in the order set in Shopify. */
  variants: PlanVariant[];
};

export type PlanProductsResult =
  | {status: "ok"; products: Record<PlanId, PlanProduct | null>}
  | {status: "error"};

export type PlanProductNode = {
  tags: string[];
  featuredImage: {url: string} | null;
  variants: {
    nodes: {
      id: string;
      title: string;
      selectedOptions: {name: string; value: string}[];
      availableForSale: boolean;
      image: {url: string} | null;
      price: Money;
    }[];
    pageInfo: {hasNextPage: boolean};
  };
};

export type PlanProductsData = {
  products: {
    nodes: PlanProductNode[];
    pageInfo: {hasNextPage: boolean};
  };
};

// Shopify compares tags case-insensitively.
function hasTag(tags: string[], tag: string): boolean {
  return tags.some((candidate) => candidate.toLowerCase() === tag);
}

/** The plan a product belongs to, from its tags; null when it is not (clearly) one. */
export function planIdFromTags(tags: string[]): PlanId | null {
  const matches = (Object.keys(PLAN_TAGS) as PlanId[]).filter((id) =>
    hasTag(tags, PLAN_TAGS[id]),
  );

  return matches.length === 1 ? matches[0] : null;
}

// Shopify names the only variant of a product without options "Default Title".
export function getVariantTitle(title: string | null | undefined): string | null {
  return title && title !== "Default Title" ? title : null;
}

function toPlanProduct(node: PlanProductNode): PlanProduct | null {
  if (node.variants.pageInfo.hasNextPage) {
    throw new Error("A current product has more variants than one page can show.");
  }

  if (node.variants.nodes.length === 0) {
    return null;
  }

  const imageUrl = node.featuredImage?.url ?? null;

  return {
    imageUrl,
    variants: node.variants.nodes.map((variant) => ({
      variantId: variant.id,
      title: getVariantTitle(variant.title),
      selectedOptions: variant.selectedOptions,
      price: variant.price,
      availableForSale: variant.availableForSale,
      imageUrl: variant.image?.url ?? imageUrl,
    })),
  };
}

/** The variant selected before the buyer chooses: the first one in stock, else the first. */
export function getDefaultVariant<Variant extends {availableForSale: boolean}>(
  variants: Variant[],
): Variant | undefined {
  return variants.find((variant) => variant.availableForSale) ?? variants[0];
}

/** The picture of the current print issue's default cover; null when there is none to show. */
export function getPrintCoverImageUrl(result: PlanProductsResult): string | null {
  const product = result.status === "ok" ? result.products.print : null;

  return getDefaultVariant(product?.variants ?? [])?.imageUrl ?? null;
}

/** The variant behind an id, only if it belongs to an offered product and is in stock. */
export function findPurchasableVariant(
  products: Record<PlanId, PlanProduct | null>,
  offeredPlanIds: readonly PlanId[],
  variantId: string,
): PlanVariant | null {
  const variant = offeredPlanIds
    .flatMap((planId) => products[planId]?.variants ?? [])
    .find((candidate) => candidate.variantId === variantId);

  return variant?.availableForSale ? variant : null;
}

// Picks the one current product per plan. Shopify's `tag:` search can lag behind Admin, so
// the tags on each returned product are checked again. A plan with no match, or with
// several, gets null: guessing could sell the wrong issue.
export function selectPlanProducts(data: PlanProductsData): PlanProductsResult {
  // Shopify's search returned more than one page, so we cannot see every match.
  if (data.products.pageInfo.hasNextPage) {
    throw new Error("More current products than one page can show.");
  }

  const current = data.products.nodes.filter((node) =>
    hasTag(node.tags, CURRENT_TAG),
  );
  const products: Record<PlanId, PlanProduct | null> = {
    digital: null,
    print: null,
  };

  for (const id of Object.keys(PLAN_TAGS) as PlanId[]) {
    const matches = current.filter((node) => hasTag(node.tags, PLAN_TAGS[id]));

    if (matches.length > 1) {
      console.error(
        `Ambiguous current "${id}" product: ${matches.length} products carry the "${CURRENT_TAG}" tag.`,
      );
    } else if (matches.length === 1) {
      products[id] = toPlanProduct(matches[0]);
    }
  }

  return {status: "ok", products};
}

// Runs the request and selection, turning any failure into a safe error result.
export async function loadPlanProducts(
  request: () => Promise<PlanProductsData>,
): Promise<PlanProductsResult> {
  try {
    return selectPlanProducts(await request());
  } catch (error) {
    console.error(
      "Could not load plan products:",
      error instanceof Error ? error.message : "unknown error",
    );

    return {status: "error"};
  }
}
