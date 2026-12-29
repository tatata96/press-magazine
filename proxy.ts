import createMiddleware from "next-intl/middleware";
import {NextResponse, type NextRequest} from "next/server";
import {hasLocale} from "next-intl";
import {redirectTo} from "@/app/api/auth/auth-redirects";
import {getLoginPath, getRefreshPath} from "@/lib/customer-account/links";
import {getSessionStateFromRequest} from "@/lib/customer-account/session";
import {routing} from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

// Account pages need a signed-in customer. Deciding here, before anything renders, means a
// signed-out visitor goes straight to sign-in instead of seeing the account page shell first,
// and an expired session is renewed with a plain redirect rather than one issued mid-stream.
function getAccountRedirect(request: NextRequest): NextResponse | null {
  const [, locale, section] = request.nextUrl.pathname.split("/");

  if (!hasLocale(routing.locales, locale) || section !== "account") {
    return null;
  }

  const {pathname, search} = request.nextUrl;
  const options = {locale, returnTo: `${pathname.slice(locale.length + 1)}${search}`};
  const session = getSessionStateFromRequest(request);

  if (session.status === "signed_out") {
    return redirectTo(request, getLoginPath(options));
  }

  return session.status === "expired" ? redirectTo(request, getRefreshPath(options)) : null;
}

export default function proxy(request: NextRequest) {
  return getAccountRedirect(request) ?? handleI18nRouting(request);
}

// Matchers must be static literals (no shared constants), so the locales are spelled out here;
// keep them in step with routing.
// The account guard must not run for link prefetches: following its redirect would call
// /api/auth/login (replacing a sign-in in progress) or /api/auth/refresh (renewing the session,
// which may rotate the refresh token) just because a link was visible or hovered. Prefetches of
// account pages therefore skip the proxy; the page's own guard still protects the real request.
export const config = {
  matcher: [
    // Everything except Next.js internals, files with an extension, account pages, and the
    // standalone reader, which has no language prefix.
    {source: "/((?!api|_next|reader(?:/|$)|(?:en|tr)/account(?:/|$)|.*\\..*).*)"},
    {
      source: "/:locale(en|tr)/account/:path*",
      missing: [
        {type: "header", key: "next-router-prefetch"},
        {type: "header", key: "purpose", value: "prefetch"},
      ],
    },
  ],
};
