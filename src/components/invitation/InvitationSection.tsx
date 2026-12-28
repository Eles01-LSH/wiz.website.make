"use client";

import { motion } from "motion/react";
import { Phone } from "lucide-react";
import { hexToRgba, type OpeningTheme } from "@/data/companies";

function SectionDivider({ theme, size = "lg" }: { theme: OpeningTheme; size?: "lg" | "sm" }) {
  const isLarge = size === "lg";

  return (
    <div
      aria-hidden
      className={`mx-auto flex items-center justify-center ${isLarge ? "gap-4" : "gap-2.5"}`}
      style={{ width: isLarge ? "clamp(180px, 46vw, 260px)" : "clamp(110px, 30vw, 160px)" }}
    >
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to left, ${theme.accentBright}, ${hexToRgba(theme.accentBright, 0.35)}, transparent)`,
        }}
      />
      <span
        className={`relative shrink-0 rotate-45 rounded-[3px] ${isLarge ? "h-3.5 w-3.5" : "h-2 w-2"}`}
        style={{
          background: `linear-gradient(to bottom right, ${theme.gradientFrom}, ${theme.gradientTo})`,
          boxShadow: isLarge
            ? `0 0 16px 2px ${hexToRgba(theme.accentBright, 0.4)}, 0 0 32px 10px ${hexToRgba(theme.accentBright, 0.12)}`
            : undefined,
        }}
      />
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to right, ${theme.accentBright}, ${hexToRgba(theme.accentBright, 0.35)}, transparent)`,
        }}
      />
    </div>
  );
}

export default function InvitationSection({
  theme,
  inviteMessage,
  signature,
  dinnerNotice,
  noFlowerNotice,
  contactPhone,
  showEmphasisDivider = true,
}: {
  theme: OpeningTheme;
  inviteMessage: string;
  signature: string;
  dinnerNotice: string;
  noFlowerNotice: string;
  contactPhone: string;
  /** 본문 마지막 문단 위 민트색 장식선 표시 여부. */
  showEmphasisDivider?: boolean;
}) {
  // 본문 텍스트/줄바꿈은 절대 수정하지 않는다 — 빈 줄(문단 구분) 기준으로만 나눠
  // 마지막 문단(초대 당부 문구) 위에 서브 장식선을 얹기 위한 구조로만 쓴다.
  const paragraphs = inviteMessage.split(/\n\s*\n/).filter((p) => p.length > 0);
  const emphasisIndex = paragraphs.length - 1;

  return (
    <section id="invitation" className="px-6 py-24 text-center" style={{ backgroundColor: theme.bgLight }}>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        style={{ fontFamily: "var(--font-opening-en)", color: theme.accentSolid }}
        className="text-xs font-semibold tracking-[0.3em]"
      >
        INVITATION
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mt-4 break-keep text-2xl font-bold sm:text-3xl"
        style={{ color: theme.bg }}
      >
        {theme.invitationHeadline}
      </motion.h2>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.18 }}
        className="mt-6"
      >
        <SectionDivider theme={theme} size="lg" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.28 }}
        className="mx-auto mt-10 max-w-md break-keep text-[15px] leading-[1.9] text-[#334155]"
      >
        {paragraphs.length === 0 ? (
          <p>초대 문구 준비 중</p>
        ) : (
          paragraphs.map((paragraph, i) => (
            <div key={i} className={i === 0 ? undefined : "mt-7"}>
              {showEmphasisDivider && paragraphs.length > 1 && i === emphasisIndex && (
                <div className="mb-5">
                  <SectionDivider theme={theme} size="sm" />
                </div>
              )}
              <p className="whitespace-pre-line">{paragraph}</p>
            </div>
          ))
        )}
      </motion.div>

      {signature && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="mt-10 break-keep text-sm font-semibold whitespace-pre-line text-[#334155]"
        >
          {signature}
        </motion.p>
      )}

      {(dinnerNotice || noFlowerNotice || contactPhone) && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3"
        >
          {dinnerNotice && (
            <p className="break-keep text-[15px] leading-[1.9] whitespace-pre-line text-[#94A3B8]">
              {dinnerNotice}
            </p>
          )}

          {noFlowerNotice && (
            <p className="break-keep text-[15px] leading-[1.9] whitespace-pre-line text-[#94A3B8]">
              {noFlowerNotice}
            </p>
          )}

          {contactPhone && (
            <>
              <span aria-hidden className="h-px w-10 bg-[#E2E8F0]" />

              <div className="flex flex-col items-center gap-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] text-[#94A3B8]">
                  <Phone size={12} />
                  행사 문의
                </span>
                <a
                  href={`tel:${contactPhone.replace(/[^0-9+]/g, "")}`}
                  className="text-sm font-semibold text-[#475569] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#1E293B]"
                >
                  {contactPhone}
                </a>
              </div>

              <p className="text-xs text-[#94A3B8]">문의사항이 있으시면 편하게 연락해 주세요.</p>
            </>
          )}
        </motion.div>
      )}
    </section>
  );
}
