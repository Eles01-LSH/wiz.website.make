import Link from "next/link";
import Image from "next/image";
import { VOUCHER_HERO_VIDEO_ID, VOUCHER_SERVICES } from "@/data/voucher";

const VIDEO_SRC = `https://www.youtube.com/embed/${VOUCHER_HERO_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${VOUCHER_HERO_VIDEO_ID}&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&disablekb=1`;
const ROTATING_WORDS = VOUCHER_SERVICES.map((service) => service.title);

export default function VoucherHero() {
  return (
    <section className="overflow-hidden bg-ink px-6 py-20 md:px-10 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <p className="voucher-rise text-xs font-bold tracking-[0.15em] text-white/60">
              EXPORT VOUCHER · 수출바우처 공식 수행기관
            </p>
            <h1
              className="voucher-rise mt-4 text-4xl font-black leading-[1.15] text-white sm:text-5xl xl:text-[3.4rem]"
              style={{ animationDelay: "100ms" }}
            >
              GLOBAL CONTENT
              <br />
              PRODUCTION
            </h1>

            <div
              className="voucher-rise mt-6 text-xl font-bold text-white sm:text-2xl"
              style={{ animationDelay: "200ms" }}
            >
              <span className="sr-only">해외 시장을 위한 {ROTATING_WORDS.join(", ")}</span>
              <span aria-hidden className="flex flex-wrap gap-x-2">
                해외 시장을 위한
                <span className="voucher-words text-[#7da2ff]">
                  <span className="voucher-words-track">
                    {[...ROTATING_WORDS, ROTATING_WORDS[0]].map((word, i) => (
                      <span key={i}>{word}</span>
                    ))}
                  </span>
                </span>
              </span>
            </div>

            <p
              className="voucher-rise mt-5 max-w-md break-keep text-sm leading-relaxed text-white/65 md:text-base"
              style={{ animationDelay: "300ms" }}
            >
              기획부터 촬영, 편집, 모션그래픽, 외국어 버전까지. 기업의 메시지를 해외 시장에 맞는
              콘텐츠로 WIZ CNI가 한 팀에서 완성합니다.
            </p>

            <div
              className="voucher-rise mt-9 flex flex-wrap gap-3"
              style={{ animationDelay: "400ms" }}
            >
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink"
              >
                수출바우처 상담하기
                <span aria-hidden>→</span>
              </Link>
              <a
                href="#voucher-cases"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white"
              >
                제작 사례 보기
                <span aria-hidden>↓</span>
              </a>
            </div>
          </div>

          <div className="voucher-rise" style={{ animationDelay: "300ms" }}>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-white/15">
              {/* 유튜브 제목·버튼이 영역 밖으로 잘리도록 위아래로 크게 둔다. */}
              <iframe
                className="pointer-events-none absolute inset-x-0 -top-[120px] h-[calc(100%+240px)] w-full motion-reduce:hidden"
                src={VIDEO_SRC}
                title="가야고분군 ENG 30초"
                allow="autoplay; encrypted-media"
                tabIndex={-1}
              />
              {/* 재생 시작 직후의 플레이어 버튼이 사라질 때까지 대표 장면으로 덮어 둔다. */}
              <Image
                src={`https://img.youtube.com/vi/${VOUCHER_HERO_VIDEO_ID}/hqdefault.jpg`}
                alt="가야고분군 영어 홍보영상 장면"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 640px"
                className="voucher-poster object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-white/50">가야고분군 ENG 30초 · 글로벌 홍보영상</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-bold text-white">
            <span className="mr-3 text-2xl font-black">2023</span>
            수출바우처 수행기관 선정
          </p>
          <p className="text-xs font-semibold tracking-[0.2em] text-white/50">
            PROMOTIONAL FILM · SNS CONTENT · CF &amp; VIRAL
          </p>
        </div>
      </div>
    </section>
  );
}
