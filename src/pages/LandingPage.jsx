import { useState } from "react";
import "./public-site.css";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import PublicPreferences from "../components/PublicPreferences";
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, CirclePlay,
  Camera, Menu, Radio, ShieldCheck, SlidersHorizontal,
  Sparkles, Users, Video, X, Zap,
} from "lucide-react";

const platforms = [
  { name: "YouTube", icon: Video, tone: "youtube" },
  { name: "Facebook", icon: Users, tone: "facebook" },
  { name: "Instagram", icon: Camera, tone: "instagram" },
  { name: "TikTok", label: "♪", tone: "tiktok" },
  { name: "Custom RTMP", icon: Radio, tone: "rtmp" },
];

const copy = {
  en: {
    top: "MULTI-PLATFORM LIVE STREAMING, SIMPLIFIED", topRight: "BUILT FOR YOUR NEXT LIVE SESSION",
    nav: ["Platforms","Features","How it works","Pricing","FAQ"], login:"Log in", start:"Get started",
    eyebrow:"YOUR STREAMING WORKSPACE", hero1:"One stream.",hero2:"Everywhere", heroDesc:"Reach your audience across platforms from one place. Connect your stream, manage destinations, and stay in control with MultiStreams.",
    startStream:"Start streaming", seeHow:"See how it works", note:"Simple setup. Centralized control. Your workflow.",
    connect:"01 / CONNECT", distribute:"02 / DISTRIBUTE", goLive:"03 / GO LIVE", scroll:"SCROLL TO EXPLORE ↓",
    stripSmall:"YOUR CONTENT, YOUR CHANNELS", stripTitle:"Go live where your audience is.",
    featureEyebrow:"THE MULTISTREAMS ADVANTAGE", featureTitle1:"Everything in sync.",featureTitle2:"Nothing out of sight.",featureIntro:"Less switching between platforms. More focus on creating and delivering a great live experience.",
    features:[
      ["One source, more destinations","Manage live distribution from one OBS source to multiple destinations in one workflow."],
      ["Destination control","Save and manage platform connections without resetting your OBS source every session."],
      ["RTMP made practical","Use your MultiStreams RTMP source and forward streams to configured destinations."],
      ["Clear stream visibility","Monitor forwarder status and streaming activity through a centralized dashboard."],
      ["Built for creator workflows","A streamlined workflow for creators, communities, and teams publishing across platforms."],
      ["One place to manage","Account settings, destinations, activity, and channel capacity in one application."]
    ],
    workEyebrow:"A STRAIGHTFORWARD WORKFLOW", workTitle1:"From setup",workTitle2:"to streaming.",workDesc:"Keep your production flow familiar. MultiStreams handles distribution while you focus on the content.",create:"Create your workspace",
    steps:[
      ["Connect your source","Send your live video from OBS to your persistent MultiStreams RTMP source.","OBS → MULTISTREAMS"],
      ["Choose destinations","Connect supported platforms and configure destination details in your account.","ONE PLACE TO MANAGE"],
      ["Go live everywhere","Start your stream and monitor forwarding status from your MultiStreams dashboard.","STREAM IN CONTROL"]
    ],
    controlEyebrow:"YOUR CONTROL ROOM",controlTitle1:"One dashboard.",controlTitle2:"A clearer picture.",controlDesc:"See your stream sources, destinations, and forwarding activity in one workspace designed to keep your live operation organized.",explore:"Explore MultiStreams",
    monitor:"Live session monitor",connected:"CONNECTED",
    pricingEyebrow:"STRAIGHTFORWARD PLANS",pricingTitle1:"Start simple.",pricingTitle2:"Scale your reach.",pricingDesc:"Begin with the essentials. Add more channel capacity when your streaming workflow grows.",
    freeLabel:"FOR GETTING STARTED",free:"Free",freeDesc:"Everything you need to start distributing your live stream.",forever:"/ forever",channels:"destinations / channels",freeItems:["2 channel capacity","MultiStreams RTMP source","Destination management","Stream status monitoring"],freeCta:"Get started free",
    premiumLabel:"FOR GROWING CREATORS",popular:"MORE REACH",premium:"Premium",premiumDesc:"More destinations for creators ready to expand their presence.",days:"/ 30 days",premiumItems:["Everything in Free","3 additional channels","Up to 5 channels total","30-day access period"],premiumCta:"Choose Premium",renew:"One-time payment per period. Renew manually.",
    faqEyebrow:"GOOD TO KNOW",faqTitle1:"Questions?",faqTitle2:"We've got you.",faqDesc:"Some quick answers to help you get started with MultiStreams.",existing:"Already have an account? Log in",
    faqs:[
      ["What is MultiStreams?","MultiStreams forwards one live stream source to multiple destination platforms through a single dashboard."],
      ["Does MultiStreams work with OBS?","Yes. OBS sends your stream to MultiStreams RTMP, then the backend forwards it to the destinations you configure."],
      ["Which platforms are supported?","MultiStreams supports YouTube, Facebook, Instagram, TikTok, and Custom RTMP. Automated or manual workflows depend on each platform."],
      ["What is the free channel limit?","Free accounts include 2 channels. Premium adds 3 channels, for a total of 5 during the active period."]
    ],
    ready:"READY WHEN YOU ARE",ctaTitle1:"Your next live starts",ctaTitle2:"with MultiStreams.",ctaDesc:"Bring your streaming workflow together and reach more viewers from one source.",ctaButton:"Create your free account",
    product:"PRODUCT",account:"ACCOUNT",how:"How it works",help:"Help & FAQ",createAccount:"Create account",footer:"One stream. Multiple destinations. Your streaming workflow, in control.",built:"BUILT FOR LIVE CREATORS",
    preview:"MULTISTREAMS / OVERVIEW",liveSystem:"LIVE SYSTEM",workspace:"STREAM WORKSPACE",overview:"Stream overview",systemOnline:"System online",activeDest:"ACTIVE DESTINATIONS",connectedPlatforms:"Connected platforms",streamStatus:"STREAM STATUS",active:"Active",forwarding:"Forwarding normally",uptime:"UPTIME",current:"Current session",destinations:"Destinations",connected:"Connected",pipeline:"Stream pipeline",source:"OBS Source",incoming:"Incoming stream",engine:"Forwarding engine",receiving:"destinations receiving stream",online:"Stream connected",oneSource:"One source · Multiple platforms"
  },
  id: {
    top:"LIVE STREAMING MULTI-PLATFORM, LEBIH SEDERHANA",topRight:"SIAP UNTUK SESI LIVE BERIKUTNYA",
    nav:["Platform","Fitur","Cara kerja","Harga","FAQ"],login:"Masuk",start:"Mulai sekarang",
    eyebrow:"RUANG KERJA STREAMING ANDA",hero1:"Satu stream.",hero2:"Ke mana saja",heroDesc:"Jangkau audiens di berbagai platform dari satu tempat. Hubungkan stream, kelola tujuan, dan kendalikan semuanya dengan MultiStreams.",
    startStream:"Mulai streaming",seeHow:"Lihat cara kerja",note:"Pengaturan mudah. Kontrol terpusat. Alur kerja Anda.",
    connect:"01 / HUBUNGKAN",distribute:"02 / DISTRIBUSIKAN",goLive:"03 / MULAI LIVE",scroll:"GULIR UNTUK MELIHAT ↓",
    stripSmall:"KONTEN ANDA, CHANNEL ANDA",stripTitle:"Live di tempat audiens Anda berada.",
    featureEyebrow:"KEUNGGULAN MULTISTREAMS",featureTitle1:"Semua tetap sinkron.",featureTitle2:"Semua dalam kendali.",featureIntro:"Kurangi perpindahan antarplatform. Fokus pada pembuatan konten dan pengalaman live yang lebih baik.",
    features:[
      ["Satu sumber, banyak tujuan","Kelola distribusi live dari satu sumber OBS ke beberapa tujuan dalam satu alur kerja."],
      ["Kontrol destination","Simpan dan kelola koneksi platform tanpa mengatur ulang sumber OBS setiap sesi."],
      ["RTMP lebih praktis","Gunakan sumber RTMP MultiStreams dan teruskan stream ke destination yang telah dikonfigurasi."],
      ["Status stream transparan","Pantau status forwarder dan aktivitas streaming melalui dashboard terpusat."],
      ["Dirancang untuk kreator","Alur kerja ringkas bagi kreator, komunitas, dan tim yang menayangkan konten di berbagai platform."],
      ["Kelola dari satu tempat","Pengaturan akun, destination, aktivitas, dan kapasitas channel dalam satu aplikasi."]
    ],
    workEyebrow:"ALUR KERJA YANG SEDERHANA",workTitle1:"Dari pengaturan",workTitle2:"hingga streaming.",workDesc:"Tetap gunakan alur produksi yang sudah dikenal. MultiStreams menangani distribusi agar Anda fokus pada konten.",create:"Buat ruang kerja",
    steps:[
      ["Hubungkan sumber","Kirim video live dari OBS ke sumber RTMP MultiStreams yang tetap dapat digunakan.","OBS → MULTISTREAMS"],
      ["Pilih destination","Hubungkan platform yang didukung dan atur detail destination di akun Anda.","KONTROL TERPUSAT"],
      ["Live di berbagai platform","Mulai streaming dan pantau status penerusan melalui dashboard MultiStreams.","STREAM TERKENDALI"]
    ],
    controlEyebrow:"PUSAT KENDALI ANDA",controlTitle1:"Satu dashboard.",controlTitle2:"Semua terlihat jelas.",controlDesc:"Lihat sumber stream, destination, dan aktivitas penerusan dalam satu ruang kerja untuk menjaga operasional live tetap teratur.",explore:"Jelajahi MultiStreams",
    monitor:"Monitor sesi live",connected:"TERHUBUNG",
    pricingEyebrow:"PAKET YANG MUDAH DIPAHAMI",pricingTitle1:"Mulai dengan mudah.",pricingTitle2:"Perluas jangkauan.",pricingDesc:"Mulai dari kebutuhan dasar. Tambahkan kapasitas channel saat kebutuhan streaming berkembang.",
    freeLabel:"UNTUK MEMULAI",free:"Gratis",freeDesc:"Semua kebutuhan dasar untuk mulai mendistribusikan live stream.",forever:"/ selamanya",channels:"destination / channel",freeItems:["Kapasitas 2 channel","Sumber RTMP MultiStreams","Pengelolaan destination","Pemantauan status stream"],freeCta:"Mulai gratis",
    premiumLabel:"UNTUK KREATOR BERKEMBANG",popular:"JANGKAUAN LEBIH LUAS",premium:"Premium",premiumDesc:"Lebih banyak destination untuk kreator yang ingin memperluas jangkauan.",days:"/ 30 hari",premiumItems:["Semua fitur Gratis","Tambahan 3 channel","Total hingga 5 channel","Masa aktif 30 hari"],premiumCta:"Pilih Premium",renew:"Pembayaran satu kali per periode. Perpanjangan dilakukan manual.",
    faqEyebrow:"INFORMASI PENTING",faqTitle1:"Ada pertanyaan?",faqTitle2:"Kami siap membantu.",faqDesc:"Berikut beberapa jawaban untuk membantu Anda memulai menggunakan MultiStreams.",existing:"Sudah punya akun? Masuk",
    faqs:[
      ["Apa itu MultiStreams?","MultiStreams meneruskan satu sumber live stream ke beberapa platform tujuan melalui satu dashboard."],
      ["Apakah MultiStreams bekerja dengan OBS?","Ya. OBS mengirim stream ke RTMP MultiStreams, kemudian backend meneruskannya ke destination yang Anda konfigurasi."],
      ["Platform apa saja yang didukung?","MultiStreams mendukung YouTube, Facebook, Instagram, TikTok, dan Custom RTMP. Alur otomatis atau manual bergantung pada masing-masing platform."],
      ["Berapa batas channel gratis?","Akun Gratis memiliki 2 channel. Premium menambahkan 3 channel sehingga total menjadi 5 selama masa aktif."]
    ],
    ready:"SIAP KAPAN SAJA",ctaTitle1:"Sesi live berikutnya",ctaTitle2:"dimulai dengan MultiStreams.",ctaDesc:"Satukan alur kerja streaming dan jangkau lebih banyak penonton dari satu sumber.",ctaButton:"Buat akun gratis",
    product:"PRODUK",account:"AKUN",how:"Cara kerja",help:"Bantuan & FAQ",createAccount:"Buat akun",footer:"Satu stream. Banyak destination. Alur streaming Anda dalam kendali.",built:"DIBUAT UNTUK KREATOR LIVE",
    preview:"MULTISTREAMS / RINGKASAN",liveSystem:"SISTEM LIVE",workspace:"RUANG KERJA STREAM",overview:"Ringkasan stream",systemOnline:"Sistem online",activeDest:"DESTINATION AKTIF",connectedPlatforms:"Platform terhubung",streamStatus:"STATUS STREAM",active:"Aktif",forwarding:"Penerusan normal",uptime:"DURASI",current:"Sesi berjalan",destinations:"Destination",connected:"Terhubung",pipeline:"Alur stream",source:"Sumber OBS",incoming:"Stream masuk",engine:"Mesin penerusan",receiving:"destination menerima stream",online:"Stream terhubung",oneSource:"Satu sumber · Banyak platform"
  }
};

