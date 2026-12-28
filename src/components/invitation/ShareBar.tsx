"use client";

import { useEffect, useState } from "react";
import { Share2, Check } from "lucide-react";
import { OPENING_SHARE_TITLE } from "@/data/opening";
import type { OpeningTheme } from "@/data/companies";

export default function ShareBar({
  theme,
  shareDescription,
}: {
  theme: OpeningTheme;
  shareDescription: string;
}) {
  const [copied, setCopied] = useState(false);
  // 참석 여부 회신(RSVP) 섹션이 화면에 보이기 시작하면, 하단 플로팅 버튼은
  // 중복이므로 숨긴다.
  const [rsvpSectionVisible, setRsvpSectionVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("rsvp");
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => setRsvpSectionVisible(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title: OPENING_SHARE_TITLE, text: shareDescription, url });
        return;
      } catch {
        // 공유 취소 — 별도 처리 없이 종료.
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 무시
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        aria-label="초청장 공유하기"
        className="fixed top-5 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
      >
        {copied ? <Check size={18} /> : <Share2 size={18} />}
      </button>

      <a
        href="#rsvp"
        aria-hidden={rsvpSectionVisible}
        tabIndex={rsvpSectionVisible ? -1 : undefined}
        className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition ${
          rsvpSectionVisible ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        style={{ backgroundColor: theme.accentSolid }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolidHover)}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.accentSolid)}
      >
        참석 여부 회신
      </a>
    </>
  );
}
