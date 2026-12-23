import { NextRequest, NextResponse } from "next/server";
import { getHafezFaal, getRandomPoem } from "@/lib/ganjoor";

/**
 * Random-verse endpoint. source=hafez uses the classic فال حافظ
 * endpoint; source=any draws a random poem from all of Ganjoor.
 * no-store: every request must draw a fresh card.
 */
export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("source") ?? "hafez";
  try {
    const poem = source === "any" ? await getRandomPoem(0) : await getHafezFaal();
    return NextResponse.json(poem, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "فال نگشود" }, { status: 502 });
  }
}
