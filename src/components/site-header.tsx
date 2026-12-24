"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { VerseMark } from "@/components/ornaments";
import { Icon } from "@/components/icon";

const NAV = [
  { href: "/", label: "خانه" },
  { href: "/poets", label: "شاعران" },
  { href: "/search", label: "جست‌وجو" },
  { href: "/faal", label: "فال" },
  { href: "/favorites", label: "گنجینهٔ من" },
  { href: "/about", label: "درباره" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/poets") {
      return ["/poets", "/poet", "/book", "/read"].some(
        (part) => pathname === part || pathname.startsWith(`${part}/`),
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinks = NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setMenuOpen(false)}
      className={`nav-link ${isActive(item.href) ? "is-active" : ""}`}
      aria-current={isActive(item.href) ? "page" : undefined}
    >
      {item.label}
    </Link>
  ));

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand-link" aria-label="گنجینه، صفحهٔ خانه">
          <VerseMark size={28} className="text-gold-deep" />
          <span className="font-nastaliq text-xl leading-none">گنجینه</span>
        </Link>

        <nav className="desktop-nav" aria-label="ناوبری اصلی">
          {navLinks}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            onClick={toggle}
            className="icon-button"
            aria-label={theme === "night" ? "نمایش حالت کاغذ" : "نمایش حالت شب‌خوانی"}
            title={theme === "night" ? "حالت کاغذ" : "حالت شب‌خوانی"}
          >
            <Icon name={theme === "night" ? "sun" : "moon"} size={20} />
          </button>
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label={menuOpen ? "بستن فهرست" : "باز کردن فهرست"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="ناوبری موبایل">
          {navLinks}
        </nav>
      )}
    </header>
  );
}
