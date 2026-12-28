import "server-only";
import { createClient } from "@/lib/supabase/server";
import { OPENING_DEFAULTS, SHARED_VENUE_SCHEDULE, CS_MEDICAL_CONTENT_DEFAULTS } from "@/data/opening";
import type { CompanySlug } from "@/data/companies";

export type EventSettings = {
  title: string;
  venueName: string;
  venueDetail: string;
  venueAddress: string;
  eventDate: string;
  eventTimeLabel: string;
  rsvpDeadlineIso: string;
  rsvpEnabled: boolean;
  inviteMessage: string;
  signature: string;
  noFlowerNotice: string;
  parkingNotice: string;
  mapImageUrl: string;
  contactPhone: string;
  dinnerNotice: string;
};

export type ContentAsset = {
  id: string;
  assetKey: "space_photo" | "parking_image";
  url: string;
  label: string;
  sortOrder: number;
};

type EventSettingsRow = {
  title: string;
  venue_name: string;
  venue_detail: string;
  venue_address: string;
  event_date: string;
  event_time_label: string;
  rsvp_deadline: string;
  rsvp_enabled: boolean;
  invite_message: string;
  signature: string;
  no_flower_notice: string;
  parking_notice: string;
  map_image_url: string;
  contact_phone: string;
  dinner_notice: string;
};

// WIZ C&I는 이 파일의 데이터베이스 마이그레이션 이전부터 쓰이던 기본값을 그대로
// 유지한다(행이 없거나 비어 있을 때의 폴백).
//
// CS메디칼은 위즈씨엔아이와 같은 신사옥에 입주하므로 "행사 일정"(날짜/시간/장소)과
// "오시는 길"(주소/지도/주차 안내)은 위즈씨엔아이와 동일하게 공유한다(사용자 확인
// 완료). 행사명·초대 문구·서명·화환 사양 안내처럼 회사마다 다른 내용은 여전히
// 비워 두고 임의로 채우지 않는다.
function fallbackFor(company: CompanySlug) {
  return {
    title: company === "wiz_cni" ? OPENING_DEFAULTS.title : CS_MEDICAL_CONTENT_DEFAULTS.title,
    inviteMessage:
      company === "wiz_cni" ? OPENING_DEFAULTS.inviteMessage : CS_MEDICAL_CONTENT_DEFAULTS.inviteMessage,
    // CS메디칼 서명은 아직 받지 못했다 — 임의로 채우지 않는다.
    // 화환 사양 안내는 위즈씨엔아이와 동일한 문구를 쓰기로 함(사용자 확인 완료).
    signature: company === "wiz_cni" ? OPENING_DEFAULTS.signature : "",
    noFlowerNotice: OPENING_DEFAULTS.noFlowerNotice,
    contactPhone: company === "wiz_cni" ? OPENING_DEFAULTS.contactPhone : CS_MEDICAL_CONTENT_DEFAULTS.contactPhone,
    ...SHARED_VENUE_SCHEDULE,
  };
}

function rowToSettings(row: EventSettingsRow | null, company: CompanySlug): EventSettings {
  const fallback = fallbackFor(company);
  return {
    title: row?.title || fallback.title || "",
    venueName: row?.venue_name || fallback.venueName || "",
    venueDetail: row?.venue_detail ?? fallback.venueDetail ?? "",
    venueAddress: row?.venue_address ?? fallback.venueAddress ?? "",
    eventDate: row?.event_date || fallback.eventDate || "",
    eventTimeLabel: row?.event_time_label || fallback.eventTimeLabel || "",
    rsvpDeadlineIso: row?.rsvp_deadline || fallback.rsvpDeadlineIso || "",
    // 참석 회신 기능 자체는 두 회사 모두 동일하게 열어 둔다(사용자 확인 완료).
    rsvpEnabled: row?.rsvp_enabled ?? true,
    inviteMessage: row?.invite_message || fallback.inviteMessage || "",
    signature: row?.signature || fallback.signature || "",
    noFlowerNotice: row?.no_flower_notice ?? fallback.noFlowerNotice ?? "",
    parkingNotice: row?.parking_notice ?? fallback.parkingNotice ?? "",
    mapImageUrl: row?.map_image_url ?? fallback.mapImageUrl ?? "",
    contactPhone: row?.contact_phone ?? fallback.contactPhone ?? "",
    dinnerNotice: row?.dinner_notice ?? fallback.dinnerNotice ?? "",
  };
}

