import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { addContentAsset, deleteContentAsset } from "@/lib/opening/settings";
import { isCompanySlug } from "@/data/companies";

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  let body: { company?: unknown; assetKey?: unknown; url?: unknown; label?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const assetKey = body.assetKey === "parking_image" ? "parking_image" : body.assetKey === "space_photo" ? "space_photo" : null;
  const url = typeof body.url === "string" ? body.url.trim() : "";

  if (!isCompanySlug(body.company)) {
    return NextResponse.json({ error: "유효하지 않은 회사입니다." }, { status: 400 });
  }
  if (!assetKey || !url) {
    return NextResponse.json({ error: "assetKey와 url이 필요합니다." }, { status: 400 });
  }

  try {
    await addContentAsset({
      company: body.company,
      assetKey,
      url,
      label: typeof body.label === "string" ? body.label : "",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("add opening asset failed:", err);
    return NextResponse.json({ error: "이미지 등록 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id가 필요합니다." }, { status: 400 });
  }

  try {
    await deleteContentAsset(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete opening asset failed:", err);
    return NextResponse.json({ error: "이미지 삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
