import Link from "next/link";
import { IslimiDivider } from "@/components/ornaments";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <IslimiDivider className="opacity-70" />
        <Link href="/about" className="footer-link">
          دربارهٔ گنجینه و منبع متن‌ها
        </Link>
        <p className="footer-note">گنجینه، کتابخانه‌ای برای شعر پارسی. بدون حساب، بدون آگهی.</p>
      </div>
    </footer>
  );
}
