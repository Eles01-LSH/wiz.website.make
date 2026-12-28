"use client";

import SectionLabel from "@/components/Eyebrow";
import Reveal from "@/components/Reveal";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { VOUCHER_LINK, VOUCHER_PROCESS } from "@/data/voucher";

/** 수출바우처 안내와 진행 절차를 한 구역으로 보여준다. */
export default function VoucherProcess() {
  const { ref, inView } = useInViewOnce<HTMLOListElement>(0.25);

  return (
    <section className="border-b border-line bg-mist px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-7xl">
        <Reveal className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-end md:gap-16">
          <div>
            <SectionLabel>HOW IT WORKS</SectionLabel>
            <h2 className="mt-4 text-3xl font-black leading-tight text-ink sm:text-4xl">
              수출바우처로
              <br />
              글로벌 콘텐츠를 시작하세요.
            </h2>
          </div>
          <div>
            <p className="break-keep text-sm leading-relaxed text-muted md:text-base">
              수출바우처는 기업의 해외시장 진출에 필요한 서비스를 바우처 방식으로 활용할 수 있도록
              지원하는 수출지원사업입니다. 참여기업은 필요한 서비스를 고르고, 등록된 수행기관과
              프로젝트를 진행합니다.
            </p>
            <a
              href={VOUCHER_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-ink"
            >
              수출바우처 공식 서비스 확인하기
              <span aria-hidden>↗</span>
            </a>
          </div>
        </Reveal>

        <ol
          ref={ref}
          className={`voucher-timeline mt-16 grid grid-cols-1 gap-y-10 lg:grid-cols-6 lg:gap-x-6 ${
            inView ? "is-active" : ""
          }`}
        >
          {VOUCHER_PROCESS.map((step, i) => (
            <li
              key={step.index}
              className="voucher-step relative pl-14 lg:pl-0 lg:pt-14"
              style={{ "--step-delay": `${i * 180}ms` } as React.CSSProperties}
            >
              <span className="voucher-step-dot absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-xs font-black">
                {step.index}
              </span>
              <h3 className="text-base font-black text-ink">{step.subtitle}</h3>
              <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-muted">{step.title}</p>
              <p className="mt-3 break-keep text-sm leading-relaxed text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
