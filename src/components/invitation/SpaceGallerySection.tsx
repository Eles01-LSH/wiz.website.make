"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { ContentAsset } from "@/lib/opening/settings";
import type { OpeningTheme } from "@/data/companies";

export default function SpaceGallerySection({
  theme,
  photos,
}: {
  theme: OpeningTheme;
  photos: ContentAsset[];
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, photos.length]);

  // 데스크톱(마우스) 환경: 가로 스크롤 트랙에 스크롤바/스와이프 제스처가 없어
  // 세로 휠만으로는 사진이 넘어가지 않는다. 휠 입력을 가로 스크롤로 변환한다.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el!.scrollLeft += e.deltaY;
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function scrollByCard(direction: 1 | -1) {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-gallery-card]");
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.85;
    el.scrollBy({ left: amount * direction, behavior: "smooth" });
  }

  return (
    <section id="space" className="px-6 py-24" style={{ backgroundColor: theme.bgLight }}>
      <div className="mx-auto max-w-[520px] text-center">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="text-2xl font-bold"
          style={{ color: theme.bg }}
        >
          새로운 공간
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-3 break-keep text-sm text-[#334155]"
        >
          더 나은 창작과 협업을 위한 새로운 공간.
        </motion.p>
      </div>

      {photos.length === 0 ? (
        <div className="mx-auto mt-10 flex max-w-[520px] items-center justify-center rounded-lg border border-dashed border-[#A8B5C9] bg-white/40 py-20 text-sm text-[#64748B]">
          공간 사진은 준비 중입니다.
        </div>
      ) : (
        <div className="relative mx-auto mt-10 max-w-[520px]">
          <div
            ref={scrollRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((photo, i) => (
              <button
                key={photo.id}
                type="button"
                data-gallery-card
                onClick={() => setLightboxIndex(i)}
                className="shrink-0 snap-center overflow-hidden rounded-lg"
                style={{ width: "min(85vw, 420px)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.label || "새로운 공간 사진"}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="이전 사진"
                onClick={() => scrollByCard(-1)}
                className="absolute top-1/2 left-1 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-[#080D17] shadow-md transition-colors hover:bg-white"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="다음 사진"
                onClick={() => scrollByCard(1)}
                className="absolute top-1/2 right-1 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-[#080D17] shadow-md transition-colors hover:bg-white"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      )}

      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4"
            onClick={() => setLightboxIndex(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[lightboxIndex].url}
              alt={photos[lightboxIndex].label || "새로운 공간 사진"}
              className="max-h-[85vh] max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />

            <button
              type="button"
              aria-label="닫기"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-5 right-5 text-white"
            >
              <X size={28} />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="이전 사진"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white"
                >
                  <ChevronLeft size={32} />
                </button>
                <button
                  type="button"
                  aria-label="다음 사진"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((i) => (i === null ? i : (i + 1) % photos.length));
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white"
                >
                  <ChevronRight size={32} />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
