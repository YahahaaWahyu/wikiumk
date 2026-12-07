import type { Metadata } from "next";
import { Motion } from "@/components/Motion";
import { site } from "@/data/site";
import { azeretMono, switzer, zodiak } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.shortTitle}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  alternates: { canonical: "./" },
  // Gambar OG diambil dari berkas opengraph-image; openGraph.images yang
  // terisi pada segmen ini akan menimpa (mengabaikan) berkas tersebut.
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
  },
};

// Pengaman untuk bundle yang gagal dimuat. Polanya menitik setiap detik lalu
// berhenti begitu aplikasi menandai diri sudah boot, supaya timer tidak pernah
// mencabut penutup sebelum animasi siap seperti yang terjadi di jaringan lambat.
// shortcut: batasnya 15 detik, naikkan bila boot terukur lebih lambat dari itu.
const initFlags = `(function(){try{var d=document.documentElement;d.classList.add('js');var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm){d.classList.add('motion','is-preloading');var n=0,w=window.setInterval(function(){if(d.classList.contains('is-booted')){window.clearInterval(w);}else if(++n>=15){d.classList.remove('is-preloading','motion');window.clearInterval(w);}},1000);}var t=localStorage.getItem('theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||(t===null&&m))d.classList.add('dark');}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  description: site.description,
  url: site.url,
  publisher: {
    "@type": "EducationalOrganization",
    name: site.institution,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${switzer.variable} ${zodiak.variable} ${azeretMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initFlags }} />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>
        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel curtain__panel--accent" />
          <div className="curtain__panel curtain__panel--main" />
          <div className="curtain__progress" />
        </div>
        <div id="preloader" aria-hidden="true">
          <div className="preloader__panel preloader__panel--accent" />
          <div className="preloader__panel preloader__panel--main" />
          <div className="preloader__mark">
            <span className="preloader__count">00</span>
          </div>
        </div>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Motion />
      </body>
    </html>
  );
}
