import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { getEventSettings, updateEventSettings, type EventSettingsInput } from "@/lib/opening/settings";
import { isCompanySlug } from "@/data/companies";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const company = new URL(request.url).searchParams.get("company");
  if (!isCompanySlug(company)) {
    return NextResponse.json({ error: "유효하지 않은 회사입니다." }, { status: 400 });
  }

  const settings = await getEventSettings(company);
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const company = new URL(request.url).searchParams.get("company");
  if (!isCompanySlug(company)) {
    return NextResponse.json({ error: "유효하지 않은 회사입니다." }, { status: 400 });
  }

  let body: EventSettingsInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  if (body.rsvpDeadlineIso !== undefined && Number.isNaN(new Date(body.rsvpDeadlineIso).getTime())) {
    return NextResponse.json({ error: "회신 마감 시간 형식이 올바르지 않습니다." }, { status: 400 });
  }

  try {
    await updateEventSettings(company, body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("update opening settings failed:", err);
    return NextResponse.json({ error: "설정 저장 중 오류가 발생했습니다." }, { status: 500 });
  }
}
