import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { adminUpdateRsvp, adminDeleteRsvp } from "@/lib/opening/rsvp";
import { NAME_REGEX, PHONE_REGEX, MAX_ATTENDEE_COUNT, ATTENDEE_COUNT_NOTE_MAX_LENGTH } from "@/data/opening";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await params;

  let body: {
    name?: unknown;
    organization?: unknown;
    phone?: unknown;
    attending?: unknown;
    attendeeCount?: unknown;
    attendeeCountNote?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const patch: Parameters<typeof adminUpdateRsvp>[1] = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!NAME_REGEX.test(name)) {
      return NextResponse.json({ error: "성함 형식이 올바르지 않습니다." }, { status: 400 });
    }
    patch.name = name;
  }
  if (body.organization !== undefined) patch.organization = String(body.organization).trim();
  if (body.phone !== undefined) {
    const phone = String(body.phone).trim();
    if (!PHONE_REGEX.test(phone)) {
      return NextResponse.json({ error: "휴대전화 번호 형식이 올바르지 않습니다." }, { status: 400 });
    }
    patch.phone = phone;
  }
  if (body.attending !== undefined) patch.attending = body.attending === true;
  if (body.attendeeCount !== undefined) {
    const attendeeCount = Number(body.attendeeCount);
    if (!Number.isInteger(attendeeCount) || attendeeCount < 1 || attendeeCount > MAX_ATTENDEE_COUNT) {
      return NextResponse.json(
        { error: `참석 인원은 1~${MAX_ATTENDEE_COUNT} 사이의 숫자여야 합니다.` },
        { status: 400 }
      );
    }
    patch.attendeeCount = attendeeCount;
  }
  if (body.attendeeCountNote !== undefined) {
    patch.attendeeCountNote = String(body.attendeeCountNote).trim().slice(0, ATTENDEE_COUNT_NOTE_MAX_LENGTH);
  }

  try {
    await adminUpdateRsvp(id, patch);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin update rsvp failed:", err);
    return NextResponse.json({ error: "수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await params;

  try {
    await adminDeleteRsvp(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin delete rsvp failed:", err);
    return NextResponse.json({ error: "삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
