// 개소식 초청장(/invitation) 고정 정보.
// event_settings 테이블에 저장된 값이 "우선"이며, 여기 있는 값은 그 행이
// 아직 없거나 비어 있을 때 쓰이는 기본값/placeholder다.
// 미확정 정보(상세 주소/호실, 주차 안내 등)는 빈 문자열로 두고 관리자 설정
// 화면(/admin/opening/settings)에서 입력하면 된다.

export const OPENING_DEFAULTS = {
  title: "㈜위즈씨엔아이 신사옥 개소식",
  venueName: "광주 첨단 리채비즈타워",
  venueDetail: "A동 603호",
  venueAddress: "전남광주통합특별시 북구 첨단연신로 45",
  eventDate: "2026-12-05",
  eventTimeLabel: "오후 4시부터",
  rsvpDeadlineIso: "2026-12-05T16:00:00+09:00",
  inviteMessage: `안녕하십니까.
㈜위즈씨엔아이입니다.

2002년 첫걸음을 내디딘 이후,
많은 분들의 관심과 성원 속에
오늘의 위즈씨엔아이로 성장할 수 있었습니다.

이제 더 넓은 공간에서,
더 큰 가능성을 향한 새로운 시작을 준비합니다.

그 뜻깊은 첫날,
소중한 분들을 모시고 기쁨을 함께 나누고자 합니다.

바쁘시더라도 잠시 들러
새로운 출발을 축하해 주시면 감사하겠습니다.`,
  signature: "㈜위즈씨엔아이 대표이사 변경덕 드림",
  noFlowerNotice: `축하의 마음만 감사히 받겠습니다.
화환은 정중히 사양하오니 너른 양해 부탁드립니다.`,
  parkingNotice: "지하 주차장 이용 가능 (2시간 무료)",
  mapImageUrl: "/invitation/map.png",
  contactPhone: "",
  dinnerNotice: "오후 4시부터 마련된 만찬에 함께해 주시기 바랍니다.",
} as const;

// CS메디칼 등 같은 건물에서 함께 입주/개소하는 회사의 "행사 일정"/"오시는 길"
// 기본값. 위즈씨엔아이와 같은 신사옥이므로 날짜/시간/장소/지도/주차 안내를
// 그대로 공유한다 (행사명, 초대 문구, 서명, 화환 사양 안내는 회사마다 다르므로
// 공유하지 않는다).
export const SHARED_VENUE_SCHEDULE = {
  venueName: OPENING_DEFAULTS.venueName,
  venueDetail: OPENING_DEFAULTS.venueDetail,
  venueAddress: OPENING_DEFAULTS.venueAddress,
  eventDate: OPENING_DEFAULTS.eventDate,
  eventTimeLabel: OPENING_DEFAULTS.eventTimeLabel,
  rsvpDeadlineIso: OPENING_DEFAULTS.rsvpDeadlineIso,
  parkingNotice: OPENING_DEFAULTS.parkingNotice,
  mapImageUrl: OPENING_DEFAULTS.mapImageUrl,
  dinnerNotice: OPENING_DEFAULTS.dinnerNotice,
} as const;

// CS메디칼 전용 콘텐츠. 담당자가 보내준 행사명/초대 문구를 그대로 반영한다.
// 서명·화환 사양 안내는 아직 받지 못했으므로 비워 둔다.
export const CS_MEDICAL_CONTENT_DEFAULTS = {
  title: "(주)씨에스메디칼 광주지사 개소식",
  inviteMessage: `지난 2월의 시련과 아픔을 딛고, 여러분의 따뜻한 격려와
응원 덕분에 저희가 다시 힘차게 일어설 수 있었습니다.

위기를 기회로 바꾸어 더 크게 성장할 수 있도록,
산학협력 및 R&D 지원사업의 거점이 될 광주지사의 새 출발을
함께 축하해주시길 바랍니다.`,
  contactPhone: "",
} as const;

// 공간 갤러리 기본 사진 — 관리자가 DB(content_assets)에 사진을 등록하기 전까지
// 보여줄 실제 신사옥 사진. DB에 space_photo가 하나라도 있으면 그쪽이 우선한다.
export const OPENING_DEFAULT_SPACE_PHOTOS = [
  { id: "default-space-1", assetKey: "space_photo" as const, url: "/invitation/space-1.jpg", label: "사무 공간", sortOrder: 1 },
  { id: "default-space-2", assetKey: "space_photo" as const, url: "/invitation/space-2.jpg", label: "라운지 공간", sortOrder: 2 },
  { id: "default-space-3", assetKey: "space_photo" as const, url: "/invitation/space-3.jpg", label: "회의실", sortOrder: 3 },
  { id: "default-space-4", assetKey: "space_photo" as const, url: "/invitation/space-4.jpg", label: "스튜디오", sortOrder: 4 },
];

export const OPENING_COMPANY_NAME = "㈜위즈씨엔아이";
export const OPENING_COMPANY_NAME_EN = "WIZ C&I";

export const OPENING_SHARE_TITLE = "㈜위즈씨엔아이 개소식에 초대합니다.";

export const OPENING_PRIVACY_NOTICE = `수집 항목: 성함, 연락처, 소속/회사명(선택), 참석 여부, 참석 인원
수집 목적: 개소식 참석 인원 파악 및 행사 운영
보유 기간: 행사 종료 후 파기
위 수집·이용에 동의하지 않으실 경우 참석 회신이 제한될 수 있습니다.`;

export const OPENING_NAVER_MAP_URL = (query: string) =>
  `https://map.naver.com/p/search/${encodeURIComponent(query)}`;

export const OPENING_KAKAO_MAP_URL = (query: string) =>
  `https://map.kakao.com/?q=${encodeURIComponent(query)}`;

// 참석 인원(본인 포함) 선택지: 1명(본인만)부터 시작, 마지막 값은 "N명 이상"으로 표기한다.
export const MAX_ATTENDEE_COUNT = 4;
export const ATTENDEE_COUNT_OPTIONS = Array.from({ length: MAX_ATTENDEE_COUNT }, (_, i) => i + 1); // 1~4

// "N명 이상"(= MAX_ATTENDEE_COUNT) 선택 시 실제 인원수를 적는 보충 입력칸의 최대 길이.
export const ATTENDEE_COUNT_NOTE_MAX_LENGTH = 50;

export const PHONE_REGEX = /^01[016789]\d{7,8}$/;
export const NAME_REGEX = /^[가-힣a-zA-Z\s]{2,20}$/;

export const EDIT_TOKEN_BYTES = 32; // 256bit — 추측 불가능한 수정 링크 토큰 길이
