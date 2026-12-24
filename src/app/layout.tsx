import type { Metadata, Viewport } from "next";
import { Vazirmatn, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-nastaliq",
  display: "swap",
  weight: ["400", "500"],
});

const SITE = "گنجینه";
const SITE_DESC = "کتابخانه‌ای آرام برای شعر پارسی. دیوان‌ها، فال، جست‌وجو و لحظه‌هایی برای خواندن.";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (BASE_PATH ? `https://behdadkolahchi.github.io${BASE_PATH}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE}، کتابخانهٔ شعر پارسی`,
    template: `%s، ${SITE}`,
  },
  description: SITE_DESC,
  openGraph: {
    title: `${SITE}، کتابخانهٔ شعر پارسی`,
    description: SITE_DESC,
    type: "website",
    locale: "fa_IR",
  },
  twitter: { card: "summary_large_image" },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ganjineh:theme');if(t==='night'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('theme-night');}}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3ead8" },
    { media: "(prefers-color-scheme: dark)", color: "#111321" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${nastaliq.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="grain min-h-dvh flex flex-col">
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-btn-bg focus:text-btn-fg focus:text-sm"
          >
            رفتن به محتوای اصلی
          </a>
          <SiteHeader />
          <main id="main-content" className="main-shell">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
