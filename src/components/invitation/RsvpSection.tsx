"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check } from "lucide-react";
import RsvpForm, { type RsvpFormValues } from "@/components/invitation/RsvpForm";
import type { OpeningTheme, CompanySlug } from "@/data/companies";

export default function RsvpSection({
  theme,
  company,
  isOpen,
}: {
  theme: OpeningTheme;
  company: CompanySlug;
  isOpen: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(values: RsvpFormValues) {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/opening/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company, consent: true }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setSubmitError(data?.error ?? "회신 처리 중 오류가 발생했습니다.");
        return;
      }

      setEditToken(data.editToken);
    } catch {
      setSubmitError("네트워크 오류로 회신에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  const editUrl =
    editToken && typeof window !== "undefined" ? `${window.location.origin}/invitation/edit/${editToken}` : "";

  async function handleCopyLink() {
    if (!editUrl) return;
    try {
      await navigator.clipboard.writeText(editUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 무시
    }
  }

  return (
    <section id="rsvp" className="px-6 py-24 text-[#F5F7FB]" style={{ backgroundColor: theme.bg }}>
      <div className="mx-auto max-w-[460px]">
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            style={{ fontFamily: "var(--font-opening-en)", color: theme.accentBright }}
            className="text-xs font-semibold tracking-[0.3em]"
          >
            RSVP
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-4 text-2xl font-bold"
          >
            참석 여부 회신
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-3 break-keep text-sm"
            style={{ color: theme.mutedOnDark }}
          >
            원활한 행사 준비를 위해 참석 여부를 회신해 주시면 감사하겠습니다.
          </motion.p>
        </div>

        <div className="mt-10">
          {editToken ? (
            <div className="rounded-lg border p-6 text-center" style={{ borderColor: theme.border, backgroundColor: theme.bgCard }}>
              <p className="text-base font-bold text-[#F5F7FB]">회신이 접수되었습니다.</p>
              <p className="mt-2 break-keep text-sm" style={{ color: theme.mutedOnDark }}>
                아래 링크로 나중에 회신 내용을 수정할 수 있습니다. 링크를 꼭 저장해 주세요.
              </p>
              <button
                type="button"
                onClick={handleCopyLink}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: theme.accentSolid }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolidHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolid)}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "복사 완료" : "수정 링크 복사"}
              </button>
            </div>
          ) : !isOpen ? (
            <div
              className="rounded-lg border p-6 text-center text-sm"
              style={{ borderColor: theme.border, backgroundColor: theme.bgCard, color: theme.mutedOnDark }}
            >
              참석 여부 회신이 마감되었습니다. 문의사항은 담당자에게 연락해 주세요.
            </div>
          ) : (
            <RsvpForm
              theme={theme}
              mode="create"
              submitting={submitting}
              submitError={submitError}
              submitLabel="참석 여부 보내기"
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </section>
  );
}
