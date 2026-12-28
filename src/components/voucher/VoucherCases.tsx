"use client";

import { useCallback, useState } from "react";
import SectionLabel from "@/components/Eyebrow";
import Reveal from "@/components/Reveal";
import ProjectThumbnail from "@/components/ProjectThumbnail";
import VideoModal from "@/components/VideoModal";
import { PlayIcon } from "@/components/icons";
import { PROJECTS, type Project } from "@/data/projects";
import { VOUCHER_CASES } from "@/data/voucher";

const CASES = VOUCHER_CASES.flatMap((item) => {
  const project = PROJECTS.find((p) => p.youtubeId === item.youtubeId);
  return project ? [{ ...item, project }] : [];
});

export default function VoucherCases() {
  const [active, setActive] = useState<Project | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section id="voucher-cases" className="border-b border-line px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-7xl">
        <Reveal className="max-w-2xl">
          <SectionLabel>GLOBAL WORKS</SectionLabel>
          <h2 className="mt-4 text-3xl font-black leading-tight text-ink sm:text-4xl">
            해외 시장을 위해 만든 영상
          </h2>
          <p className="mt-4 break-keep text-sm leading-relaxed text-muted md:text-base">
            제품과 기술, 문화를 현지 언어와 화면으로 전달한 제작 사례입니다.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-3 lg:grid-rows-2">
          {CASES.map((item, i) => (
            <Reveal
              key={item.youtubeId}
              delay={i * 100}
              className={i === 0 ? "lg:col-span-2 lg:row-span-2" : ""}
            >
              <button
                type="button"
                onClick={() => setActive(item.project)}
                aria-label={`${item.title} 영상 재생`}
                className="group block w-full text-left"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-mist">
                  <ProjectThumbnail youtubeId={item.youtubeId} alt="" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/35">
                    <span
                      className={`flex items-center justify-center rounded-full bg-white/95 text-ink transition-transform duration-300 group-hover:scale-110 ${
                        i === 0 ? "h-16 w-16" : "h-11 w-11"
                      }`}
                    >
                      <PlayIcon className={i === 0 ? "h-7 w-7" : "h-5 w-5"} />
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <h3
                    className={`break-keep font-black text-ink ${
                      i === 0 ? "text-xl md:text-2xl" : "text-base"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <span className="shrink-0 text-xs font-semibold text-accent">{item.version}</span>
                </div>
                {item.desc && (
                  <p className="mt-2 break-keep text-sm leading-relaxed text-muted md:text-base">
                    {item.desc}
                  </p>
                )}
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <VideoModal project={active} onClose={close} />
    </section>
  );
}
