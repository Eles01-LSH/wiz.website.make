// 초청장(/invitation) 다회사 공용 설정.
// 회사가 늘어나면 이 파일에 슬러그 + 테마만 추가하면 된다.

export type CompanySlug = "wiz_cni" | "cs_medical";

export const COMPANY_SLUGS: CompanySlug[] = ["wiz_cni", "cs_medical"];

export function isCompanySlug(value: unknown): value is CompanySlug {
  return value === "wiz_cni" || value === "cs_medical";
}

export type OpeningTheme = {
  slug: CompanySlug;
  /** 관리자 화면 등 내부 표기용 회사명. */
  label: string;
  /** 공개 초청장 기본 경로. */
  basePath: string;
  logoSrc: string;
  logoAlt: string;
  /** 커버 섹션 상단 영문 라벨, 예: "WIZ C&I PRESENTS" */
  brandLabel: string;
  /** 초대의 글(InvitationSection) 제목 문구. */
  invitationHeadline: string;
  /** 메인 다크 배경(커버/RSVP 등). */
  bg: string;
  /** 다크 배경 위 카드/보조 섹션 배경(이벤트 정보, RSVP 안내 카드). */
  bgCard: string;
  /** 다크 배경 위 테두리. */
  border: string;
  /** 다크 배경 위 입력창 배경. */
  inputBg: string;
  /** 다크 배경 위 본문/보조 텍스트. */
  mutedOnDark: string;
  /** 다크 배경 위 더 옅은 보조 텍스트(화환 사양 안내 등). */
  mutedOnDarkFaint: string;
  /** 밝은 배경(초대의 글, 공간 갤러리 등). */
  bgLight: string;
  /** 장식선/포인트/다크 배경 위 강조 텍스트·아이콘에 쓰는 밝은 포인트 컬러. */
  accentBright: string;
  /** 버튼 배경, 밝은 배경 위 강조 텍스트/포커스 보더에 쓰는 진한 포인트 컬러(명도 대비 확보용). */
  accentSolid: string;
  accentSolidHover: string;
  /** 커버 섹션 로고 옆 기하학적 포인트(마름모)의 그라디언트. */
  gradientFrom: string;
  gradientTo: string;
};

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const WIZ_THEME: OpeningTheme = {
  slug: "wiz_cni",
  label: "WIZ C&I",
  basePath: "/invitation",
  logoSrc: "/invitation/logo-mark.png",
  logoAlt: "WIZ C&I",
  brandLabel: "WIZ C&I PRESENTS",
  invitationHeadline: "새로운 시작에 여러분을 초대합니다.",
  bg: "#080D17",
  bgCard: "#111D30",
  border: "#2A3A52",
  inputBg: "#0D1626",
  mutedOnDark: "#A8B5C9",
  mutedOnDarkFaint: "#6B7A91",
  bgLight: "#F6F8FC",
  accentBright: "#3478F6",
  accentSolid: "#3478F6",
  accentSolidHover: "#2a63d6",
  gradientFrom: "#6FA8FF",
  gradientTo: "#2457D9",
};

export const CS_MEDICAL_THEME: OpeningTheme = {
  slug: "cs_medical",
  label: "CS메디칼",
  basePath: "/invitation/cs-medical",
  logoSrc: "/invitation/cs-logo-mark.png",
  logoAlt: "CS medical",
  brandLabel: "CS MEDICAL PRESENTS",
  invitationHeadline: "더 큰 도약을 위한 새로운 출발에 귀하를 초대합니다.",
  bg: "#071F1B",
  bgCard: "#0F332C",
  border: "#1F3D36",
  inputBg: "#0A2420",
  mutedOnDark: "#9FC2B7",
  mutedOnDarkFaint: "#5C7A71",
  bgLight: "#F4FBF8",
  accentBright: "#65EABD",
  accentSolid: "#0EA573",
  accentSolidHover: "#0B8C60",
  gradientFrom: "#9FF5DA",
  gradientTo: "#0EA573",
};

export const OPENING_THEMES: Record<CompanySlug, OpeningTheme> = {
  wiz_cni: WIZ_THEME,
  cs_medical: CS_MEDICAL_THEME,
};
