import type { Metadata } from "next";
import { SearchClient } from "@/app/search/search-client";
import { getCenturies, type Poet } from "@/lib/ganjoor";

export const metadata: Metadata = {
  title: "جست‌وجو",
  description: "جست‌وجوی متن در شعرها",
};

export const revalidate = 604800;

export default async function SearchPage() {
  let poets: Poet[] = [];
  try {
    const centuries = await getCenturies();
    const poetMap = new Map<number, Poet>();
    for (const group of centuries) {
      for (const poet of group.poets ?? []) poetMap.set(poet.id, poet);
    }
    poets = [...poetMap.values()];
  } catch {
    // The form still works without the poet filter when the directory is unavailable.
  }

  return <SearchClient poets={poets} />;
}
