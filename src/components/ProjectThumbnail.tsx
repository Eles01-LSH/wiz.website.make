"use client";

import { useState } from "react";
import Image from "next/image";

/** 유튜브 자동 썸네일이 알아보기 어려운 영상은 직접 만든 이미지를 쓴다. */
const CUSTOM_THUMBNAILS: Record<string, string> = {
  xLP_STyedW4: "/voucher/thumb-ilssang.jpg",
};

export default function ProjectThumbnail({
  youtubeId,
  alt,
}: {
  youtubeId: string;
  alt: string;
}) {
  const [src, setSrc] = useState(
    CUSTOM_THUMBNAILS[youtubeId] ?? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
  );

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 33vw"
      className="object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setSrc(`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`)}
    />
  );
}
