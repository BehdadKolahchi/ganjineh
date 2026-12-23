import type { Metadata } from "next";
import { FaalClient } from "@/app/faal/faal-client";

export const metadata: Metadata = {
  title: "فال حافظ",
  description: "یک بیت تصادفی از دیوان حافظ؛ فال بگیرید و دوباره برزنید.",
};

export default function FaalPage() {
  return <FaalClient />;
}
