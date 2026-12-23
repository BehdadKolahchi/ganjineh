import Link from "next/link";
import { Icon } from "@/components/icon";

export default function NotFound() {
  return (
    <div className="not-found">
      <Icon name="book" size={34} className="mx-auto mb-5 text-gold" />
      <h1 className="page-title">اینجا چیزی نیست</h1>
      <p className="page-description">صفحه‌ای که می‌خواستید در گنجینه یافت نشد. شاید نشانی را از جایی دیگر آورده‌اید.</p>
      <Link href="/" className="button-secondary"><Icon name="previous" size={16} />بازگشت به خانه</Link>
    </div>
  );
}
