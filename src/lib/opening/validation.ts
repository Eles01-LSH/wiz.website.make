import { NAME_REGEX, PHONE_REGEX, MAX_ATTENDEE_COUNT, ATTENDEE_COUNT_NOTE_MAX_LENGTH } from "@/data/opening";
import { isCompanySlug, type CompanySlug } from "@/data/companies";
import type { EventSettings } from "@/lib/opening/settings";

export type RsvpFormInput = {
  company?: unknown;
  name?: unknown;
  organization?: unknown;
  phone?: unknown;
  attending?: unknown;
  attendeeCount?: unknown;
  attendeeCountNote?: unknown;
  consent?: unknown;
};

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export type ValidatedRsvp = {
  company: CompanySlug;
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  attendeeCount: number;
  attendeeCountNote: string;
  consent: boolean;
};

/** 성공 시 검증된 값, 실패 시 사용자에게 보여줄 한국어 에러 메시지를 반환한다. */
export function validateRsvpInput(
  body: RsvpFormInput
): { ok: true; value: ValidatedRsvp } | { ok: false; error: string } {
  if (!isCompanySlug(body.company)) {
    return { ok: false, error: "유효하지 않은 초청장입니다." };
  }
  const company = body.company;
  const name = asTrimmedString(body.name);
  const organization = asTrimmedString(body.organization);
  const phone = asTrimmedString(body.phone);
  const attending = body.attending === true;
  const consent = body.consent === true;
  const rawAttendeeCount = Number(body.attendeeCount);
  const attendeeCount = Number.isInteger(rawAttendeeCount) ? rawAttendeeCount : 0;
  const attendeeCountNote = asTrimmedString(body.attendeeCountNote).slice(0, ATTENDEE_COUNT_NOTE_MAX_LENGTH);

  if (!name) return { ok: false, error: "성함을 입력해 주세요." };
  if (!NAME_REGEX.test(name)) {
    return { ok: false, error: "성함은 한글 또는 영문 2자 이상으로 입력해 주세요." };
  }
  if (!phone) return { ok: false, error: "휴대전화 번호를 입력해 주세요." };
  if (!PHONE_REGEX.test(phone)) {
    return {
      ok: false,
      error: "휴대전화 번호 형식이 올바르지 않습니다. 하이픈(-) 없이 숫자만 입력해 주세요. (예: 01012345678)",
    };
  }
  if (attending && (attendeeCount < 1 || attendeeCount > MAX_ATTENDEE_COUNT)) {
    return {
      ok: false,
      error: `참석 인원(본인 포함)은 1명에서 ${MAX_ATTENDEE_COUNT}명(${MAX_ATTENDEE_COUNT}명 이상 포함) 중에서 선택해 주세요.`,
    };
  }
  if (!consent) {
    return { ok: false, error: "개인정보 수집 및 이용에 동의해 주세요." };
  }

  return {
    ok: true,
    value: {
      company,
      name,
      organization,
      phone,
      attending,
      attendeeCount: attending ? attendeeCount : 0,
      attendeeCountNote: attending && attendeeCount === MAX_ATTENDEE_COUNT ? attendeeCountNote : "",
      consent,
    },
  };
}

/** Asia/Seoul 기준, 서버에서 마감 시간을 검증한다. */
export function isRsvpOpen(settings: EventSettings, now: Date = new Date()): boolean {
  if (!settings.rsvpEnabled) return false;
  const deadline = new Date(settings.rsvpDeadlineIso);
  if (Number.isNaN(deadline.getTime())) return true;
  return now.getTime() < deadline.getTime();
}
