import Image from "next/image";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import styles from "./fallback.module.scss";

// Shown for an address that does not exist: the envelope, linking back to the home page.
export default async function NotFound() {
  const metadata = await getTranslations("Metadata");

  return (
    <main className={styles.main}>
      <Link href="/">
        <Image
          className={styles.envelope}
          src="/images/metalic-envelope.png"
          alt={metadata("siteName")}
          width={2660}
          height={3815}
          sizes="(min-width: 768px) 360px, 60vw"
        />
      </Link>
    </main>
  );
}
