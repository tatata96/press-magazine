import "server-only";

import {cacheLife} from "next/cache";
import {
  CURRENT_TAG,
  loadPlanProducts,
  type PlanProductsData,
  type PlanProductsResult,
} from "./plan-products";
import {requestShopifyStorefrontGraphQL} from "./storefront-client";

export type {PlanId, PlanProduct, PlanProductsResult, PlanVariant} from "./plan-products";

// The Storefront API only returns products published to the Headless channel. The tags are
// requested too so plan-products.ts can re-check them (the `query` search index is
// eventually consistent). 10 products and 100 variants each are far above what is expected, and
// plan-products.ts refuses to choose if either page overflows.
const PLAN_PRODUCTS_QUERY = `
  query PlanProducts($query: String!) {
    products(first: 10, query: $query) {
      nodes {
        tags
        featuredImage {
          url
        }
        variants(first: 100) {
          nodes {
            id
            title
            availableForSale
            selectedOptions {
              name
              value
            }
            image {
              url
            }
            price {
              amount
              currencyCode
            }
          }
          pageInfo {
            hasNextPage
          }
        }
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`;

// Uncached: decides what may be added to a cart, so it must reflect stock right now.
export function getCurrentPlanProducts(): Promise<PlanProductsResult> {
  return loadPlanProducts(() =>
    requestShopifyStorefrontGraphQL<PlanProductsData>(PLAN_PRODUCTS_QUERY, {
      query: `tag:${CURRENT_TAG}`,
    }),
  );
}

// Cached briefly so the Subscribe page can be prerendered and a change of the `current` tag
// in Shopify shows up within minutes. Prices shown here are for display only; the cart always
// carries Shopify's own prices and totals.
export async function getPlanProducts(): Promise<PlanProductsResult> {
  "use cache";

  const result = await getCurrentPlanProducts();

  // A failure must not be pinned into the prerendered page, so it expires quickly.
  if (result.status === "ok") {
    cacheLife("minutes");
  } else {
    cacheLife("seconds");
  }

  return result;
}
