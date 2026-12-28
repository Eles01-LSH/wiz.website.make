import Image from "next/image";
import SectionLabel from "@/components/Eyebrow";
import Reveal from "@/components/Reveal";
import { VOUCHER_SERVICES } from "@/data/voucher";

export default function OfficialServices() {
  return (
    <section className="border-b border-line px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-7xl">
        <Reveal className="max-w-2xl">
          <SectionLabel>OFFICIAL SERVICES</SectionLabel>
          <h2 className="mt-4 text-3xl font-black leading-tight text-ink sm:text-4xl">
            수출을 위한 콘텐츠,
            <br />
            목적에 맞게 제작합니다.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
            WIZ CNI는 수출바우처 공식 서비스 메뉴를 통해
            <br />
            홍보영상제작, SNS콘텐츠제작, CF바이럴 영상제작 서비스를 제공합니다.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {VOUCHER_SERVICES.map((service, i) => {
            return (
              <Reveal key={service.index} delay={i * 100}>
                <div
                  className="voucher-card group relative flex min-h-80 flex-col lg:aspect-square overflow-hidden rounded-2xl bg-[#f3f6fb] p-7 transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-8"
                >
                  <div aria-hidden className="voucher-card-scene absolute inset-0 overflow-hidden">
                    <Image
                      src={service.scene}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold tracking-[0.2em] text-(--card-accent)">
                        {service.index} / {service.englishTitle}
                      </span>
                      <service.icon className="h-7 w-7 shrink-0 text-(--card-accent)" />
                    </div>
                    <h3 className="mt-3 text-2xl font-black leading-tight text-(--card-title) sm:text-3xl">
                      {service.title}
                    </h3>
                    <p className="mt-4 flex-1 break-keep text-sm leading-relaxed text-(--card-body)">
                      {service.desc}
                    </p>
                    <p className="mt-6 border-t border-(--card-line) break-keep pt-4 text-xs font-medium leading-relaxed text-(--card-body)">
                      {service.keywords.join(" · ")}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
