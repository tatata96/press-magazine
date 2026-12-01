import styles from "../legal-document.module.scss";
import privacy from "./privacy.module.scss";

// Privacy Policy, English. Keep in step with the Turkish text; do not reword without approval.
export default function PrivacyPolicyEn() {
  return (
    <div className={privacy.sections}>
      <p className={privacy.updated}>Last Updated: December 1, 2026</p>

      <section>
        <h2 className={styles.sectionHeading}>1. Data Controller</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            We process personal data under Turkish Personal Data Protection Law No. 6698 (KVKK) and other applicable laws. The data controller is:
          </p>
          <ul className={styles.details}>
            <li><span className={privacy.lead}>Legal Name:</span> SEPTEMBER İLETİŞİM LİMİTED ŞİRKETİ</li>
            <li><span className={privacy.lead}>Address:</span> Etiler Mahallesi, Bade Sokak, No: 1, Beşiktaş, Istanbul, Türkiye</li>
            <li><span className={privacy.lead}>Tax Identification Number:</span> 7610578558</li>
            <li><span className={privacy.lead}>Email:</span> hello@septembercompany.com</li>
            <li><span className={privacy.lead}>Website:</span> www.pressmagazine.com.tr</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>2. What We Collect and How</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            We collect data electronically, by automated means, when you use our website or contact us:
          </p>
          <ul className={styles.bullets}>
            <li><span className={privacy.lead}>Newsletter:</span> Email address and, optionally, first and last name, year of birth, and country.</li>
            <li><span className={privacy.lead}>Account and orders:</span> Name, email, phone, shipping and billing addresses, purchases, order and payment details, and, optionally, year of birth.</li>
            <li><span className={privacy.lead}>Technical data:</span> IP address, browser and device details, connection records, and security logs.</li>
            <li><span className={privacy.lead}>Communications:</span> What you share in questions, requests, and complaints.</li>
          </ul>
          <p className={styles.paragraph}>
            Payments are processed through secure payment platforms. We do not store your full card number or security code (CVV).
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>3. Why We Use Your Data and Legal Grounds</h2>
        <div className={styles.document}>
          <ul className={styles.bullets}>
            <li><span className={privacy.lead}>Orders and deliveries:</span> Managing accounts and orders, payment, delivery, necessary contact, and support. Legal ground: establishing or performing a contract (KVKK Article 5/2(c)).</li>
            <li><span className={privacy.lead}>Legal obligations:</span> Invoicing, accounting, and legal compliance. Legal ground: legal obligations (Article 5/2(ç)).</li>
            <li><span className={privacy.lead}>Questions and complaints:</span> Responding to you. Legal ground, depending on the case: performing a contract, or establishing, exercising, or protecting a legal right.</li>
            <li><span className={privacy.lead}>Newsletter:</span> Managing your subscription and, as you permit, emailing news about issues, content, and announcements. Where required, marketing is based on your explicit consent and permission for commercial electronic messages.</li>
            <li><span className={privacy.lead}>Website security and operation:</span> Preventing misuse, resolving technical issues, and keeping services working. Where the conditions are met, security processing is based on our legitimate interests (Article 5/2(f)).</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>4. Sharing and International Transfers</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            We share data lawfully and only as necessary with:
          </p>
          <ul className={styles.bullets}>
            <li>E-commerce, newsletter, and hosting providers, to run the website and manage orders and subscriptions.</li>
            <li>Payment service providers, to process payments.</li>
            <li>Shipping companies, to deliver printed magazines.</li>
            <li>Accounting and other authorized service providers, for invoicing and legal compliance.</li>
            <li>Authorized public authorities, where legally required.</li>
          </ul>
          <p className={styles.paragraph}>
            Some technology services are provided from outside Türkiye, so data may be processed or transferred abroad, in accordance with KVKK Article 9 and applicable safeguards.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>5. Cookies</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            We use essential cookies for the shopping cart and sign-in; they expire within 30 days of being set. Our checkout and payment providers may use additional cookies to operate and secure their services.
          </p>
          <p className={styles.paragraph}>
            Where required, we will obtain your consent before using non-essential analytics or marketing cookies. You can delete or block cookies in your browser, but the cart or sign-in may then stop working.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>6. Retention and Security</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            We keep data only as long as necessary or legally required. Order and invoice records are kept for statutory periods. Newsletter data may be kept while your subscription and valid purposes continue; unsubscribing stops marketing emails, but legally required records may be retained. Once retention periods end and no legal ground remains, data is deleted, destroyed, or anonymized.
          </p>
          <p className={styles.paragraph}>
            We take appropriate technical and organizational measures, including secure connections, against unauthorized access, loss, and misuse. No internet transmission is completely risk-free.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>7. Your Rights and Contact</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Under Article 11 of the KVKK, you have the right to:
          </p>
          <ul className={styles.bullets}>
            <li>Learn whether your data is processed and request information about it.</li>
            <li>Learn the purpose and whether data is used accordingly.</li>
            <li>Know the third parties in Türkiye or abroad who received it.</li>
            <li>Request correction of incomplete or inaccurate data, and deletion or destruction where legal conditions are met.</li>
            <li>Have those third parties notified of these actions.</li>
            <li>Object to an adverse result arising solely from automated analysis.</li>
            <li>Claim compensation for damage caused by unlawful processing.</li>
          </ul>
          <p className={styles.paragraph}>
            For questions or to exercise your rights, contact us at the address above or <strong>hello@septembercompany.com</strong>, using the legally prescribed application methods.
          </p>
          <p className={styles.paragraph}>
            We may update this policy; the latest version is on our website.
          </p>
        </div>
      </section>
    </div>
  );
}
