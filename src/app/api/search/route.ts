import { NextRequest, NextResponse } from "next/server";
import { searchPoems } from "@/lib/ganjoor";

/** Server-side search proxy — keeps the API out of the browser. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const term = (q.get("term") ?? "").trim();
  const page = Number(q.get("page") ?? "1") || 1;
  const poetId = Number(q.get("poetId") ?? "0") || 0;
  const requestedType = Number(q.get("type") ?? "7");
  const type = [1, 2, 4, 7].includes(requestedType) ? requestedType : 7;

  if (!term) {
    return NextResponse.json({ poems: [], paging: null });
  }

  try {
    const result = await searchPoems({ term, page, pageSize: 10, poetId, type });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "جست‌وجو ناکام ماند" }, { status: 502 });
  }
}
