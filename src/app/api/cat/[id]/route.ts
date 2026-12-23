import { NextResponse } from "next/server";
import { getCat } from "@/lib/ganjoor";

/** Lazy tree expansion: returns one category with its children and poems. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const catId = Number(id);
  if (!Number.isFinite(catId)) {
    return NextResponse.json({ error: "شناسهٔ نامعتبر" }, { status: 400 });
  }
  try {
    const data = await getCat(catId, true);
    return NextResponse.json(data);
  } catch (err) {
    const status = err instanceof Error && "status" in err ? (err as { status: number }).status : 502;
    return NextResponse.json({ error: "دریافت اطلاعات ناکام ماند" }, { status: status === 404 ? 404 : 502 });
  }
}
