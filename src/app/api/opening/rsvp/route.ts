import { NextResponse } from "next/server";
import { getEventSettings } from "@/lib/opening/settings";
import { createRsvp } from "@/lib/opening/rsvp";
import { validateRsvpInput, isRsvpOpen, type RsvpFormInput } from "@/lib/opening/validation";
import { checkRateLimit, getClientIp } from "@/lib/opening/rate-limit";
import { isCompanySlug } from "@/data/companies";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkRateLimit(`opening-rsvp:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 })) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 }
    );
  }

  let body: RsvpFormInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  if (!isCompanySlug(body.company)) {
    return NextResponse.json({ error: "유효하지 않은 초청장입니다." }, { status: 400 });
  }

  const settings = await getEventSettings(body.company);
  if (!isRsvpOpen(settings)) {
    return NextResponse.json(
      { error: "참석 여부 회신이 마감되었습니다. 문의사항은 담당자에게 연락해 주세요." },
      { status: 403 }
    );
  }

  const validated = validateRsvpInput(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const { id, editToken } = await createRsvp(validated.value);
    return NextResponse.json({ ok: true, id, editToken }, { status: 201 });
  } catch (err) {
    console.error("opening rsvp create failed:", err);
    return NextResponse.json(
      { error: "회신 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
