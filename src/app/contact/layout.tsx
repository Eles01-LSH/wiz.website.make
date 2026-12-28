import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "제작 문의·스튜디오 예약 | WIZ CNI",
  description:
    "영상 제작 문의와 호리존 스튜디오 예약 문의. 프로젝트의 목적과 방향을 알려주시면 가장 적합한 제작 방식을 제안합니다.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
