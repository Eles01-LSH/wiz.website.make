-- WIZ CNI 초청장(/invitation, /invitation/cs-medical) — Supabase 스키마 + RLS 정책
-- Supabase 대시보드 > SQL Editor 에서 전체를 한 번에 실행하세요.
-- (이미 실행한 뒤 다시 실행해도 안전하도록 IF NOT EXISTS / ON CONFLICT로 작성했습니다.)
--
-- 여러 회사(현재: 위즈씨엔아이 wiz_cni, CS메디칼 cs_medical)의 초청장을 한 관리자
-- 화면에서 관리하기 위해 event_settings / content_assets / rsvp_responses 모두
-- company 컬럼으로 구분합니다.
--
-- 참고: 2026-11-23 기준 운영 Supabase에는 이 세 테이블이 아직 하나도 없는 상태에서
-- 이 다회사 구조로 새로 설계했습니다. 따라서 "기존 위즈씨엔아이 데이터를 company
-- 컬럼 없는 상태에서 이관"하는 마이그레이션은 필요하지 않습니다 — 이 파일을 그대로
-- 실행하면 됩니다. (나중에 실제로 응답이 쌓인 뒤 이 파일을 다시 열어본다면, 반드시
-- 기존 행의 출처를 확인한 뒤 company를 채우세요 — 확인되지 않은 행을 임의로
-- wiz_cni/cs_medical 중 하나로 단정 짓지 마세요.)
--
-- 관리자 인증은 기존 schema.sql의 admin_users / is_admin()을 그대로 재사용합니다.
-- 이 파일을 실행하기 전에 schema.sql이 먼저 적용되어 있어야 합니다.

create extension if not exists pgcrypto;

-- ============================================================
-- 1. event_settings: 회사별 행사 정보/문구/대관 상태 (회사당 한 행)
-- ============================================================
create table if not exists public.event_settings (
  company text primary key check (company in ('wiz_cni', 'cs_medical')),
  title text not null default '',
  venue_name text not null default '',
  venue_detail text not null default '',
  venue_address text not null default '',
  event_date date not null default '2099-01-01',
  event_time_label text not null default '',
  rsvp_deadline timestamptz not null default '2099-01-01T00:00:00+09:00',
  rsvp_enabled boolean not null default false,
  invite_message text not null default '',
  signature text not null default '',
  no_flower_notice text not null default '',
  parking_notice text not null default '',
  map_image_url text not null default '',
  contact_phone text not null default '',
  dinner_notice text not null default '',
  updated_at timestamptz not null default now()
);

-- 이미 생성된 테이블에도 안전하게 반영되도록(이 파일을 다시 실행하는 경우) 컬럼을
-- 명시적으로 추가한다. create table if not exists는 기존 테이블에 새 컬럼을
-- 추가해주지 않기 때문이다.
alter table public.event_settings
  add column if not exists contact_phone text not null default '';
alter table public.event_settings
  add column if not exists dinner_notice text not null default '';

insert into public.event_settings (
  company, title, venue_name, venue_detail, venue_address, event_date, event_time_label,
  rsvp_deadline, rsvp_enabled, invite_message, signature, no_flower_notice, parking_notice,
  map_image_url, contact_phone, dinner_notice
) values (
  'wiz_cni',
  '㈜위즈씨엔아이 신사옥 개소식',
  '광주 첨단 리채비즈타워',
  'A동 603호',
  '전남광주통합특별시 북구 첨단연신로 45',
  '2026-12-05',
  '오후 4시부터',
  '2026-12-05T16:00:00+09:00',
  true,
  '안녕하십니까.
㈜위즈씨엔아이입니다.

2002년 첫걸음을 내디딘 이후,
많은 분들의 관심과 성원 속에
오늘의 위즈씨엔아이로 성장할 수 있었습니다.

이제 더 넓은 공간에서,
더 큰 가능성을 향한 새로운 시작을 준비합니다.

그 뜻깊은 첫날,
소중한 분들을 모시고 기쁨을 함께 나누고자 합니다.

바쁘시더라도 잠시 들러
새로운 출발을 축하해 주시면 감사하겠습니다.',
  '㈜위즈씨엔아이 대표이사 변경덕 드림',
  '축하의 마음만 감사히 받겠습니다.
화환은 정중히 사양하오니 너른 양해 부탁드립니다.',
  '지하 주차장 이용 가능 (2시간 무료)',
  '/invitation/map.png',
  '',
  '오후 4시부터 마련된 만찬에 함께해 주시기 바랍니다.'
)
on conflict (company) do nothing;

