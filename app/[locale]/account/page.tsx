import {Suspense} from "react";
import {getLocale, getTranslations} from "next-intl/server";
import LoadingScreen from "@/app/components/loading-screen/LoadingScreen";
import {RequestTimeoutError} from "@/lib/http/fetch-with-timeout";
import {getCustomer} from "@/lib/customer-account/customer";
import {loadAsCustomer} from "@/lib/customer-account/guard";
import {ShopifyError} from "@/lib/shopify/admin-client";
import {getCustomerBirthYear} from "@/lib/shopify/admin-customer";
import ProfileForm from "./ProfileForm";
import styles from "./account.module.scss";

async function ProfileContent() {
  const t = await getTranslations("Account");
  const locale = await getLocale();
  const customer = await loadAsCustomer({locale, returnTo: "/account"}, getCustomer);

  if (!customer) {
    return <p role="alert" className={styles.message}>{t("loadError")}</p>;
  }

  // Optional extra, so the form does not wait for it: the field fills in when the read finishes.
  // A failed or slow read leaves it empty rather than blocking the profile.
  const birthYear = getCustomerBirthYear(customer.id).catch((error: unknown) => {
    console.error(
      "Could not load the birth year:",
      error instanceof ShopifyError || error instanceof RequestTimeoutError
        ? error.message
        : "unexpected error",
    );

    return "";
  });

  return (
    <div className={styles.section}>
      <ProfileForm
        firstName={customer.firstName}
        lastName={customer.lastName}
        phone={customer.phone ?? ""}
        email={customer.email ?? ""}
        birthYear={birthYear}
      />
    </div>
  );
}

export default async function AccountPage() {
  const t = await getTranslations("Account");

  return (
    <Suspense fallback={<LoadingScreen label={t("loading")} />}>
      <ProfileContent />
    </Suspense>
  );
}
