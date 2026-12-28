import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "포트폴리오 | WIZ CNI",
  description:
    "위즈씨엔아이가 제작한 기업·기관 홍보영상, 광고, 다큐멘터리, 라이브 중계, 공간 미디어 프로젝트를 확인해보세요.",
  path: "/portfolio",
});

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
