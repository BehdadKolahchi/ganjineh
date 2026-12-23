import type { Metadata } from "next";
import { FavoritesClient } from "@/app/favorites/favorites-client";

export const metadata: Metadata = {
  title: "گنجینهٔ من",
  description: "شعرهای نشان‌شده و تاریخچهٔ خواندن شما، در همین دستگاه و بدون حساب.",
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}
