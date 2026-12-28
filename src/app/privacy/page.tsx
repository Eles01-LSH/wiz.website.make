import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { pageMetadata } from "@/lib/seo";
import { PRIVACY_EFFECTIVE_DATE, PRIVACY_SECTIONS } from "@/data/privacy";

export const metadata = pageMetadata({
  title: "개인정보처리방침 | WIZ CNI",
  description: "㈜위즈씨엔아이 홈페이지의 개인정보 수집 항목, 이용 목적, 보유 기간과 이용자의 권리를 안내합니다.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          label="PRIVACY POLICY"
          title="개인정보처리방침"
          description={`시행일: ${PRIVACY_EFFECTIVE_DATE}`}
        />

        <section className="px-6 py-16 md:px-10 md:py-20">
          <div className="mx-auto flex max-w-3xl flex-col gap-12 break-keep">
            {PRIVACY_SECTIONS.map((section, i) => (
              <div key={section.title}>
                <h2 className="text-lg font-black text-ink md:text-xl">
                  {i + 1}. {section.title}
                </h2>
                {section.paragraphs?.map((text) => (
                  <p key={text} className="mt-3 text-sm leading-relaxed text-muted md:text-base">
                    {text}
                  </p>
                ))}
                {section.items && (
                  <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted md:text-base">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