function Brand() {
  return <Link to="/" className="ms-brand" aria-label="MultiStreams home"><span className="ms-brand-mark"><span/><span/><span/></span><span>multi<span>streams</span></span></Link>;
}

function ProductPreview({t}) {
  return <div className="ms-preview-wrap" aria-label="MultiStreams dashboard preview">
    <div className="ms-preview-glow"/>
    <div className="ms-preview-window">
      <div className="ms-preview-top"><div className="ms-window-dots"><i/><i/><i/></div><span>{t.preview}</span><span className="ms-preview-live"><b/>{t.liveSystem}</span></div>
      <div className="ms-preview-body"><aside className="ms-preview-sidebar"><div className="ms-preview-symbol"><Radio size={17}/></div><i className="active"/><i/><i/><i/><div className="ms-preview-side-bottom"/></aside>
        <div className="ms-preview-main"><div className="ms-preview-heading"><div><small>{t.workspace}</small><h3>{t.overview}</h3></div><span className="ms-preview-status"><b/>{t.systemOnline}</span></div>
          <div className="ms-preview-stats"><div><small>{t.activeDest}</small><strong>04</strong><em>{t.connectedPlatforms}</em></div><div><small>{t.streamStatus}</small><strong className="ms-green">{t.active}</strong><em>{t.forwarding}</em></div><div><small>{t.uptime}</small><strong>02:48:16</strong><em>{t.current}</em></div></div>
          <div className="ms-preview-lower"><div className="ms-preview-card"><div className="ms-preview-card-head"><b>{t.destinations}</b><small>{t.connected.toUpperCase()}</small></div>{platforms.slice(0,4).map(p=><div className="ms-preview-platform" key={p.name}><span className={`ms-mini-platform ${p.tone}`}>{p.label||p.name[0]}</span><span>{p.name}</span><i>{t.connected}</i><Check size={13}/></div>)}</div>
          <div className="ms-preview-card ms-preview-flow"><div className="ms-preview-card-head"><b>{t.pipeline}</b><small>RTMP</small></div><div className="ms-flow-node"><Radio size={16}/><span><b>{t.source}</b><small>{t.incoming}</small></span><em>LIVE</em></div><div className="ms-flow-line"/><div className="ms-flow-node"><Zap size={16}/><span><b>MultiStreams</b><small>{t.engine}</small></span><em>ACTIVE</em></div><div className="ms-flow-line"/><div className="ms-flow-dest">4 {t.receiving}</div></div></div>
        </div></div>
    </div><div className="ms-float-chip ms-chip-one"><span className="ms-chip-pulse"/>{t.online}</div><div className="ms-float-chip ms-chip-two"><span>↗</span>{t.oneSource}</div>
  </div>;
}

