"use client";

import { useState } from "react";
import RsvpForm, { type RsvpFormValues } from "@/components/invitation/RsvpForm";
import type { OpeningTheme } from "@/data/companies";

export default function EditRsvpClient({
  theme,
  token,
  initialValues,
  isOpen,
}: {
  theme: OpeningTheme;
  token: string;
  initialValues: RsvpFormValues;
  isOpen: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(values: RsvpFormValues) {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`/api/opening/rsvp/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, consent: true }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setSubmitError(data?.error ?? "수정 중 오류가 발생했습니다.");
        return;
      }

      setSaved(true);
    } catch {
      setSubmitError("네트워크 오류로 수정에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-16 text-[#F5F7FB]" style={{ backgroundColor: theme.bg }}>
      <div className="mx-auto max-w-[460px]">
        <h1 className="text-center text-2xl font-bold">참석 여부 수정</h1>
        <p className="mt-3 break-keep text-center text-sm" style={{ color: theme.mutedOnDark }}>
          회신 내용을 수정하고 다시 보내주세요.
        </p>

        <div className="mt-10">
          {saved ? (
            <div
              className="rounded-lg border p-6 text-center text-sm text-[#F5F7FB]"
              style={{ borderColor: theme.border, backgroundColor: theme.bgCard }}
            >
              수정 내용이 저장되었습니다.
            </div>
          ) : !isOpen ? (
            <div
              className="rounded-lg border p-6 text-center text-sm"
              style={{ borderColor: theme.border, backgroundColor: theme.bgCard, color: theme.mutedOnDark }}
            >
              참석 여부 회신 마감 시간이 지나 더 이상 수정할 수 없습니다. 변경이 필요하면 담당자에게 문의해
              주세요.
            </div>
          ) : (
            <RsvpForm
              theme={theme}
              mode="edit"
              initialValues={initialValues}
              initialConsent
              submitting={submitting}
              submitError={submitError}
              submitLabel="수정 내용 저장"
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </main>
  );
}
