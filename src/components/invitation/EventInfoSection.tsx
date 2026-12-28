"use client";

import { motion } from "motion/react";
import type { OpeningTheme } from "@/data/companies";

export default function EventInfoSection({
  theme,
  title,
  eventDateLabel,
  eventWeekdayLabel,
  eventTimeLabel,
  venueName,
  venueDetail,
  noFlowerNotice,
}: {
  theme: OpeningTheme;
  title: string;
  eventDateLabel: string;
  eventWeekdayLabel: string;
  eventTimeLabel: string;
  venueName: string;
  venueDetail: string;
  noFlowerNotice: string;
}) {
  const hasSchedule = Boolean(eventDateLabel);

  return (
    <section
      id="event-info"
      className="px-6 py-24 text-center text-[#F5F7FB]"
      style={{ backgroundColor: theme.bgCard }}
    >
      {hasSchedule ? (
        <>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            style={{ fontFamily: "var(--font-opening-en)" }}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            {eventDateLabel}
            <span className="mx-2" style={{ color: theme.mutedOnDark }}>
              ·
            </span>
            {eventWeekdayLabel}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-3 text-xl font-semibold"
          >
            {eventTimeLabel}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 break-keep text-base font-medium text-[#F5F7FB]"
          >
            {title}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-2 break-keep text-base"
            style={{ color: theme.mutedOnDark }}
          >
            {venueName}
            {venueDetail ? (
              <>
                <br />
                {venueDetail}
              </>
            ) : null}
          </motion.p>
        </>
      ) : (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="break-keep text-base"
          style={{ color: theme.mutedOnDark }}
        >
          행사 일정은 추후 안내드립니다.
        </motion.p>
      )}

      {noFlowerNotice && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="mx-auto mt-10 max-w-xs break-keep text-xs leading-relaxed whitespace-pre-line"
          style={{ color: theme.mutedOnDarkFaint }}
        >
          {noFlowerNotice}
        </motion.p>
      )}
    </section>
  );
}
