import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import "./public-site.css";
import "./public-legal.css";

const content = {
  id: {
    privacy: {
      eyebrow: "KEBIJAKAN PRIVASI",
      title: "Privasi dan data Anda",
      intro: "Kebijakan ini menjelaskan bagaimana MultiStreams mengumpulkan, menggunakan, menyimpan, dan melindungi informasi ketika Anda menggunakan layanan pengelolaan dan distribusi siaran langsung MultiStreams.",
      sections: [
        ["1. Informasi yang kami tangani", [
          "Informasi akun seperti nama atau identitas profil, alamat email, serta informasi autentikasi yang diperlukan untuk mengelola akun.",
          "Informasi integrasi platform yang Anda hubungkan. YouTube dan Facebook dapat melibatkan data otorisasi dan token apabila Anda menggunakan fitur koneksi akun yang tersedia. Tujuan Instagram dan TikTok dapat dikonfigurasi menggunakan URL RTMP dan stream key tujuan yang Anda masukkan sendiri.",
          "Informasi konfigurasi streaming, seperti sumber RTMP, URL dan stream key tujuan, pilihan platform, serta pengaturan distribusi yang Anda simpan.",
          "Informasi operasional seperti status koneksi, riwayat streaming, aktivitas akun, catatan kesalahan, dan data teknis perangkat atau koneksi yang tercatat ketika diperlukan untuk keamanan dan pemecahan masalah."
        ]],
        ["2. Cara kami menggunakan informasi", [
          "Menyediakan fungsi inti MultiStreams, termasuk menghubungkan sumber streaming dan meneruskan siaran ke tujuan yang Anda pilih.",
          "Mengelola autentikasi, menjaga sesi akun, menyimpan konfigurasi yang Anda minta, serta menampilkan status dan riwayat operasional.",
          "Mendiagnosis gangguan, menjaga keamanan layanan, mencegah penyalahgunaan, dan memberikan bantuan teknis.",
          "Memenuhi kewajiban hukum yang berlaku. Kami tidak menjual data pribadi Anda."
        ]],
        ["3. Integrasi platform pihak ketiga", [
          "MultiStreams mendukung pengelolaan siaran ke YouTube, Facebook, Instagram, dan TikTok sesuai fitur yang tersedia pada akun dan versi layanan Anda. YouTube dan Facebook dapat menggunakan proses otorisasi akun apabila fitur koneksi tersebut tersedia dan Anda memilih untuk menggunakannya.",
          "Untuk Instagram dan TikTok, konfigurasi tujuan streaming dapat dilakukan secara manual dengan memasukkan URL RTMP dan stream key yang diberikan oleh platform terkait. Kredensial tersebut digunakan untuk meneruskan siaran ke tujuan yang Anda pilih; konfigurasi manual tersebut bukan proses OAuth.",
          "Jika Anda menghubungkan Google/YouTube melalui OAuth, akses dan penggunaan data Google API tunduk pada Google API Services User Data Policy, termasuk persyaratan Limited Use yang berlaku. Data Google hanya digunakan untuk menyediakan fitur yang Anda minta dan tidak digunakan untuk iklan. Akses manusia dibatasi pada keadaan yang diperlukan dan diizinkan oleh kebijakan Google, seperti dukungan yang Anda minta, keamanan, atau kepatuhan hukum.",
          "Anda dapat mencabut otorisasi melalui pengaturan keamanan akun platform terkait. Pencabutan akses dapat menonaktifkan fitur yang memerlukan koneksi tersebut."
        ]],
        ["4. Kredensial streaming dan keamanan", [
          "URL dan stream key RTMP merupakan informasi sensitif. Simpan dan gunakan hanya pada perangkat serta layanan yang Anda percayai. Jangan membagikannya kepada pihak yang tidak berwenang.",
          "Kredensial sumber MultiStreams yang digunakan OBS dirancang untuk tetap tersedia bagi akun Anda sampai Anda sendiri mengganti atau merotasinya. Kredensial tujuan manual, termasuk yang digunakan untuk Instagram atau TikTok jika fitur tersebut tersedia pada akun Anda, disimpan sebagai konfigurasi akun sampai Anda mengubahnya.",
          "Kami menerapkan langkah pengamanan teknis dan administratif yang wajar untuk melindungi informasi. Tidak ada metode penyimpanan atau transmisi elektronik yang dapat dijamin aman sepenuhnya."
        ]],
        ["5. Pembagian informasi", [
          "Kami dapat mengirimkan informasi yang diperlukan kepada platform tujuan yang Anda pilih, misalnya Google/YouTube, Meta/Facebook/Instagram, TikTok, atau server RTMP khusus, agar fungsi streaming yang Anda minta dapat berjalan.",
          "Kami dapat menggunakan penyedia infrastruktur atau layanan teknis untuk mengoperasikan MultiStreams. Penyedia tersebut hanya boleh memproses informasi sesuai kebutuhan penyediaan layanan dan pengamanan sistem.",
          "Informasi dapat diungkapkan apabila diwajibkan oleh hukum atau diperlukan untuk melindungi hak, keamanan pengguna, dan integritas layanan."
        ]],
        ["6. Penyimpanan dan masa retensi", [
          "Informasi disimpan selama diperlukan untuk menyediakan layanan, mempertahankan konfigurasi akun, menjaga keamanan, menyelesaikan masalah, dan memenuhi kewajiban hukum.",
          "Catatan teknis atau salinan cadangan dapat tetap tersimpan untuk waktu terbatas setelah suatu data dihapus dari sistem aktif. Masa retensi dapat berbeda menurut jenis data dan kebutuhan operasional."
        ]],
        ["7. Hak dan permintaan penghapusan", [
          "Anda dapat memutuskan koneksi platform melalui pengaturan akun yang disediakan oleh platform terkait dan dapat meminta bantuan kami untuk menangani data akun MultiStreams.",
          "Saat ini, penghapusan akun secara mandiri melalui tombol di aplikasi belum tersedia. Untuk meminta akses, koreksi, atau penghapusan data, hubungi privacy@multistreams.id atau support@multistreams.id dari alamat email yang terkait dengan akun Anda. Kami dapat meminta verifikasi identitas sebelum memproses permintaan.",
          "Permintaan penghapusan tidak menghapus informasi yang wajib kami simpan berdasarkan hukum atau yang masih diperlukan secara terbatas untuk keamanan, penyelesaian sengketa, dan pencegahan penyalahgunaan."
        ]],
        ["8. Anak-anak", [
          "MultiStreams bukan layanan yang ditujukan kepada anak-anak. Jika Anda meyakini seorang anak telah memberikan informasi pribadi kepada kami, hubungi alamat privasi di bawah agar kami dapat meninjau permintaan tersebut."
        ]],
        ["9. Perubahan kebijakan", [
          "Kami dapat memperbarui kebijakan ini ketika fitur, proses operasional, atau ketentuan hukum berubah. Versi terbaru akan dipublikasikan pada halaman ini beserta tanggal berlaku."
        ]],
        ["10. Kontak", [
          "Pertanyaan privasi dan permintaan data: privacy@multistreams.id. Bantuan umum: support@multistreams.id. Pelaporan keamanan: security@multistreams.id."
        ]]
      ]
    },
    terms: {
      eyebrow: "KETENTUAN LAYANAN",
      title: "Ketentuan penggunaan MultiStreams",
      intro: "Dengan membuat akun atau menggunakan MultiStreams, Anda menyetujui ketentuan berikut. Jika Anda tidak menyetujuinya, jangan gunakan layanan.",
      sections: [
        ["1. Ruang lingkup layanan", [
          "MultiStreams menyediakan perangkat lunak untuk mengelola sumber streaming dan meneruskan siaran langsung ke YouTube, Facebook, Instagram, TikTok, serta tujuan RTMP khusus yang dipilih pengguna. Metode koneksi berbeda menurut platform: fitur otorisasi akun tersedia pada integrasi tertentu, sedangkan Instagram dan TikTok dapat menggunakan URL RTMP serta stream key yang dimasukkan secara manual. Fitur yang tersedia dapat berbeda menurut versi aplikasi, platform pihak ketiga, dan konfigurasi akun."
        ]],
        ["2. Akun dan keamanan", [
          "Anda wajib memberikan informasi akun yang akurat, menjaga kerahasiaan kata sandi dan kredensial, serta bertanggung jawab atas aktivitas yang berlangsung melalui akun Anda.",
          "Segera beri tahu kami jika mengetahui penggunaan akun tanpa izin atau dugaan kebocoran kredensial."
        ]],
        ["3. Kredensial dan konfigurasi RTMP", [
          "Anda bertanggung jawab menjaga kerahasiaan URL dan stream key sumber maupun tujuan. Jangan menampilkan atau membagikan kredensial tersebut kepada orang yang tidak berwenang.",
          "Kredensial sumber MultiStreams untuk OBS dapat digunakan kembali dan tetap berlaku sampai Anda secara eksplisit mengganti atau merotasinya. Konfigurasi RTMP tujuan manual tetap terkait dengan akun sampai Anda mengubahnya atau layanan/platform mengharuskan perubahan.",
          "Anda bertanggung jawab memastikan URL dan stream key yang dimasukkan benar serta memiliki hak untuk menggunakannya."
        ]],
        ["4. Konten dan kepatuhan platform", [
          "Anda tetap memiliki tanggung jawab atas konten yang disiarkan, termasuk hak cipta, izin, privasi, dan kepatuhan terhadap hukum yang berlaku.",
          "Anda wajib mematuhi ketentuan layanan, kebijakan komunitas, dan persyaratan teknis setiap platform tujuan, termasuk Google/YouTube, Meta/Facebook/Instagram, TikTok, serta penyedia RTMP lain.",
          "Dilarang menggunakan MultiStreams untuk aktivitas ilegal, pelanggaran hak pihak lain, penyebaran malware, gangguan terhadap sistem, penyalahgunaan kredensial, atau upaya menghindari pembatasan keamanan dan penggunaan."
        ]],
        ["5. Layanan pihak ketiga", [
          "Platform tujuan dan penyedia infrastruktur merupakan layanan pihak ketiga yang memiliki ketentuan dan kebijakan privasi sendiri. MultiStreams tidak mengendalikan perubahan API, pembatasan akun, penangguhan, gangguan, atau keputusan platform tersebut.",
          "Ketersediaan integrasi dapat berubah apabila pihak ketiga mengubah atau menghentikan API maupun akses yang diperlukan."
        ]],
        ["6. Ketersediaan dan perubahan layanan", [
          "Kami berupaya menjaga layanan tetap tersedia, tetapi tidak menjamin layanan selalu bebas gangguan, tanpa kesalahan, atau dapat menjangkau setiap platform setiap saat.",
          "Kami dapat melakukan pemeliharaan, memperbaiki, mengubah, membatasi, atau menghentikan bagian layanan untuk alasan teknis, keamanan, operasional, atau hukum. Jika memungkinkan, perubahan penting akan diinformasikan melalui kanal yang tersedia."
        ]],
        ["7. Paket dan pembayaran", [
          "Informasi paket atau harga yang mungkin ditampilkan pada situs bersifat informatif. Pada saat ketentuan ini diterbitkan, pemrosesan pembayaran dan aktivasi langganan berbayar belum dinyatakan tersedia melalui aplikasi.",
          "Jika fitur pembayaran atau paket berbayar diaktifkan, ketentuan harga, periode, pembatalan, pengembalian dana, dan penyedia pembayaran akan dijelaskan sebelum transaksi dilakukan dan dapat dilengkapi dengan ketentuan tambahan."
        ]],
        ["8. Penangguhan dan penghentian", [
          "Kami dapat membatasi atau menangguhkan akses jika terdapat dugaan pelanggaran ketentuan, risiko keamanan, kewajiban hukum, atau aktivitas yang dapat merugikan layanan maupun pengguna lain.",
          "Anda dapat berhenti menggunakan layanan kapan saja. Saat ini, fitur penghapusan akun secara mandiri belum tersedia; permintaan penghapusan data dapat diajukan melalui privacy@multistreams.id."
        ]],
        ["9. Penafian dan batas tanggung jawab", [
          "Sepanjang diizinkan oleh hukum yang berlaku, MultiStreams disediakan sebagaimana adanya dan sebagaimana tersedia. Kami tidak menjamin hasil siaran, jangkauan penonton, penerimaan konten oleh platform, atau kesinambungan layanan pihak ketiga.",
          "Sejauh diizinkan oleh hukum, kami tidak bertanggung jawab atas kehilangan yang timbul dari kesalahan konfigurasi pengguna, pengungkapan stream key, gangguan platform pihak ketiga, atau penggunaan layanan yang tidak sesuai ketentuan. Ketentuan ini tidak menghapus tanggung jawab yang tidak dapat dikesampingkan menurut hukum."
        ]],
        ["10. Perubahan ketentuan", [
          "Kami dapat memperbarui Ketentuan Layanan ini. Penggunaan layanan setelah versi terbaru dipublikasikan berarti Anda menerima ketentuan yang telah diperbarui, sepanjang diperbolehkan oleh hukum."
        ]],
        ["11. Kontak", [
          "Untuk pertanyaan mengenai ketentuan ini, hubungi support@multistreams.id. Untuk masalah privasi, hubungi privacy@multistreams.id."
        ]]
      ]
    }
  },
  en: {
    privacy: {
      eyebrow: "PRIVACY POLICY",
      title: "Your privacy and data",
      intro: "This Policy explains how MultiStreams collects, uses, stores, and protects information when you use the MultiStreams live-stream management and distribution service.",
      sections: [
        ["1. Information we handle", [
          "Account information such as your name or profile identifier, email address, and authentication information needed to manage your account.",
          "Information about the platform integrations you connect. YouTube and Facebook may involve authorization data and tokens when you use an available account-connection feature. Instagram and TikTok destinations may be configured using the RTMP URL and destination stream key that you enter.",
          "Streaming configuration information, such as source RTMP details, destination URLs and stream keys, selected platforms, and distribution settings you save.",
          "Operational information such as connection status, streaming history, account activity, error records, and technical device or connection data recorded when needed for security and troubleshooting."
        ]],
        ["2. How we use information", [
          "To provide MultiStreams features, including connecting a streaming source and forwarding broadcasts to destinations you select.",
          "To manage authentication and account sessions, retain configurations you request, and display operational status and history.",
          "To diagnose issues, secure the service, prevent abuse, and provide technical support.",
          "To comply with applicable legal obligations. We do not sell your personal data."
        ]],
        ["3. Third-party platform integrations", [
          "MultiStreams supports streaming management for YouTube, Facebook, Instagram, and TikTok, subject to the features available for your account and service version. YouTube and Facebook may use an account-authorization flow when that connection feature is available and you choose to use it.",
          "For Instagram and TikTok, a streaming destination may be configured manually using the RTMP URL and stream key supplied by the relevant platform. These credentials forward your broadcast to the destination you select; a manual RTMP configuration is not an OAuth authorization flow.",
          "If you connect Google/YouTube through OAuth, access to and use of Google API data is subject to the Google API Services User Data Policy, including applicable Limited Use requirements. Google data is used only to provide the features you request and is not used for advertising. Human access is limited to circumstances necessary and permitted by Google policy, such as user-requested support, security, or legal compliance.",
          "You may revoke authorization through the relevant platform account settings. Revoking access may disable features that require that connection."
        ]],
        ["4. Streaming credentials and security", [
          "RTMP URLs and stream keys are sensitive information. Keep them on devices and services you trust and do not share them with unauthorized people.",
          "MultiStreams source credentials used by OBS are designed to remain available to your account until you explicitly change or rotate them. Manual destination credentials, including those used for Instagram or TikTok where available to your account, remain account configurations until you change them.",
          "We use reasonable technical and organizational safeguards to protect information. No electronic storage or transmission method can be guaranteed completely secure."
        ]],
        ["5. Sharing information", [
          "We may transmit information required by a destination platform you select, such as Google/YouTube, Meta/Facebook/Instagram, TikTok, or a custom RTMP server, to provide the streaming function you request.",
          "We may use infrastructure or technical service providers to operate MultiStreams. They may process information only as needed to provide the service and secure the systems.",
          "We may disclose information when required by law or when necessary to protect rights, user safety, and service integrity."
        ]],
        ["6. Storage and retention", [
          "Information is retained as needed to provide the service, preserve account configurations, maintain security, troubleshoot issues, and meet legal obligations.",
          "Technical records or backups may remain for a limited period after data is removed from active systems. Retention periods may differ by data type and operational need."
        ]],
        ["7. Your rights and deletion requests", [
          "You may disconnect platforms through the relevant platform's account settings and may contact us for assistance with your MultiStreams account data.",
          "Self-service account deletion through an in-app control is not currently available. To request access, correction, or deletion, contact privacy@multistreams.id or support@multistreams.id from the email address associated with your account. We may request identity verification before processing a request.",
          "A deletion request does not require us to remove information that we must retain by law or that is narrowly needed for security, dispute resolution, or abuse prevention."
        ]],
        ["8. Children", [
          "MultiStreams is not intended for children. If you believe a child has provided personal information to us, contact the privacy address below so we can review the request."
        ]],
        ["9. Policy changes", [
          "We may update this Policy when features, operational processes, or legal requirements change. The latest version and its effective date will be published on this page."
        ]],
        ["10. Contact", [
          "Privacy questions and data requests: privacy@multistreams.id. General support: support@multistreams.id. Security reports: security@multistreams.id."
        ]]
      ]
    },
    terms: {
      eyebrow: "TERMS OF SERVICE",
      title: "MultiStreams terms of use",
      intro: "By creating an account or using MultiStreams, you agree to these Terms. If you do not agree, do not use the service.",
      sections: [
        ["1. Service scope", [
          "MultiStreams provides software for managing streaming sources and forwarding live broadcasts to YouTube, Facebook, Instagram, TikTok, and custom RTMP destinations selected by users. Connection methods vary by platform: account authorization is available for certain integrations, while Instagram and TikTok may use RTMP URLs and stream keys entered manually. Available features may vary by application version, third-party platform, and account configuration."
        ]],
        ["2. Accounts and security", [
          "You must provide accurate account information, keep your password and credentials confidential, and are responsible for activity carried out through your account.",
          "Notify us promptly if you become aware of unauthorized account use or suspected credential exposure."
        ]],
        ["3. RTMP credentials and configuration", [
          "You are responsible for protecting source and destination RTMP URLs and stream keys. Do not expose or share credentials with unauthorized people.",
          "MultiStreams source credentials for OBS may be reused and remain valid until you explicitly change or rotate them. Manual destination RTMP configurations remain associated with your account until you change them or the service/platform requires a change.",
          "You are responsible for ensuring that entered URLs and stream keys are correct and that you are authorized to use them."
        ]],
        ["4. Content and platform compliance", [
          "You remain responsible for streamed content, including copyright, permissions, privacy, and compliance with applicable laws.",
          "You must comply with the terms, community policies, and technical requirements of each destination platform, including Google/YouTube, Meta/Facebook/Instagram, TikTok, and other RTMP providers.",
          "You may not use MultiStreams for unlawful activity, infringement of third-party rights, malware distribution, system disruption, credential abuse, or attempts to bypass security or usage restrictions."
        ]],
        ["5. Third-party services", [
          "Destination platforms and infrastructure providers are third-party services with their own terms and privacy policies. MultiStreams does not control their API changes, account restrictions, suspensions, outages, or decisions.",
          "Integrations may change if a third party modifies or discontinues the API or access required."
        ]],
        ["6. Availability and service changes", [
          "We work to keep the service available but do not guarantee uninterrupted, error-free service or successful delivery to every platform at all times.",
          "We may maintain, repair, modify, limit, or discontinue parts of the service for technical, security, operational, or legal reasons. Where feasible, material changes will be communicated through available channels."
        ]],
        ["7. Plans and payments", [
          "Any plan or price information displayed on the website is informational. As of the publication of these Terms, in-app payment processing and paid subscription activation are not represented as available.",
          "If payment features or paid plans are activated, pricing, billing periods, cancellation, refunds, and payment-provider details will be disclosed before a transaction and may be governed by additional terms."
        ]],
        ["8. Suspension and termination", [
          "We may restrict or suspend access if we reasonably suspect a breach of these Terms, a security risk, a legal requirement, or activity that may harm the service or other users.",
          "You may stop using the service at any time. Self-service account deletion is not currently available; data deletion requests may be submitted to privacy@multistreams.id."
        ]],
        ["9. Disclaimers and limitation of liability", [
          "To the extent permitted by applicable law, MultiStreams is provided on an “as is” and “as available” basis. We do not guarantee broadcast results, audience reach, platform acceptance of content, or continuity of third-party services.",
          "To the extent permitted by law, we are not responsible for losses arising from user configuration errors, disclosure of stream keys, third-party platform outages, or use of the service contrary to these Terms. Nothing here excludes liability that cannot legally be excluded."
        ]],
        ["10. Changes to these Terms", [
          "We may update these Terms. Your continued use after an updated version is published constitutes acceptance of the updated Terms to the extent permitted by law."
        ]],
        ["11. Contact", [
          "For questions about these Terms, contact support@multistreams.id. For privacy matters, contact privacy@multistreams.id."
        ]]
      ]
    }
  }
};

