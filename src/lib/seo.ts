import type { Metadata } from "next";

export const SITE_URL = "https://wizcni.com";

const OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "WIZ CNI" };

/** 홈페이지 각 메뉴의 검색 결과 제목·설명과 링크 공유 미리보기를 한 번에 만든다. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "WIZ CNI",
      images: [OG_IMAGE],
      locale: "ko_KR",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
