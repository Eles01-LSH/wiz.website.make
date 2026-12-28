import { getEventSettings, getContentAssets } from "@/lib/opening/settings";
import OpeningSettingsForm from "@/components/admin/OpeningSettingsForm";
import CompanyFilterTabs from "@/components/admin/CompanyFilterTabs";
import { isCompanySlug, OPENING_THEMES, type CompanySlug } from "@/data/companies";

export const dynamic = "force-dynamic";

export default async function AdminOpeningSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const { company: companyParam } = await searchParams;
  const company: CompanySlug = isCompanySlug(companyParam) ? companyParam : "wiz_cni";
  const theme = OPENING_THEMES[company];

  const [settings, spacePhotos, parkingImages] = await Promise.all([
    getEventSettings(company),
    getContentAssets(company, "space_photo"),
    getContentAssets(company, "parking_image"),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-ink">초청장 콘텐츠 설정</h1>
        <p className="mt-1 text-sm text-muted">
          {theme.basePath} 페이지에 표시되는 행사 정보, 안내 문구, 사진을 관리합니다.
        </p>
      </div>

      <CompanyFilterTabs basePath="/admin/opening/settings" current={company} includeAll={false} />

      <OpeningSettingsForm
        key={company}
        company={company}
        initialSettings={settings}
        initialSpacePhotos={spacePhotos}
        initialParkingImages={parkingImages}
      />
    </div>
  );
}