-- 이미 이 파일을 실행해 행이 먼저 생겼던 경우(=위 insert가 on conflict로
-- 건너뛰어진 경우)에도 문의 번호/만찬 안내만큼은 반영되도록, 비어있을 때만 채운다.
-- (관리자가 이미 다른 값으로 설정해 두었다면 덮어쓰지 않는다.)
update public.event_settings
  set contact_phone = ''
  where company = 'wiz_cni' and contact_phone = '';

update public.event_settings
  set dinner_notice = '오후 4시부터 마련된 만찬에 함께해 주시기 바랍니다.'
  where company = 'wiz_cni' and dinner_notice = '';

-- CS메디칼: 위즈씨엔아이와 같은 신사옥에 입주하므로 행사 일정(날짜/시간/장소),
-- 오시는 길(주소/지도/주차 안내), 참석 회신 기능, 화환 사양 안내 문구는 위즈씨엔아이와
-- 동일하게 둔다(사용자 확인 완료). 행사명/초대 문구는 담당자가 전달한 내용을 그대로
-- 반영했다(초대의 글 제목은 회사별 문구라 코드의 OpeningTheme.invitationHeadline에서
-- 관리하며, 본문 첫 문단과 중복되지 않도록 본문에서는 뺐다). 서명/사진은 아직
-- 확정되지 않았으므로 비워 두고, 담당자가 관리자 화면(회사 선택: CS메디칼)에서 직접
-- 입력하면 된다.
insert into public.event_settings (
  company, title, venue_name, venue_detail, venue_address, event_date, event_time_label,
  rsvp_deadline, rsvp_enabled, invite_message, no_flower_notice, parking_notice, map_image_url,
  contact_phone, dinner_notice
) values (
  'cs_medical',
  '(주)씨에스메디칼 광주지사 개소식',
  '광주 첨단 리채비즈타워',
  'A동 603호',
  '전남광주통합특별시 북구 첨단연신로 45',
  '2026-12-05',
  '오후 4시부터',
  '2026-12-05T16:00:00+09:00',
  true,
  '지난 2월의 시련과 아픔을 딛고, 여러분의 따뜻한 격려와
응원 덕분에 저희가 다시 힘차게 일어설 수 있었습니다.

위기를 기회로 바꾸어 더 크게 성장할 수 있도록,
산학협력 및 R&D 지원사업의 거점이 될 광주지사의 새 출발을
함께 축하해주시길 바랍니다.',
  '축하의 마음만 감사히 받겠습니다.
화환은 정중히 사양하오니 너른 양해 부탁드립니다.',
  '지하 주차장 이용 가능 (2시간 무료)',
  '/invitation/map.png',
  '',
  '오후 4시부터 마련된 만찬에 함께해 주시기 바랍니다.'
)
on conflict (company) do nothing;

-- 이미 이 파일을 실행해 CS메디칼 행이 먼저 생겼던 경우에도, 아래 값들만큼은
-- 비어있을 때 채워 넣는다(관리자가 이미 다른 값으로 바꿔 두었다면 덮어쓰지 않음).
update public.event_settings
  set contact_phone = ''
  where company = 'cs_medical' and contact_phone = '';

update public.event_settings
  set dinner_notice = '오후 4시부터 마련된 만찬에 함께해 주시기 바랍니다.'
  where company = 'cs_medical' and dinner_notice = '';

update public.event_settings
  set invite_message = '지난 2월의 시련과 아픔을 딛고, 여러분의 따뜻한 격려와
응원 덕분에 저희가 다시 힘차게 일어설 수 있었습니다.

위기를 기회로 바꾸어 더 크게 성장할 수 있도록,
산학협력 및 R&D 지원사업의 거점이 될 광주지사의 새 출발을
함께 축하해주시길 바랍니다.'
  where company = 'cs_medical'
    and invite_message = '더 큰 도약을 위한 새로운 출발에 귀하를 초대합니다.

지난 2월의 시련과 아픔을 딛고, 여러분의 따뜻한 격려와
응원 덕분에 저희가 다시 힘차게 일어설 수 있었습니다.

