import "server-only";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateEditToken, hashEditToken } from "@/lib/opening/token";
import { MAX_ATTENDEE_COUNT } from "@/data/opening";
import type { CompanySlug } from "@/data/companies";

export type RsvpResponse = {
  id: string;
  company: CompanySlug;
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  /** 참석 인원(본인 포함). 불참이면 0. */
  attendeeCount: number;
  /** attendeeCount가 "4명 이상"일 때 입력한 실제 인원수(자유 텍스트). 그 외엔 빈 문자열. */
  attendeeCountNote: string;
  consent: boolean;
  hasActiveEditLink: boolean;
  createdAt: string;
  updatedAt: string;
};

type RsvpRow = {
  id: string;
  company: CompanySlug;
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  attendee_count: number;
  attendee_count_note: string;
  consent: boolean;
  edit_token_hash: string | null;
  created_at: string;
  updated_at: string;
};

function rowToRsvp(row: RsvpRow): RsvpResponse {
  return {
    id: row.id,
    company: row.company,
    name: row.name,
    organization: row.organization,
    phone: row.phone,
    attending: row.attending,
    attendeeCount: row.attendee_count,
    attendeeCountNote: row.attendee_count_note,
    consent: row.consent,
    hasActiveEditLink: Boolean(row.edit_token_hash),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type RsvpInput = {
  company: CompanySlug;
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  /** 참석 인원(본인 포함, 1명 이상). 불참이면 저장 시 0으로 처리된다. */
  attendeeCount: number;
  /** attendeeCount가 "4명 이상"일 때만 쓰는 실제 인원수 보충 입력. */
  attendeeCountNote: string;
  consent: boolean;
};

/**
 * 공개 제출. anon RLS 정책(consent=true, edit_token_hash 존재, company가 유효한 값)으로
 * 보호되는 일반 클라이언트를 사용한다 (registrations 테이블의 addRegistration과 동일한 패턴).
 * 반환값의 editToken은 이 호출 안에서만 평문으로 존재하고 DB에는 해시만 저장된다.
 */
export async function createRsvp(
  input: RsvpInput
): Promise<{ id: string; editToken: string }> {
  const supabase = await createClient();
  const editToken = generateEditToken();
  const editTokenHash = hashEditToken(editToken);
  // anon 역할에는 SELECT 정책이 없어 insert().select()로 되돌려받을 수 없으므로,
  // id를 미리 생성해서 그대로 써넣는다 (RETURNING도 SELECT 정책의 적용을 받기 때문).
  const id = randomUUID();

  const { error } = await supabase.from("rsvp_responses").insert({
    id,
    company: input.company,
    name: input.name,
    organization: input.organization,
    phone: input.phone,
    attending: input.attending,
    attendee_count: input.attending ? input.attendeeCount : 0,
    attendee_count_note: input.attending ? input.attendeeCountNote : "",
    consent: input.consent,
    edit_token_hash: editTokenHash,
  });

  if (error) throw error;

  return { id, editToken };
}

/**
 * 수정 링크(토큰) 소지자 조회/수정. 해시 비교는 RLS로 표현할 수 없으므로
 * service-role 클라이언트로 직접 조회한다 — 접근 제어는 토큰 자체(추측 불가능한
 * 256bit 값)와 해시 비교가 담당하며, 이 함수 밖으로 평문 토큰이 노출되지 않는다.
 */
export async function getRsvpByEditToken(token: string): Promise<RsvpResponse | null> {
  const supabase = createAdminClient();
  const tokenHash = hashEditToken(token);

  const { data } = await supabase
    .from("rsvp_responses")
    .select("*")
    .eq("edit_token_hash", tokenHash)
    .maybeSingle();

  if (!data) return null;
  return rowToRsvp(data as RsvpRow);
}

export async function updateRsvpByEditToken(
  token: string,
  input: RsvpInput
): Promise<RsvpResponse | null> {
  const supabase = createAdminClient();
  const tokenHash = hashEditToken(token);

  const { data: existing } = await supabase
    .from("rsvp_responses")
    .select("id")
    .eq("edit_token_hash", tokenHash)
    .maybeSingle();

  if (!existing) return null;

  const { data, error } = await supabase
    .from("rsvp_responses")
    .update({
      name: input.name,
      organization: input.organization,
      phone: input.phone,
      attending: input.attending,
      attendee_count: input.attending ? input.attendeeCount : 0,
      attendee_count_note: input.attending ? input.attendeeCountNote : "",
      consent: input.consent,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error) throw error;
  return rowToRsvp(data as RsvpRow);
}

/** 관리자 전용 목록. is_admin() RLS 정책으로 보호된다. company 생략 시 전체 회사. */
export async function listRsvps(company?: CompanySlug): Promise<RsvpResponse[]> {
  const supabase = await createClient();
  let query = supabase.from("rsvp_responses").select("*").order("created_at", { ascending: false });
  if (company) query = query.eq("company", company);

  const { data, error } = await query;

  if (error) throw error;
  return ((data ?? []) as RsvpRow[]).map(rowToRsvp);
}

export async function getRsvpStats(company?: CompanySlug) {
  const rsvps = await listRsvps(company);
  const attending = rsvps.filter((r) => r.attending);
  const notAttending = rsvps.filter((r) => !r.attending);
  const totalAttendees = attending.reduce((sum, r) => sum + r.attendeeCount, 0);

  return {
    total: rsvps.length,
    attending: attending.length,
    notAttending: notAttending.length,
    totalAttendees,
  };
}

/** 관리자 전용. */
export async function adminUpdateRsvp(
  id: string,
  input: Partial<RsvpInput>
): Promise<void> {
  const supabase = await createClient();
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.name !== undefined) patch.name = input.name;
  if (input.organization !== undefined) patch.organization = input.organization;
  if (input.phone !== undefined) patch.phone = input.phone;
  if (input.attending !== undefined) patch.attending = input.attending;
  if (input.attendeeCount !== undefined) patch.attendee_count = input.attendeeCount;
  if (input.attendeeCountNote !== undefined) patch.attendee_count_note = input.attendeeCountNote;

  // DB 체크 제약(불참이면 attendee_count=0, 참석이면 1 이상)을 어기지 않도록,
  // attending을 끄는 변경에는 인원수도 함께 0으로, 보충 입력칸도 비움으로 맞춰 보낸다.
  if (input.attending === false) {
    patch.attendee_count = 0;
    patch.attendee_count_note = "";
  } else if (input.attending === true && input.attendeeCount === undefined) {
    patch.attendee_count = 1;
  }
  // "4명 이상"이 아니게 되면 보충 입력칸은 의미가 없으므로 비운다.
  if (input.attendeeCount !== undefined && input.attendeeCount < MAX_ATTENDEE_COUNT) {
    patch.attendee_count_note = "";
  }

  const { error } = await supabase.from("rsvp_responses").update(patch).eq("id", id);
  if (error) throw error;
}

/** 관리자 전용. */
export async function adminDeleteRsvp(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("rsvp_responses").delete().eq("id", id);
  if (error) throw error;
}

/** 관리자 전용. 방문자가 발급받은 수정 링크를 무효화한다(해시를 null로 비움). */
export async function invalidateEditLink(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("rsvp_responses")
    .update({ edit_token_hash: null })
    .eq("id", id);
  if (error) throw error;
}
