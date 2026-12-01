/* eslint-disable react/no-unescaped-entities -- legal text with apostrophes */
import styles from "../legal-document.module.scss";
import privacy from "./privacy.module.scss";

// Gizlilik Politikası, Turkish. Keep in step with the English text; do not reword without approval.
export default function PrivacyPolicyTr() {
  return (
    <div className={privacy.sections}>
      <p className={privacy.updated}>Son Güncelleme: 1 Aralık 2026</p>

      <section>
        <h2 className={styles.sectionHeading}>1. Veri Sorumlusu</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Kişisel verileri 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve ilgili mevzuat kapsamında işliyoruz. Veri sorumlusu:
          </p>
          <ul className={styles.details}>
            <li><span className={privacy.lead}>Ticari Unvan:</span> SEPTEMBER İLETİŞİM LİMİTED ŞİRKETİ</li>
            <li><span className={privacy.lead}>Adres:</span> Etiler Mahallesi, Bade Sokak, No: 1, Beşiktaş / İstanbul, Türkiye</li>
            <li><span className={privacy.lead}>Vergi Kimlik Numarası:</span> 7610578558</li>
            <li><span className={privacy.lead}>E-posta:</span> hello@septembercompany.com</li>
            <li><span className={privacy.lead}>İnternet Sitesi:</span> www.pressmagazine.com.tr</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>2. Hangi Verileri, Nasıl Topluyoruz?</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Sitemizi kullandığınızda veya bizimle iletişime geçtiğinizde verileri elektronik ortamda, otomatik yollarla topluyoruz:
          </p>
          <ul className={styles.bullets}>
            <li><span className={privacy.lead}>Newsletter:</span> E-posta adresi ile isteğe bağlı olarak ad ve soyad, doğum yılı ve ülke.</li>
            <li><span className={privacy.lead}>Hesap ve siparişler:</span> Ad, soyad, e-posta, telefon, teslimat ve fatura adresleri, satın alımlar, sipariş ve ödeme bilgileri ile isteğe bağlı olarak doğum yılı.</li>
            <li><span className={privacy.lead}>Teknik veriler:</span> IP adresi, tarayıcı ve cihaz bilgileri, bağlantı ve güvenlik kayıtları.</li>
            <li><span className={privacy.lead}>İletişim:</span> Soru, talep ve şikâyetlerinizde paylaştığınız bilgiler.</li>
          </ul>
          <p className={styles.paragraph}>
            Ödemeler güvenli ödeme altyapıları üzerinden yapılır. Kart numaranızın tamamını ve güvenlik kodunu (CVV) saklamıyoruz.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>3. İşleme Amaçları ve Hukuki Sebepler</h2>
        <div className={styles.document}>
          <ul className={styles.bullets}>
            <li><span className={privacy.lead}>Sipariş ve teslimat:</span> Hesap ve sipariş yönetimi, ödeme, teslimat, gerekli iletişim ve destek. Hukuki sebep: sözleşmenin kurulması veya ifası (KVKK m. 5/2-c).</li>
            <li><span className={privacy.lead}>Yasal yükümlülükler:</span> Faturalandırma, muhasebe ve yasal uyum. Hukuki sebep: hukuki yükümlülüklerimiz (m. 5/2-ç).</li>
            <li><span className={privacy.lead}>Soru ve şikâyetler:</span> Size yanıt vermek. Koşullara göre hukuki sebep: sözleşmenin ifası veya bir hakkın tesisi, kullanılması ya da korunması.</li>
            <li><span className={privacy.lead}>Newsletter:</span> Aboneliğinizi yönetmek ve izniniz kapsamında yeni sayılar, içerikler ve duyurular hakkında e-posta göndermek. Gerekli olduğu durumlarda pazarlama iletişimleri açık rızanıza ve ticari elektronik ileti izninize dayanır.</li>
            <li><span className={privacy.lead}>Site güvenliği ve işleyişi:</span> Kötüye kullanımı önlemek, teknik sorunları çözmek ve hizmetlerin çalışmasını sağlamak. İlgili koşulların sağlanması halinde güvenlik amaçlı işlemler meşru menfaatimize dayanır (m. 5/2-f).</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>4. Veri Paylaşımı ve Yurt Dışına Aktarım</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Verileriniz mevzuata uygun olarak ve yalnızca gerekli olduğu ölçüde şu alıcılarla paylaşılır:
          </p>
          <ul className={styles.bullets}>
            <li>Sitenin çalışması, sipariş ve abonelik yönetimi için e-ticaret, newsletter ve barındırma sağlayıcıları.</li>
            <li>Ödemelerin gerçekleştirilmesi için ödeme hizmeti sağlayıcıları.</li>
            <li>Basılı dergilerin teslimi için kargo şirketleri.</li>
            <li>Faturalandırma ve yasal uyum için muhasebe ve diğer yetkili hizmet sağlayıcıları.</li>
            <li>Kanunen gerekli durumlarda yetkili kamu kurumları.</li>
          </ul>
          <p className={styles.paragraph}>
            Bazı teknoloji hizmetleri yurt dışından sunulduğu için veriler, KVKK'nın 9. maddesi ve uygulanabilir güvenceler çerçevesinde yurt dışında işlenebilir veya yurt dışına aktarılabilir.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>5. Çerezler</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Alışveriş sepeti ve oturum açma için zorunlu çerezler kullanıyoruz; süreleri oluşturulmalarından itibaren en geç 30 günde dolar. Ödeme sayfası ve ödeme hizmeti sağlayıcıları, hizmetlerinin çalışması ve güvenliği için ek çerezler kullanabilir.
          </p>
          <p className={styles.paragraph}>
            Zorunlu olmayan analitik veya pazarlama çerezleri için gerektiğinde önceden izninizi alırız. Çerezleri tarayıcınızdan silebilir veya engelleyebilirsiniz; bu durumda sepet veya oturum açma çalışmayabilir.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>6. Saklama ve Güvenlik</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            Verileri yalnızca gerekli olduğu veya mevzuatın gerektirdiği süre boyunca saklıyoruz. Sipariş ve fatura kayıtları yasal süreler boyunca tutulur. Newsletter verileri, aboneliğiniz ve geçerli amaçlar sürdükçe saklanabilir; abonelikten ayrılmanız pazarlama e-postalarını durdurur, ancak yasal olarak zorunlu kayıtlar korunabilir. Saklama süresi bitip hukuki sebep kalmadığında veriler silinir, yok edilir veya anonim hale getirilir.
          </p>
          <p className={styles.paragraph}>
            Yetkisiz erişime, kayba ve kötüye kullanıma karşı, güvenli bağlantılar dahil uygun teknik ve idari önlemler alıyoruz. Hiçbir internet aktarımı tamamen risksiz değildir.
          </p>
        </div>
      </section>

      <section>
        <h2 className={styles.sectionHeading}>7. Haklarınız ve İletişim</h2>
        <div className={styles.document}>
          <p className={styles.paragraph}>
            KVKK'nın 11. maddesi kapsamında şu haklara sahipsiniz:
          </p>
          <ul className={styles.bullets}>
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenmek ve işlenmişse buna ilişkin bilgi talep etmek.</li>
            <li>İşlenme amacını ve verilerinizin amacına uygun kullanılıp kullanılmadığını öğrenmek.</li>
            <li>Verilerinizin yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilmek.</li>
            <li>Eksik veya yanlış işlenen verilerin düzeltilmesini, kanuni şartlar oluştuğunda silinmesini veya yok edilmesini istemek.</li>
            <li>Düzeltme, silme veya yok etme işlemlerinin bu üçüncü kişilere bildirilmesini istemek.</li>
            <li>Verilerinizin münhasıran otomatik sistemlerle analiz edilmesi sonucunda aleyhinize bir sonucun ortaya çıkmasına itiraz etmek.</li>
            <li>Verilerinizin kanuna aykırı işlenmesi nedeniyle zarara uğramanız halinde zararın giderilmesini talep etmek.</li>
          </ul>
          <p className={styles.paragraph}>
            Sorularınız veya haklarınızı kullanmak için mevzuatta öngörülen başvuru yöntemleriyle yukarıdaki adresten veya <strong>hello@septembercompany.com</strong> üzerinden bize ulaşabilirsiniz.
          </p>
          <p className={styles.paragraph}>
            Bu politikayı güncelleyebiliriz; güncel sürüm internet sitemizdedir.
          </p>
        </div>
      </section>
    </div>
  );
}
