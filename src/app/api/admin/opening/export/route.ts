import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { listRsvps } from "@/lib/opening/rsvp";
import { isCompanySlug, OPENING_THEMES } from "@/data/companies";
import { MAX_ATTENDEE_COUNT } from "@/data/opening";

function formatAttendeeCount(attending: boolean, attendeeCount: number, attendeeCountNote: string) {
  if (!attending) return 0;
  if (attendeeCount === MAX_ATTENDEE_COUNT) {
    return `${MAX_ATTENDEE_COUNT}명 이상${attendeeCountNote ? ` (${attendeeCountNote})` : ""}`;
  }
  return attendeeCount;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Seoul",
  });
}

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const companyParam = new URL(request.url).searchParams.get("company");
  const company = isCompanySlug(companyParam) ? companyParam : undefined;

  let rsvps;
  try {
    rsvps = await listRsvps(company);
  } catch {
    return NextResponse.json({ error: "명단을 불러오는 중 오류가 발생했습니다." }, { status: 500 });
  }

  const rows = rsvps.map((r, i) => ({
    No: i + 1,
    회사: OPENING_THEMES[r.company].label,
    성함: r.name,
    "소속/회사명": r.organization,
    휴대전화: r.phone,
    참석여부: r.attending ? "참석" : "불참",
    참석인원: formatAttendeeCount(r.attending, r.attendeeCount, r.attendeeCountNote),
    제출일시: formatDate(r.createdAt),
    최근수정일시: formatDate(r.updatedAt),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  const phoneColIndex = Object.keys(rows[0] ?? {}).indexOf("휴대전화");
  if (phoneColIndex >= 0) {
    for (let row = 0; row < rows.length; row++) {
      const cellRef = XLSX.utils.encode_cell({ r: row + 1, c: phoneColIndex });
      const cell = worksheet[cellRef];
      if (cell) {
        cell.t = "s";
        cell.z = "@";
      }
    }
  }

  worksheet["!cols"] = [
    { wch: 6 },
    { wch: 10 },
    { wch: 12 },
    { wch: 18 },
    { wch: 16 },
    { wch: 10 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "참석회신");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const companyLabel = company ? OPENING_THEMES[company].label.replace(/[^\p{L}\p{N}]/gu, "") : "전체";
  const filename = `${companyLabel}_참석회신_${dateStamp}.xlsx`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="opening-rsvp.xlsx"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    },
  });
}