/** 공개 초청장 페이지 + 관리자 설정 화면에서 공용으로 쓰는 조회 함수. */
export async function getEventSettings(company: CompanySlug): Promise<EventSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("event_settings")
    .select(
      "title, venue_name, venue_detail, venue_address, event_date, event_time_label, rsvp_deadline, rsvp_enabled, invite_message, signature, no_flower_notice, parking_notice, map_image_url, contact_phone, dinner_notice"
    )
    .eq("company", company)
    .maybeSingle();

  return rowToSettings(data as EventSettingsRow | null, company);
}

export type EventSettingsInput = Partial<{
  title: string;
  venueName: string;
  venueDetail: string;
  venueAddress: string;
  eventDate: string;
  eventTimeLabel: string;
  rsvpDeadlineIso: string;
  rsvpEnabled: boolean;
  inviteMessage: string;
  signature: string;
  noFlowerNotice: string;
  parkingNotice: string;
  mapImageUrl: string;
  contactPhone: string;
  dinnerNotice: string;
}>;

/** 관리자 전용. 호출 전 requireAdmin()으로 권한을 확인한 뒤 사용한다. */
export async function updateEventSettings(company: CompanySlug, input: EventSettingsInput): Promise<void> {
  const supabase = await createClient();

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.title !== undefined) patch.title = input.title;
  if (input.venueName !== undefined) patch.venue_name = input.venueName;
  if (input.venueDetail !== undefined) patch.venue_detail = input.venueDetail;
  if (input.venueAddress !== undefined) patch.venue_address = input.venueAddress;
  if (input.eventDate !== undefined) patch.event_date = input.eventDate;
  if (input.eventTimeLabel !== undefined) patch.event_time_label = input.eventTimeLabel;
  if (input.rsvpDeadlineIso !== undefined) patch.rsvp_deadline = input.rsvpDeadlineIso;
  if (input.rsvpEnabled !== undefined) patch.rsvp_enabled = input.rsvpEnabled;
  if (input.inviteMessage !== undefined) patch.invite_message = input.inviteMessage;
  if (input.signature !== undefined) patch.signature = input.signature;
  if (input.noFlowerNotice !== undefined) patch.no_flower_notice = input.noFlowerNotice;
  if (input.parkingNotice !== undefined) patch.parking_notice = input.parkingNotice;
  if (input.mapImageUrl !== undefined) patch.map_image_url = input.mapImageUrl;
  if (input.contactPhone !== undefined) patch.contact_phone = input.contactPhone;
  if (input.dinnerNotice !== undefined) patch.dinner_notice = input.dinnerNotice;

  const { error } = await supabase.from("event_settings").update(patch).eq("company", company);
  if (error) throw error;
}

type ContentAssetRow = {
  id: string;
  asset_key: "space_photo" | "parking_image";
  url: string;
  label: string;
  sort_order: number;
};

export async function getContentAssets(
  company: CompanySlug,
  assetKey?: "space_photo" | "parking_image"
): Promise<ContentAsset[]> {
  const supabase = await createClient();
  let query = supabase
    .from("content_assets")
    .select("id, asset_key, url, label, sort_order")
    .eq("company", company)
    .order("sort_order", { ascending: true });

  if (assetKey) query = query.eq("asset_key", assetKey);

  const { data } = await query;
  return ((data ?? []) as ContentAssetRow[]).map((row) => ({
    id: row.id,
    assetKey: row.asset_key,
    url: row.url,
    label: row.label,
    sortOrder: row.sort_order,
  }));
}

/** 관리자 전용. */
export async function addContentAsset(input: {
  company: CompanySlug;
  assetKey: "space_photo" | "parking_image";
  url: string;
  label?: string;
  sortOrder?: number;
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("content_assets").insert({
    company: input.company,
    asset_key: input.assetKey,
    url: input.url,
    label: input.label ?? "",
    sort_order: input.sortOrder ?? 0,
  });
  if (error) throw error;
}

const OPENING_ASSETS_BUCKET = "opening-assets";

/** 관리자 전용. DB 행과 함께, 가능하면 Storage의 실제 파일도 함께 지운다. */
export async function deleteContentAsset(id: string): Promise<void> {
  const supabase = await createClient();

  const { data: asset } = await supabase
    .from("content_assets")
    .select("url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("content_assets").delete().eq("id", id);
  if (error) throw error;

  const marker = `/${OPENING_ASSETS_BUCKET}/`;
  const url = (asset as { url: string } | null)?.url;
  const path = url?.includes(marker) ? url.split(marker)[1] : null;
  if (path) {
    // 파일 삭제 실패는 조용히 무시한다 — DB 행 삭제(= 더는 화면에 노출되지 않음)가
    // 핵심이고, 고아 파일이 남아도 사용자에게 영향이 없다.
    await supabase.storage.from(OPENING_ASSETS_BUCKET).remove([path]);
  }
}