export default function LandingPage() {
  const {language} = useLanguage();
  const t = copy[language === "id" ? "id" : "en"];
  const [menuOpen,setMenuOpen] = useState(false);
  const [openFaq,setOpenFaq] = useState(0);
  const closeMenu=()=>setMenuOpen(false);
  const navIds=["platforms","features","how-it-works","pricing","faq"];
  return <main className="ms-site">
    <div className="ms-topline"><span><i/>{t.top}</span><span>{t.topRight} <ArrowUpRight size={12}/></span></div>
    <header className="ms-header"><div className="ms-header-inner"><Brand/><nav className={menuOpen?"is-open":""}>{t.nav.map((label,i)=><a href={`#${navIds[i]}`} onClick={closeMenu} key={label}>{label}</a>)}<div className="ms-mobile-actions"><Link to="/login" onClick={closeMenu} className="ms-nav-login">{t.login}</Link><Link to="/register" onClick={closeMenu} className="ms-button ms-button-primary">{t.start}<ArrowRight size={16}/></Link><PublicPreferences/></div></nav><div className="ms-header-actions"><Link to="/login" className="ms-nav-login">{t.login}</Link><Link to="/register" className="ms-button ms-button-primary">{t.start}<ArrowRight size={16}/></Link><PublicPreferences/></div><button className="ms-menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?"Close menu":"Open menu"}>{menuOpen?<X/>:<Menu/>}</button></div></header>
    <section className="ms-hero"><div className="ms-hero-grid"/><div className="ms-container ms-hero-content"><div className="ms-hero-copy"><div className="ms-eyebrow"><span className="ms-eyebrow-icon"><Sparkles size={13}/></span>{t.eyebrow}</div><h1>{t.hero1}<br/><span>{t.hero2}</span><i>.</i></h1><p className="ms-hero-description">{t.heroDesc}</p><div className="ms-hero-actions"><Link to="/register" className="ms-button ms-button-primary ms-button-large">{t.startStream}<ArrowRight size={18}/></Link><a href="#how-it-works" className="ms-button ms-button-ghost ms-button-large"><CirclePlay size={18}/>{t.seeHow}</a></div><div className="ms-hero-note"><ShieldCheck size={15}/>{t.note}</div></div><ProductPreview t={t}/></div><div className="ms-hero-bottom"><span>{t.connect}</span><span>{t.distribute}</span><span>{t.goLive}</span><span className="ms-scroll-cue">{t.scroll}</span></div></section>
    <section className="ms-platform-strip" id="platforms"><div className="ms-container ms-platform-inner"><div><small>{t.stripSmall}</small><h2>{t.stripTitle}</h2></div><div className="ms-platform-list">{platforms.map(p=>{const Icon=p.icon;return <div className="ms-platform-item" key={p.name}><span className={`ms-platform-icon ${p.tone}`}>{Icon?<Icon size={19}/>:p.label}</span><b>{p.name}</b></div>})}</div></div></section>
    <section className="ms-section ms-features" id="features"><div className="ms-container"><div className="ms-section-heading"><div><div className="ms-eyebrow">{t.featureEyebrow}</div><h2>{t.featureTitle1}<br/><span>{t.featureTitle2}</span></h2></div><p>{t.featureIntro}</p></div><div className="ms-feature-grid">{t.features.map(([title,text],i)=>{const Icon=[Radio,SlidersHorizontal,Video,ShieldCheck,Zap,Sparkles][i];return <article className="ms-feature-card" key={title}><div className="ms-feature-number">0{i+1}</div><div className="ms-feature-icon"><Icon size={21}/></div><h3>{title}</h3><p>{text}</p><span className="ms-feature-arrow"><ArrowUpRight size={17}/></span></article>})}</div></div></section>
    <section className="ms-section ms-workflow" id="how-it-works"><div className="ms-container ms-workflow-inner"><div className="ms-workflow-intro"><div className="ms-eyebrow">{t.workEyebrow}</div><h2>{t.workTitle1}<br/><span>{t.workTitle2}</span></h2><p>{t.workDesc}</p><Link to="/register" className="ms-text-link">{t.create}<ArrowRight size={16}/></Link></div><div className="ms-steps">{t.steps.map((s,i)=><article key={s[0]}><span className="ms-step-index">0{i+1}</span><div className="ms-step-icon">{i===0?<Video/>:i===1?<SlidersHorizontal/>:<Radio/>}</div><div><h3>{s[0]}</h3><p>{s[1]}</p></div><span className="ms-step-tag">{s[2]}</span></article>)}</div></div></section>
    <section className="ms-section ms-control-section"><div className="ms-container ms-control-card"><div className="ms-control-orbit ms-orbit-one"/><div className="ms-control-orbit ms-orbit-two"/><div className="ms-control-copy"><div className="ms-eyebrow">{t.controlEyebrow}</div><h2>{t.controlTitle1}<br/><span>{t.controlTitle2}</span></h2><p>{t.controlDesc}</p><Link to="/register" className="ms-button ms-button-primary">{t.explore}<ArrowRight size={17}/></Link></div><div className="ms-control-visual"><div className="ms-control-screen"><div className="ms-screen-bar"><span/><span/><span/></div><div className="ms-screen-content"><div className="ms-screen-title">{t.monitor} <b>● {t.connected}</b></div><div className="ms-screen-wave">{Array.from({length:32},(_,i)=><i key={i}/>)}</div><div className="ms-screen-lines"><span/><span/><span/></div></div></div></div></div></section>
    <section className="ms-section ms-pricing" id="pricing"><div className="ms-container"><div className="ms-section-heading ms-pricing-heading"><div><div className="ms-eyebrow">{t.pricingEyebrow}</div><h2>{t.pricingTitle1}<br/><span>{t.pricingTitle2}</span></h2></div><p>{t.pricingDesc}</p></div><div className="ms-pricing-grid"><article className="ms-price-card"><div className="ms-plan-label">{t.freeLabel}</div><h3>{t.free}</h3><p>{t.freeDesc}</p><div className="ms-price"><strong>Rp0</strong><span>{t.forever}</span></div><div className="ms-channel-count">2 <span>{t.channels}</span></div><ul>{t.freeItems.map(x=><li key={x}><Check/>{x}</li>)}</ul><Link to="/register" className="ms-button ms-button-outline">{t.freeCta}<ArrowRight size={16}/></Link></article><article className="ms-price-card ms-price-featured"><div className="ms-price-glow"/><div className="ms-plan-top"><div className="ms-plan-label">{t.premiumLabel}</div><span className="ms-plan-badge">{t.popular}</span></div><h3>{t.premium}</h3><p>{t.premiumDesc}</p><div className="ms-price"><strong>Rp200.000</strong><span>{t.days}</span></div><div className="ms-channel-count">5 <span>{t.channels}</span></div><ul>{t.premiumItems.map(x=><li key={x}><Check/>{x}</li>)}</ul><Link to="/register" className="ms-button ms-button-primary">{t.premiumCta}<ArrowRight size={16}/></Link><small className="ms-price-footnote">{t.renew}</small></article></div></div></section>
    <section className="ms-section ms-faq" id="faq"><div className="ms-container ms-faq-inner"><div><div className="ms-eyebrow">{t.faqEyebrow}</div><h2>{t.faqTitle1}<br/><span>{t.faqTitle2}</span></h2><p>{t.faqDesc}</p><Link to="/login" className="ms-text-link">{t.existing}<ArrowRight size={15}/></Link></div><div className="ms-faq-list">{t.faqs.map(([q,a],i)=><article className={`ms-faq-item ${openFaq===i?"is-open":""}`} key={q}><button onClick={()=>setOpenFaq(openFaq===i?-1:i)} aria-expanded={openFaq===i}><span>{q}</span><ChevronDown size={18}/></button>{openFaq===i&&<p>{a}</p>}</article>)}</div></div></section>
    <section className="ms-final-cta"><div className="ms-container ms-final-cta-inner"><div className="ms-eyebrow">{t.ready}</div><h2>{t.ctaTitle1}<br/><span>{t.ctaTitle2}</span></h2><p>{t.ctaDesc}</p><Link to="/register" className="ms-button ms-button-primary ms-button-large">{t.ctaButton}<ArrowRight size={18}/></Link></div></section>
    <footer className="ms-footer"><div className="ms-container"><div className="ms-footer-main"><div><Brand/><p>{t.footer}</p></div><div className="ms-footer-links"><div><b>{t.product}</b><a href="#features">{t.nav[1]}</a><a href="#how-it-works">{t.how}</a><a href="#pricing">{t.nav[3]}</a></div><div><b>{t.account}</b><Link to="/login">{t.login}</Link><Link to="/register">{t.createAccount}</Link><a href="#faq">{t.help}</a></div><div className="ms-footer-legal"><b>{language === "en" ? "LEGAL" : "LEGAL"}</b><Link className="ms-footer-legal-link" to="/privacy-policy">{language === "en" ? "Privacy Policy" : "Kebijakan Privasi"}<span aria-hidden="true">↗</span></Link><Link className="ms-footer-legal-link" to="/terms-of-service">{language === "en" ? "Terms of Service" : "Ketentuan Layanan"}<span aria-hidden="true">↗</span></Link></div></div></div><div className="ms-footer-bottom"><span>© {new Date().getFullYear()} MultiStreams. All rights reserved.</span><span>{t.built} <span className="ms-footer-dot">●</span></span></div></div></footer>
  </main>;
}
