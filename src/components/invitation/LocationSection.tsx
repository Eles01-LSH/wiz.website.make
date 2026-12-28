"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, X } from "lucide-react";
import { OPENING_NAVER_MAP_URL, OPENING_KAKAO_MAP_URL } from "@/data/opening";
import type { ContentAsset } from "@/lib/opening/settings";
import type { OpeningTheme } from "@/data/companies";

export default function LocationSection({
  theme,
  venueName,
  venueAddress,
  venueDetail,
  mapImageUrl,
  parkingNotice,
  parkingImages,
}: {
  theme: OpeningTheme;
  venueName: string;
  venueAddress: string;
  venueDetail: string;
  mapImageUrl: string;
  parkingNotice: string;
  parkingImages: ContentAsset[];
}) {
  const [copied, setCopied] = useState(false);
  const [zoomedUrl, setZoomedUrl] = useState<string | null>(null);
  const [copyHovered, setCopyHovered] = useState(false);

  const addressForMaps = venueAddress || venueName;
  const hasAddress = Boolean(addressForMaps);
  const fullAddressText = [venueAddress, venueDetail].filter(Boolean).join(" ") || venueName;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullAddressText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 API를 지원하지 않는 환경 — 조용히 무시한다.
    }
  }

  return (
    <section id="location" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-[520px] text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          style={{ fontFamily: "var(--font-opening-en)", color: theme.accentSolid }}
          className="text-xs font-semibold tracking-[0.3em]"
        >
          LOCATION
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-4 text-2xl font-bold"
          style={{ color: theme.bg }}
        >
          오시는 길
        </motion.h2>

        <div
          className="mt-8 overflow-hidden rounded-lg border border-[#E2E8F0] text-left"
          style={{ backgroundColor: theme.bgLight }}
        >
          {mapImageUrl ? (
            <a
              href={OPENING_NAVER_MAP_URL(addressForMaps)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="네이버지도에서 크게 보기"
              className="block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mapImageUrl} alt={`${venueName} 위치 지도`} className="w-full object-cover" />
            </a>
          ) : (
            <div className="flex h-40 items-center justify-center text-sm text-[#94A3B8]">지도 준비 중입니다.</div>
          )}

          <div className="p-6">
            {venueName && <p className="break-keep text-base font-bold" style={{ color: theme.bg }}>{venueName}</p>}
            {venueAddress ? (
              <p className="mt-1 break-keep text-sm text-[#334155]">{venueAddress}</p>
            ) : (
              <p className="mt-1 text-sm text-[#94A3B8]">상세 주소는 추후 안내드립니다.</p>
            )}
            {venueDetail && <p className="mt-1 break-keep text-sm text-[#334155]">{venueDetail}</p>}

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                onMouseEnter={() => setCopyHovered(true)}
                onMouseLeave={() => setCopyHovered(false)}
                disabled={!venueAddress}
                className="inline-flex items-center gap-1.5 rounded-md border bg-white px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  borderColor: copyHovered || copied ? theme.accentSolid : "#CBD5E1",
                  color: copyHovered || copied ? theme.accentSolid : "#334155",
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "복사 완료" : "주소 복사"}
              </button>
              {hasAddress && (
                <>
                  <a
                    href={OPENING_NAVER_MAP_URL(addressForMaps)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                    style={{ backgroundColor: theme.accentSolid }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolidHover)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolid)}
                  >
                    네이버지도
                  </a>
                  <a
                    href={OPENING_KAKAO_MAP_URL(addressForMaps)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#FEE500] px-4 py-2.5 text-sm font-semibold text-[#3C1E1E] transition-colors hover:bg-[#f0d800]"
                  >
                    카카오맵
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-[#E2E8F0] p-6 text-left">
          <p className="text-sm font-bold" style={{ color: theme.bg }}>
            주차 안내
          </p>
          {parkingNotice ? (
            <p className="mt-2 break-keep text-sm whitespace-pre-line text-[#334155]">{parkingNotice}</p>
          ) : (
            <p className="mt-2 text-sm text-[#94A3B8]">주차 안내는 추후 공지됩니다.</p>
          )}

          {parkingImages.length > 0 && (
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {parkingImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setZoomedUrl(img.url)}
                  className="shrink-0 overflow-hidden rounded-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.label || "주차 안내"} className="h-28 w-40 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {zoomedUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4"
            onClick={() => setZoomedUrl(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={zoomedUrl} alt="주차 안내 확대 이미지" className="max-h-[85vh] max-w-full object-contain" />
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setZoomedUrl(null)}
              className="absolute top-5 right-5 text-white"
            >
              <X size={28} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
