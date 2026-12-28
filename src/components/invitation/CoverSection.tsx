"use client";

import { motion } from "motion/react";
import { hexToRgba, type OpeningTheme } from "@/data/companies";

export default function CoverSection({
  theme,
  title,
  eventDateLabel,
  eventTimeLabel,
  venueName,
}: {
  theme: OpeningTheme;
  title: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  venueName: string;
}) {
  const hasSchedule = Boolean(eventDateLabel || eventTimeLabel || venueName);

  return (
    <section
      id="cover"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center text-[#F5F7FB]"
      style={{ backgroundColor: theme.bg }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="opening-glow opening-glow-top"
          style={{ background: `radial-gradient(circle, ${hexToRgba(theme.accentBright, 0.35)}, transparent 70%)` }}
        />
        <div
          className="opening-glow opening-glow-bottom"
          style={{ background: `radial-gradient(circle, ${hexToRgba(theme.accentBright, 0.35)}, transparent 70%)` }}
        />
      </div>

      <div
        className="relative z-10 flex w-full max-w-sm flex-col items-center"
        style={{
          gap: "clamp(0.65rem, 2.4vh, 1.35rem)",
          transform: "translateY(clamp(-60px, -6vh, -40px))",
        }}
      >
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden
            className="opening-glow-logo pointer-events-none"
            style={{
              background: `radial-gradient(ellipse, ${hexToRgba(theme.accentBright, 0.55)}, transparent 72%)`,
            }}
          />
          <motion.img
            src={theme.logoSrc}
            alt={theme.logoAlt}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative h-11 w-auto"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: "easeOut" }}
          className="flex flex-col items-center gap-2"
        >
          <p
            className="break-keep text-xs font-semibold tracking-[0.3em]"
            style={{ color: theme.mutedOnDark }}
          >
            {theme.brandLabel}
          </p>
          <h1
            style={{ fontFamily: "var(--font-opening-en)" }}
            className="text-5xl font-bold tracking-tight sm:text-6xl"
          >
            GRAND OPENING
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="break-keep text-[1.35rem] leading-snug font-bold sm:text-[1.6rem]"
        >
          {title || "행사명 추후 안내"}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.95 }}
          className="break-keep text-base"
          style={{ color: theme.mutedOnDark }}
        >
          새로운 공간, 새로운 시작
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-2 flex flex-col items-center gap-1 text-base text-[#F5F7FB]"
        >
          {hasSchedule ? (
            <>
              <p className="font-semibold tracking-wide">
                {eventDateLabel}
                {eventDateLabel && eventTimeLabel ? " · " : ""}
                {eventTimeLabel}
              </p>
              {venueName && (
                <p className="break-keep" style={{ color: theme.mutedOnDark }}>
                  {venueName}
                </p>
              )}
            </>
          ) : (
            <p className="break-keep" style={{ color: theme.mutedOnDark }}>
              일정은 추후 안내드립니다.
            </p>
          )}
        </motion.div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-36 bg-gradient-to-t from-black/50 to-transparent"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.5 }}
        className="absolute left-1/2 z-10 flex w-full max-w-[260px] -translate-x-1/2 flex-col items-center gap-3 px-4 text-center"
        style={{ bottom: "clamp(4.5rem, 12vh, 6.25rem)" }}
      >
        <p className="break-keep text-xs leading-relaxed" style={{ color: theme.mutedOnDark }}>
          원활한 행사 준비를 위해 참석 여부를 꼭 회신해 주시기 바랍니다.
        </p>
        <a
          href="#rsvp"
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-white transition"
          style={{ backgroundColor: theme.accentSolid }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolidHover)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolid)}
        >
          참석 여부 회신하기
        </a>
      </motion.div>

      <style jsx>{`
        .opening-glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(60px);
        }
        .opening-glow-top {
          top: -18%;
          left: -12%;
          width: 65vw;
          height: 65vw;
          max-width: 480px;
          max-height: 480px;
          opacity: 0.5;
          animation: opening-pulse 10s ease-in-out infinite;
        }
        .opening-glow-bottom {
          bottom: -22%;
          right: -14%;
          width: 60vw;
          height: 60vw;
          max-width: 440px;
          max-height: 440px;
          opacity: 0.4;
          animation: opening-pulse 12s ease-in-out infinite reverse;
        }
        .opening-glow-logo {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 220px;
          height: 140px;
          transform: translate(-50%, -50%);
          opacity: 0.75;
          filter: blur(32px);
          animation: opening-pulse-logo 6s ease-in-out infinite;
        }
        @keyframes opening-pulse {
          0%,
          100% {
            transform: translateX(0) scale(1);
            opacity: 0.35;
          }
          50% {
            transform: translateX(0) scale(1.12);
            opacity: 0.55;
          }
        }
        @keyframes opening-pulse-logo {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.6;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.12);
            opacity: 0.85;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .opening-glow {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
