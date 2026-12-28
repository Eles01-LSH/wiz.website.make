import Link from "next/link";
import { listRsvps, getRsvpStats } from "@/lib/opening/rsvp";
import OpeningRsvpTable from "@/components/admin/OpeningRsvpTable";
import CompanyFilterTabs from "@/components/admin/CompanyFilterTabs";
import { isCompanySlug, type CompanySlug } from "@/data/companies";

export const dynamic = "force-dynamic";

export default async function AdminOpeningPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const { company: companyParam } = await searchParams;
  const company: CompanySlug | undefined = isCompanySlug(companyParam) ? companyParam : undefined;

  let rsvps, stats;
  try {
    [rsvps, stats] = await Promise.all([listRsvps(company), getRsvpStats(company)]);
  } catch {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-black text-ink">초청장 참석 회신</h1>
        <div className="rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-semibold">참석 회신 데이터를 불러오지 못했습니다.</p>
          <p className="mt-2 leading-relaxed">
            Supabase 프로젝트에 초청장용 테이블(event_settings / rsvp_responses / content_assets)이 아직
            생성되지 않았을 수 있습니다. Supabase 대시보드 → SQL Editor에서{" "}
            <code className="rounded bg-red-100 px-1.5 py-0.5">supabase/opening-schema.sql</code>과{" "}
            <code className="rounded bg-red-100 px-1.5 py-0.5">supabase/opening-storage.sql</code>을 순서대로
            실행한 뒤 새로고침해 주세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-ink">초청장 참석 회신</h1>
          <p className="mt-1 text-sm text-muted">
            전체 {stats.total.toLocaleString("ko-KR")}건의 회신이 접수되었습니다.
          </p>
        </div>
        <Link
          href={`/admin/opening/settings${company ? `?company=${company}` : ""}`}
          className="rounded-md border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
        >
          초청장 콘텐츠 설정
        </Link>
      </div>

      <CompanyFilterTabs basePath="/admin/opening" current={company ?? "all"} />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="전체 회신" value={stats.total} />
        <StatCard label="참석" value={stats.attending} />
        <StatCard label="불참" value={stats.notAttending} />
        <StatCard label="실제 참석 예정 인원" value={stats.totalAttendees} highlight />
      </div>

      <OpeningRsvpTable key={company ?? "all"} initialRsvps={rsvps} company={company ?? "all"} />
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-md border px-4 py-4 ${
        highlight ? "border-accent bg-accent/5" : "border-line bg-paper"
      }`}
    >
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-black ${highlight ? "text-accent" : "text-ink"}`}>
        {value.toLocaleString("ko-KR")}
      </p>
    </div>
  );
}
