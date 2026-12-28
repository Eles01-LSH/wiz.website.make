import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { invalidateEditLink } from "@/lib/opening/rsvp";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await params;

  try {
    await invalidateEditLink(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("invalidate edit link failed:", err);
    return NextResponse.json({ error: "링크 무효화 중 오류가 발생했습니다." }, { status: 500 });
  }
}
