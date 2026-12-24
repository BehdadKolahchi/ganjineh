import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";

export const metadata: Metadata = {
  title: "دربارهٔ گنجینه",
  description: "دربارهٔ گنجینه، منبع متن‌ها و شیوهٔ نمایش شعر پارسی",
};

export default function AboutPage() {
  return (
    <div className="page-narrow">
      <header className="page-header">
        <p className="page-kicker">دربارهٔ این کتابخانه</p>
        <h1 className="page-title">دربارهٔ گنجینه</h1>
        <p className="page-description">کتابخانه‌ای آرام برای خواندن شعر پارسی، بدون حساب کاربری و بدون آگهی.</p>
      </header>

      <article className="prose">
        <section>
          <h2>این کتابخانه</h2>
          <p>گنجینه برای خواندن و گشتن میان شعر ساخته شده است. صفحه‌های شاعر، کتاب و خوانش شعر به‌ترتیب دسته‌بندی شده‌اند تا مسیر خواندن روشن بماند.</p>
        </section>
        <section>
          <h2>متن‌ها و داده‌ها</h2>
          <p>شاعرها، زندگینامه‌ها، کتاب‌ها، شعرها، نتایج جست‌وجو و فال از <a href="https://ganjoor.net" target="_blank" rel="noreferrer">گنجور</a> دریافت می‌شوند.</p>
          <p>گنجینه یک وب‌سایت ثابت است که روی GitHub Pages میزبانی می‌شود و سرور جداگانه‌ای ندارد. بنابراین مرورگر شما درخواست‌های داده را مستقیماً از <a href="https://api.ganjoor.net" target="_blank" rel="noreferrer">API عمومی گنجور</a> می‌گیرد.</p>
        </section>
        <section>
          <h2>نشان‌شده‌ها و تاریخچه</h2>
          <p>نشان‌شده‌ها، آخرین شعرهای خوانده‌شده و تنظیم روشن یا تاریک در <span dir="ltr">localStorage</span> همین دستگاه ذخیره می‌شوند. این اطلاعات با حساب کاربری همگام نمی‌شوند.</p>
          <p>برای پاک کردن آنها از <Link href="/favorites">گنجینهٔ من</Link> اقدام کنید.</p>
        </section>
      </article>

      <div className="home-actions">
        <Link href="/poets" className="button-primary"><Icon name="book" size={18} />ورود به کتابخانه</Link>
        <Link href="/faal" className="button-secondary">گرفتن فال حافظ</Link>
      </div>
    </div>
  );
}
