import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VoucherHero from "@/components/voucher/VoucherHero";
import OfficialServices from "@/components/voucher/OfficialServices";
import AboutExportVoucher from "@/components/voucher/AboutExportVoucher";
import WhyWizVoucher from "@/components/voucher/WhyWizVoucher";
import VoucherProcess from "@/components/voucher/VoucherProcess";
import ServiceRating from "@/components/voucher/ServiceRating";
import VoucherCTA from "@/components/voucher/VoucherCTA";

import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "수출바우처 | WIZ CNI",
  description:
    "수출바우처 수행기관 위즈씨엔아이. 해외 시장을 향한 홍보영상, SNS 콘텐츠, CF·바이럴 영상을 기획부터 최종 제작까지 완성합니다.",
  path: "/voucher",
});

export default function VoucherPage() {
  return (
    <>
      <Header />
      <main>
        <VoucherHero />
        <OfficialServices />
        <AboutExportVoucher />
        <WhyWizVoucher />
        <VoucherProcess />
        <ServiceRating />
        <VoucherCTA />
      </main>
      <Footer />
    </>
  );
}
