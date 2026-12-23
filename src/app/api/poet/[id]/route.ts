import { NextResponse } from "next/server";
import { getPoet } from "@/lib/ganjoor";

/** Server-side biography lookup for poet cards; no browser-to-API CORS. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const poetId = Number(id);
  if (!Number.isFinite(poetId)) {
    return NextResponse.json({ error: "شناسهٔ نامعتبر" }, { status: 400 });
  }
  try {
    const { poet } = await getPoet(poetId);
    return NextResponse.json({ poet });
  } catch (err) {
    const status = err instanceof Error && "status" in err ? (err as { status: number }).status : 502;
    return NextResponse.json(
      { error: status === 404 ? "شاعر یافت نشد" : "دریافت زندگی‌نامه ناکام ماند" },
      { status: status === 404 ? 404 : 502 },
    );
  }
}