export default function PublicLegalPage({ type }) {
  const { language } = useLanguage();
  const location = useLocation();
  const isEnglish = language === "en";
  const page = content[isEnglish ? "en" : "id"][type === "terms" ? "terms" : "privacy"];
  const updated = isEnglish ? "Effective date: December 13, 2026" : "Tanggal berlaku: 13 Desember 2026";

  useEffect(() => {
    document.title = `${page.title} | MultiStreams`;
    const description = page.intro;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [page, location.pathname]);

  return (
    <main className="ms-site ms-legal-page">
      <div className="ms-topline" aria-label="MultiStreams">
        <span><i />{isEnglish ? "LIVE STREAMING MULTI-PLATFORM, MADE SIMPLER" : "LIVE STREAMING MULTI-PLATFORM, LEBIH SEDERHANA"}</span>
        <span>{isEnglish ? "READY FOR YOUR NEXT LIVE SESSION" : "SIAP UNTUK SESI LIVE BERIKUTNYA"} ↗</span>
      </div>
      <div className="ms-container">
        <header className="ms-legal-header">
          <Link className="ms-brand ms-legal-brand" to="/">
            <span className="ms-brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>multi<span>streams</span></span>
          </Link>
          <nav aria-label={isEnglish ? "Main navigation" : "Navigasi utama"}>
            <Link to="/">{isEnglish ? "Home" : "Beranda"}</Link>
            <Link to="/login">{isEnglish ? "Sign in" : "Masuk"}</Link>
          </nav>
        </header>

        <article className="ms-legal-content">
          <p className="ms-legal-eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="ms-legal-intro">{page.intro}</p>
          <p className="ms-legal-date">{updated}</p>
          <div className="ms-legal-sections">
            {page.sections.map(([heading, paragraphs]) => (
              <section key={heading}>
                <h2>{heading}</h2>
                {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
            ))}
          </div>
          <footer className="ms-legal-footer">
            <Link to="/privacy-policy">{isEnglish ? "Privacy Policy" : "Kebijakan Privasi"}</Link>
            <Link to="/terms-of-service">{isEnglish ? "Terms of Service" : "Ketentuan Layanan"}</Link>
          </footer>
        </article>
      </div>
    </main>
  );
}
