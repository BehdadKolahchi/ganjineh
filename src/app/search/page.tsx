import type { Metadata } from "next";
import { SearchClient } from "@/app/search/search-client";

export const metadata: Metadata = {
  title: "جست‌وجو",
  description: "جست‌وجوی متن در شعرها",
};

export default function SearchPage() {
  return <SearchClient />;
}
