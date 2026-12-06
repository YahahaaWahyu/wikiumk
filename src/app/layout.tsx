import type { Metadata } from "next";
import Image from "next/image";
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
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "id_ID",
    images: ["/images/campus-morning.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

const initFlags = `(function(){try{var d=document.documentElement;d.classList.add('js');var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm){d.classList.add('motion','is-preloading');}window.setTimeout(function(){d.classList.remove('is-preloading');},3000);var t=localStorage.getItem('theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||(t===null&&m))d.classList.add('dark');}catch(e){}})();`;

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
            <Image
              src="/logo/logo-dark.svg"
              alt=""
              width={94}
              height={36}
              unoptimized
              priority
              className="preloader__logo"
            />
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
