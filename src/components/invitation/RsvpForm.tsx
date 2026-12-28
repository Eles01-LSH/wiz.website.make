"use client";

import { useState, type FormEvent } from "react";
import {
  ATTENDEE_COUNT_OPTIONS,
  MAX_ATTENDEE_COUNT,
  ATTENDEE_COUNT_NOTE_MAX_LENGTH,
  NAME_REGEX,
  PHONE_REGEX,
  OPENING_PRIVACY_NOTICE,
} from "@/data/opening";
import type { OpeningTheme } from "@/data/companies";

export type RsvpFormValues = {
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  /** 참석 인원(본인 포함). */
  attendeeCount: number;
  /** attendeeCount가 "4명 이상"일 때만 쓰는 실제 인원수 보충 입력. */
  attendeeCountNote: string;
};

const DEFAULT_VALUES: RsvpFormValues = {
  name: "",
  organization: "",
  phone: "",
  attending: true,
  attendeeCount: 1,
  attendeeCountNote: "",
};

function validate(values: RsvpFormValues, consent: boolean): string | null {
  if (!values.name.trim()) return "성함을 입력해 주세요.";
  if (!NAME_REGEX.test(values.name.trim()))
    return "성함은 한글 또는 영문 2자 이상으로 입력해 주세요.";
  if (!values.phone.trim()) return "휴대전화 번호를 입력해 주세요.";
  if (!PHONE_REGEX.test(values.phone.trim()))
    return "휴대전화 번호 형식이 올바르지 않습니다. 하이픈(-) 없이 숫자만 입력해 주세요. (예: 01012345678)";
  if (!consent) return "개인정보 수집 및 이용에 동의해 주세요.";
  return null;
}

export default function RsvpForm({
  theme,
  mode,
  initialValues,
  initialConsent = false,
  submitting,
  submitError,
  submitLabel,
  onSubmit,
}: {
  theme: OpeningTheme;
  mode: "create" | "edit";
  initialValues?: Partial<RsvpFormValues>;
  initialConsent?: boolean;
  submitting: boolean;
  submitError: string | null;
  submitLabel: string;
  onSubmit: (values: RsvpFormValues) => void;
}) {
  const [values, setValues] = useState<RsvpFormValues>({ ...DEFAULT_VALUES, ...initialValues });
  const [consent, setConsent] = useState(initialConsent);
  const [clientError, setClientError] = useState<string | null>(null);

  function inputClass() {
    return "opening-rsvp-input w-full rounded-md border px-4 py-3 text-sm outline-none transition-colors";
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const error = validate(values, consent);
    setClientError(error);
    if (error) return;
    onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 text-left">
      <div className="flex gap-3">
        {(["attend", "absent"] as const).map((opt) => {
          const isAttend = opt === "attend";
          const selected = values.attending === isAttend;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setValues({ ...values, attending: isAttend })}
              className="flex-1 rounded-md border px-4 py-3 text-sm font-semibold transition-colors"
              style={
                selected
                  ? { borderColor: theme.accentSolid, backgroundColor: theme.accentSolid, color: "#fff" }
                  : { borderColor: theme.border, backgroundColor: "transparent", color: theme.mutedOnDark }
              }
            >
              {isAttend ? "참석" : "불참"}
            </button>
          );
        })}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold" style={{ color: theme.mutedOnDark }}>
          성함 <span style={{ color: theme.accentBright }}>*</span>
        </label>
        <input
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
          placeholder="홍길동"
          className={inputClass()}
          style={{ borderColor: theme.border, backgroundColor: theme.inputBg, color: "#F5F7FB" }}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold" style={{ color: theme.mutedOnDark }}>
          소속 / 회사명
        </label>
        <input
          value={values.organization}
          onChange={(e) => setValues({ ...values, organization: e.target.value })}
          className={inputClass()}
          style={{ borderColor: theme.border, backgroundColor: theme.inputBg, color: "#F5F7FB" }}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold" style={{ color: theme.mutedOnDark }}>
          휴대전화 번호 <span style={{ color: theme.accentBright }}>*</span>
          <span className="ml-1.5 font-normal" style={{ color: theme.mutedOnDarkFaint }}>
            (하이픈 없이 숫자만)
          </span>
        </label>
        <input
          type="tel"
          inputMode="numeric"
          value={values.phone}
          onChange={(e) => setValues({ ...values, phone: e.target.value })}
          placeholder="01000000000"
          className={inputClass()}
          style={{ borderColor: theme.border, backgroundColor: theme.inputBg, color: "#F5F7FB" }}
        />
      </div>

      {values.attending && (
        <div>
          <label className="mb-1.5 block text-xs font-semibold" style={{ color: theme.mutedOnDark }}>
            참석 인원 (본인 포함)
          </label>
          <select
            value={values.attendeeCount}
            onChange={(e) => setValues({ ...values, attendeeCount: Number(e.target.value) })}
            className={inputClass()}
            style={{ borderColor: theme.border, backgroundColor: theme.inputBg, color: "#F5F7FB" }}
          >
            {ATTENDEE_COUNT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n === MAX_ATTENDEE_COUNT ? `${n}명 이상` : `${n}명`}
              </option>
            ))}
          </select>

          {values.attendeeCount === MAX_ATTENDEE_COUNT && (
            <input
              value={values.attendeeCountNote}
              onChange={(e) =>
                setValues({ ...values, attendeeCountNote: e.target.value.slice(0, ATTENDEE_COUNT_NOTE_MAX_LENGTH) })
              }
              placeholder="실제 인원수를 알려주세요 (예: 6명)"
              className={`${inputClass()} mt-2`}
              style={{ borderColor: theme.border, backgroundColor: theme.inputBg, color: "#F5F7FB" }}
            />
          )}
        </div>
      )}

      {mode === "create" && (
        <label className="flex items-start gap-2.5 text-xs" style={{ color: theme.mutedOnDark }}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded"
            style={{ borderColor: theme.border, accentColor: theme.accentSolid }}
          />
          <span className="whitespace-pre-line">
            (필수) 개인정보 수집 및 이용에 동의합니다.
            {"\n"}
            {OPENING_PRIVACY_NOTICE}
          </span>
        </label>
      )}

      {(clientError || submitError) && (
        <p className="text-xs font-medium text-red-400" role="alert">
          {clientError || submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex items-center justify-center gap-2 rounded-md px-7 py-3.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        style={{ backgroundColor: theme.accentSolid }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolidHover)}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolid)}
      >
        {submitting ? "처리 중..." : submitLabel}
      </button>

      <style jsx>{`
        .opening-rsvp-input:focus {
          border-color: ${theme.accentSolid};
        }
      `}</style>
    </form>
  );
}
