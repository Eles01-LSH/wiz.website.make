import { NextResponse } from "next/server";
import { getEventSettings } from "@/lib/opening/settings";
import { getRsvpByEditToken, updateRsvpByEditToken } from "@/lib/opening/rsvp";
import { validateRsvpInput, isRsvpOpen, type RsvpFormInput } from "@/lib/opening/validation";
import { checkRateLimit, getClientIp } from "@/lib/opening/rate-limit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  if (!token) {
    return NextResponse.json({ error: "유효하지 않은 수정 링크입니다." }, { status: 400 });
  }

  const rsvp = await getRsvpByEditToken(token);
  if (!rsvp || !rsvp.hasActiveEditLink) {
    return NextResponse.json(
      { error: "유효하지 않거나 무효화된 수정 링크입니다. 관리자에게 문의해 주세요." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    name: rsvp.name,
    organization: rsvp.organization,
    phone: rsvp.phone,
    attending: rsvp.attending,
    attendeeCount: rsvp.attendeeCount,
    attendeeCountNote: rsvp.attendeeCountNote,
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const ip = getClientIp(request);

  if (!checkRateLimit(`opening-rsvp-edit:${ip}`, { limit: 10, windowMs: 10 * 60 * 1000 })) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 }
    );
  }

  if (!token) {
    return NextResponse.json({ error: "유효하지 않은 수정 링크입니다." }, { status: 400 });
  }

  const existing = await getRsvpByEditToken(token);
  if (!existing || !existing.hasActiveEditLink) {
    return NextResponse.json(
      { error: "유효하지 않거나 무효화된 수정 링크입니다. 관리자에게 문의해 주세요." },
      { status: 404 }
    );
  }

  const settings = await getEventSettings(existing.company);
  if (!isRsvpOpen(settings)) {
    return NextResponse.json(
      { error: "참석 여부 회신 마감 시간이 지나 더 이상 수정할 수 없습니다. 담당자에게 문의해 주세요." },
      { status: 403 }
    );
  }

  let body: RsvpFormInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  // 수정 시 회사 구분은 토큰이 가리키는 기존 응답에서 그대로 가져온다 — 클라이언트가
  // 보낸 값으로 회사를 바꿀 수 없게 한다.
  const validated = validateRsvpInput({ ...body, company: existing.company });
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const updated = await updateRsvpByEditToken(token, validated.value);
    if (!updated) {
      return NextResponse.json({ error: "유효하지 않은 수정 링크입니다." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("opening rsvp update failed:", err);
    return NextResponse.json(
      { error: "수정 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
