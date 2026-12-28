import Link from "next/link";
import { OPENING_THEMES, type CompanySlug } from "@/data/companies";

/**
 * 관리자 화면 상단 회사 선택 탭. 쿼리스트링(?company=)으로 선택 상태를 유지해
 * 서버 컴포넌트에서 그대로 필터링된 데이터를 받아올 수 있게 한다.
 */
export default function CompanyFilterTabs({
  basePath,
  current,
  includeAll = true,
}: {
  basePath: string;
  current: CompanySlug | "all";
  includeAll?: boolean;
}) {
  const options: { value: CompanySlug | "all"; label: string }[] = [
    ...(includeAll ? [{ value: "all" as const, label: "전체" }] : []),
    ...Object.values(OPENING_THEMES).map((theme) => ({ value: theme.slug, label: theme.label })),
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-line bg-paper p-1">
      {options.map((opt) => {
        const isActive = opt.value === current;
        const href = opt.value === "all" ? basePath : `${basePath}?company=${opt.value}`;
        return (
          <Link
            key={opt.value}
            href={href}
            className={`rounded px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              isActive ? "bg-accent text-white" : "text-ink/70 hover:text-accent"
            }`}
          >
            {opt.label}
          </Link>
        );
      })}
    </div>
  );
}
