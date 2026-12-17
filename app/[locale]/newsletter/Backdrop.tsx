import Image from "next/image";
import styles from "./backdrop.module.scss";

// Decorative full-page photo behind the form, so it is hidden from assistive tech.
export default function Backdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <Image
        className={styles.fullPhoto}
        src="/images/newsletter/newsletter-9.jpg"
        alt=""
        fill
        sizes="100vw"
        style={{objectPosition: "50% 55%"}}
      />
    </div>
  );
}