위기를 기회로 바꾸어 더 크게 성장할 수 있도록,
산학협력 및 R&D 지원사업의 거점이 될 광주지사의 새 출발을
함께 축하해주시길 바랍니다.';

update public.event_settings
  set no_flower_notice = '축하의 마음만 감사히 받겠습니다.
화환은 정중히 사양하오니 너른 양해 부탁드립니다.'
  where company = 'cs_medical' and no_flower_notice = '';

alter table public.event_settings enable row level security;

drop policy if exists "anyone can read event settings" on public.event_settings;
create policy "anyone can read event settings"
  on public.event_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admins can update event settings" on public.event_settings;
create policy "admins can update event settings"
  on public.event_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- 2. content_assets: 회사별 공간 사진 / 주차 안내 이미지
-- ============================================================
create table if not exists public.content_assets (
  id uuid primary key default gen_random_uuid(),
  company text not null default 'wiz_cni' check (company in ('wiz_cni', 'cs_medical')),
  asset_key text not null check (asset_key in ('space_photo', 'parking_image')),
  url text not null,
  label text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists content_assets_company_key_sort_idx
  on public.content_assets (company, asset_key, sort_order);

alter table public.content_assets enable row level security;

drop policy if exists "anyone can read content assets" on public.content_assets;
create policy "anyone can read content assets"
  on public.content_assets
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admins can manage content assets" on public.content_assets;
create policy "admins can manage content assets"
  on public.content_assets
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- 3. rsvp_responses: 회사별 행사 참석 여부 회신
--    - 일반 방문자: INSERT만 가능 (RLS로 제한된 값만 허용)
--    - 수정 링크(토큰) 기반 수정/조회는 서버가 service-role 키로 처리한다
--      (해시된 토큰 비교는 RLS 정책으로 표현할 수 없으므로, 토큰 검증은
--       애플리케이션 레이어에서 하고 이후 DB 접근은 service-role로 수행 —
--       lib/supabase/admin.ts의 createAdminClient() 참고).
--    - 관리자: SELECT/UPDATE/DELETE 가능 (company로 필터링은 조회 쿼리에서 처리)
-- ============================================================
create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  -- 과거 데이터(= company 미지정 상태로 들어온 행)와의 안전망으로만 기본값을 두되,
  -- 애플리케이션 코드는 모든 insert에서 company를 명시적으로 지정한다.
  company text not null default 'wiz_cni' check (company in ('wiz_cni', 'cs_medical')),
  name text not null,
  organization text not null default '',
  phone text not null,
  attending boolean not null,
  -- 참석 인원(본인 포함). 참석이면 1~4(4=4명 이상), 불참이면 0이어야 한다.
  attendee_count smallint not null default 1 check (attendee_count >= 0 and attendee_count <= 4),
  -- attendee_count가 4("4명 이상")일 때만 쓰는 보충 입력칸 — 실제 인원수를 자유 텍스트로 받는다.
  attendee_count_note text not null default '',
  consent boolean not null default false,
  edit_token_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvp_attendee_count_matches_attending check (
    (attending and attendee_count between 1 and 4)
    or (not attending and attendee_count = 0)
  )
);

-- 이미 생성된 테이블에도 안전하게 반영되도록(이 파일을 다시 실행하는 경우) 컬럼을
-- 명시적으로 추가한다. create table if not exists는 기존 테이블에 새 컬럼을
-- 추가해주지 않기 때문이다.
alter table public.rsvp_responses
  add column if not exists attendee_count_note text not null default '';

create index if not exists rsvp_responses_company_created_at_idx
  on public.rsvp_responses (company, created_at desc);

alter table public.rsvp_responses enable row level security;

drop policy if exists "public can insert rsvp" on public.rsvp_responses;
create policy "public can insert rsvp"
  on public.rsvp_responses
  for insert
  to anon, authenticated
  with check (
    consent = true
    and coalesce(char_length(edit_token_hash), 0) > 20
    and company in ('wiz_cni', 'cs_medical')
  );

drop policy if exists "admins can select rsvp" on public.rsvp_responses;
create policy "admins can select rsvp"
  on public.rsvp_responses
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins can update rsvp" on public.rsvp_responses;
create policy "admins can update rsvp"
  on public.rsvp_responses
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins can delete rsvp" on public.rsvp_responses;
create policy "admins can delete rsvp"
  on public.rsvp_responses
  for delete
  to authenticated
  using (public.is_admin());
