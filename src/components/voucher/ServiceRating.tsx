"use client";

import Reveal from "@/components/Reveal";
import { useCountUp } from "@/hooks/useCountUp";
import { useInViewOnce } from "@/hooks/useInViewOnce";
import { VOUCHER_RATING_CARDS, VOUCHER_RATING_METRICS } from "@/data/voucher";

const RING_RADIUS = 58;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function RatingCard({
  card,
  visible,
  delay,
}: {
  card: (typeof VOUCHER_RATING_CARDS)[number];
  visible: boolean;
  delay: number;
}) {
  const value = useCountUp(card.value, visible, 1200);

  return (
    <Reveal
      delay={delay}
      className="flex flex-col items-center gap-3 rounded-2xl border border-line px-6 py-8"
    >
      <div className="relative h-36 w-36">
        <svg aria-hidden viewBox="0 0 132 132" className="h-full w-full -rotate-90">
          <circle cx="66" cy="66" r={RING_RADIUS} fill="none" strokeWidth="7" className="stroke-line" />
          <circle
            cx="66"
            cy="66"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - value / 10)}
            className="stroke-accent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black tabular-nums text-accent">{value.toFixed(1)}</span>
          <span className="text-xs font-semibold text-muted">/ 10</span>
        </div>
      </div>
      <span className="text-base font-bold text-ink">{card.labelKo}</span>
      <span className="text-xs font-semibold tracking-wide text-muted">{card.labelEn}</span>
    </Reveal>
  );
}

function RatingMetric({
  metric,
  visible,
}: {
  metric: (typeof VOUCHER_RATING_METRICS)[number];
  visible: boolean;
}) {
  const value = useCountUp(metric.value, visible, 900);

  return (
    <span className="flex items-center gap-1.5 text-sm text-ink">
      {metric.label}
      <span className="font-black text-accent">{value.toFixed(1)}</span>
    </span>
  );
}

export default function ServiceRating() {
  const { ref, inView: visible } = useInViewOnce<HTMLElement>(0.3);

  return (
    <section ref={ref} className="border-b border-line px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <Reveal className="flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-line" aria-hidden />
          <span className="text-xs font-bold tracking-[0.25em] text-muted">
            EXPORT VOUCHER SERVICE
          </span>
          <span className="h-px w-10 bg-line" aria-hidden />
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mt-4 break-keep text-2xl font-black leading-tight text-ink sm:text-3xl">
            검증된 만족도, 믿을 수 있는 파트너 WIZ CNI
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {VOUCHER_RATING_CARDS.map((card, i) => (
            <RatingCard key={card.labelEn} card={card} visible={visible} delay={120 + i * 80} />
          ))}
        </div>

        <Reveal
          delay={360}
          className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-2xl border border-line px-6 py-5"
        >
          {VOUCHER_RATING_METRICS.map((metric, i) => (
            <span key={metric.label} className="flex items-center gap-x-6">
              {i > 0 && (
                <span className="text-line" aria-hidden>
                  |
                </span>
              )}
              <RatingMetric metric={metric} visible={visible} />
            </span>
          ))}
        </Reveal>

        <p className="mt-4 text-right text-xs text-muted">
          * 수출바우처 이용기업 만족도 평가 결과 기준
        </p>
      </div>
    </section>
  );
}
