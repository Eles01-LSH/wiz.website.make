"use client";

import { useMemo, useState } from "react";
import type { RsvpResponse } from "@/lib/opening/rsvp";
import { MAX_ATTENDEE_COUNT, ATTENDEE_COUNT_NOTE_MAX_LENGTH } from "@/data/opening";
import { OPENING_THEMES, type CompanySlug } from "@/data/companies";

type AttendingFilter = "all" | "attending" | "not_attending";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  });
}

type EditDraft = {
  name: string;
  organization: string;
  phone: string;
  attending: boolean;
  attendeeCount: number;
  attendeeCountNote: string;
};

export default function OpeningRsvpTable({
  initialRsvps,
  company,
}: {
  initialRsvps: RsvpResponse[];
  company: CompanySlug | "all";
}) {
  const showCompanyColumn = company === "all";
  const [rsvps, setRsvps] = useState(initialRsvps);
  const [query, setQuery] = useState("");
  const [attendingFilter, setAttendingFilter] = useState<AttendingFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditDraft | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (attendingFilter === "attending" && !r.attending) return false;
      if (attendingFilter === "not_attending" && r.attending) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.organization.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    });
  }, [rsvps, query, attendingFilter]);

  function startEdit(r: RsvpResponse) {
    setEditingId(r.id);
    setDraft({
      name: r.name,
      organization: r.organization,
      phone: r.phone,
      attending: r.attending,
      attendeeCount: r.attending ? r.attendeeCount : 1,
      attendeeCountNote: r.attendeeCountNote,
    });
    setErrorMessage(null);
  }

  async function saveEdit(id: string) {
    if (!draft) return;
    setPendingId(id);
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/admin/opening/responses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setErrorMessage(data?.error ?? "수정 중 오류가 발생했습니다.");
        return;
      }

      setRsvps((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                ...draft,
                attendeeCount: draft.attending ? draft.attendeeCount : 0,
                attendeeCountNote:
                  draft.attending && draft.attendeeCount === MAX_ATTENDEE_COUNT ? draft.attendeeCountNote : "",
              }
            : r
        )
      );
      setEditingId(null);
      setDraft(null);
    } catch {
      setErrorMessage("네트워크 오류로 수정에 실패했습니다.");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteRsvp(id: string, name: string) {
    if (!window.confirm(`${name}님의 회신을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`)) return;

    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/opening/responses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRsvps((prev) => prev.filter((r) => r.id !== id));
      } else {
        setErrorMessage("삭제 중 오류가 발생했습니다.");
      }
    } catch {
      setErrorMessage("네트워크 오류로 삭제에 실패했습니다.");
    } finally {
      setPendingId(null);
    }
  }

  async function invalidateLink(id: string) {
    if (!window.confirm("이 방문자의 수정 링크를 무효화하시겠습니까?")) return;

    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/opening/responses/${id}/invalidate-token`, {
        method: "POST",
      });
      if (res.ok) {
        setRsvps((prev) => prev.map((r) => (r.id === id ? { ...r, hasActiveEditLink: false } : r)));
      } else {
        setErrorMessage("링크 무효화 중 오류가 발생했습니다.");
      }
    } catch {
      setErrorMessage("네트워크 오류로 링크 무효화에 실패했습니다.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="성함 · 소속 · 휴대전화 검색"
          className="w-full max-w-xs rounded-md border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
        />

        <select
          value={attendingFilter}
          onChange={(e) => setAttendingFilter(e.target.value as AttendingFilter)}
          className="rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
        >
          <option value="all">참석여부: 전체</option>
          <option value="attending">참석</option>
          <option value="not_attending">불참</option>
        </select>

        <a
          href={`/api/admin/opening/export${company !== "all" ? `?company=${company}` : ""}`}
          className="ml-auto inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink"
        >
          Excel 다운로드
        </a>
      </div>

      {errorMessage && (
        <p className="text-xs font-medium text-red-500" role="alert">
          {errorMessage}
        </p>
      )}

      <p className="text-xs text-muted">
        {filtered.length.toLocaleString("ko-KR")}건 표시 중 (전체 {rsvps.length.toLocaleString("ko-KR")}건)
      </p>

      <div className="overflow-x-auto rounded-md border border-line bg-paper">
        <table className="w-full min-w-[1100px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-mist text-left text-xs font-semibold whitespace-nowrap text-muted">
              {showCompanyColumn && <th className="px-3 py-3">회사</th>}
              <th className="px-3 py-3">성함</th>
              <th className="px-3 py-3">소속/회사명</th>
              <th className="px-3 py-3">휴대전화</th>
              <th className="px-3 py-3">참석여부</th>
              <th className="px-3 py-3">참석인원</th>
              <th className="px-3 py-3">제출일시</th>
              <th className="px-3 py-3">수정링크</th>
              <th className="px-3 py-3">관리</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={showCompanyColumn ? 9 : 8} className="px-4 py-10 text-center text-muted">
                  조건에 맞는 회신이 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const isEditing = editingId === r.id && draft;
                return (
                  <tr key={r.id} className="border-b border-line align-top whitespace-nowrap last:border-b-0">
                    {showCompanyColumn && (
                      <td className="px-3 py-3 text-ink">{OPENING_THEMES[r.company].label}</td>
                    )}
                    {isEditing ? (
                      <>
                        <td className="px-3 py-2">
                          <input
                            value={draft.name}
                            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                            className="w-28 rounded border border-line px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={draft.organization}
                            onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                            className="w-32 rounded border border-line px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            value={draft.phone}
                            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                            className="w-32 rounded border border-line px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={draft.attending ? "yes" : "no"}
                            onChange={(e) => {
                              const attending = e.target.value === "yes";
                              setDraft({
                                ...draft,
                                attending,
                                attendeeCount: attending ? Math.max(1, draft.attendeeCount) : 0,
                              });
                            }}
                            className="rounded border border-line px-2 py-1 text-sm"
                          >
                            <option value="yes">참석</option>
                            <option value="no">불참</option>
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-col gap-1">
                            <input
                              type="number"
                              min={1}
                              max={MAX_ATTENDEE_COUNT}
                              value={draft.attendeeCount}
                              disabled={!draft.attending}
                              onChange={(e) =>
                                setDraft({ ...draft, attendeeCount: Number(e.target.value) })
                              }
                              className="w-16 rounded border border-line px-2 py-1 text-sm disabled:opacity-50"
                            />
                            {draft.attending && draft.attendeeCount === MAX_ATTENDEE_COUNT && (
                              <input
                                value={draft.attendeeCountNote}
                                onChange={(e) =>
                                  setDraft({
                                    ...draft,
                                    attendeeCountNote: e.target.value.slice(0, ATTENDEE_COUNT_NOTE_MAX_LENGTH),
                                  })
                                }
                                placeholder="실제 인원수"
                                className="w-28 rounded border border-line px-2 py-1 text-sm"
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-muted">{formatDate(r.createdAt)}</td>
                        <td className="px-3 py-2 text-muted">
                          {r.hasActiveEditLink ? "유효" : "무효화됨"}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={pendingId === r.id}
                              onClick={() => saveEdit(r.id)}
                              className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink disabled:opacity-60"
                            >
                              저장
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setDraft(null);
                              }}
                              className="rounded-md bg-mist px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-line"
                            >
                              취소
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-3 font-medium text-ink">{r.name}</td>
                        <td className="px-3 py-3 text-ink">{r.organization || "-"}</td>
                        <td className="px-3 py-3 text-ink">{r.phone}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-semibold ${
                              r.attending ? "bg-accent/10 text-accent" : "bg-mist text-muted"
                            }`}
                          >
                            {r.attending ? "참석" : "불참"}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-ink">
                          {r.attending
                            ? r.attendeeCount === MAX_ATTENDEE_COUNT
                              ? `${MAX_ATTENDEE_COUNT}명 이상${r.attendeeCountNote ? ` (${r.attendeeCountNote})` : ""}`
                              : `${r.attendeeCount}명`
                            : "-"}
                        </td>
                        <td className="px-3 py-3 text-muted">{formatDate(r.createdAt)}</td>
                        <td className="px-3 py-3 text-muted">
                          {r.hasActiveEditLink ? "유효" : "무효화됨"}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(r)}
                              className="rounded-md bg-mist px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-line"
                            >
                              수정
                            </button>
                            {r.hasActiveEditLink && (
                              <button
                                type="button"
                                disabled={pendingId === r.id}
                                onClick={() => invalidateLink(r.id)}
                                className="rounded-md bg-mist px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-line disabled:opacity-60"
                              >
                                링크무효화
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={pendingId === r.id}
                              onClick={() => deleteRsvp(r.id, r.name)}
                              className="rounded-md bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/20 disabled:opacity-60"
                            >
                              삭제
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
