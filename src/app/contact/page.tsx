"use client";

import { useRef, useState, useSyncExternalStore, type DragEvent, type FormEvent } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import NaverMap from "@/components/NaverMap";
import PrivacyConsent from "@/components/PrivacyConsent";
import { PaperclipIcon, XIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";
import {
  CONTACT_INFO,
  NAVER_PLACE_URL,
  OFFICE_COORDINATES,
  PROJECT_TYPES,
  BUDGET_RANGES,
  ALLOWED_ATTACHMENT_EXTENSIONS,
  MAX_ATTACHMENT_SIZE_MB,
  MAX_TOTAL_ATTACHMENT_SIZE_MB,
  CONTACT_ATTACHMENTS_BUCKET,
} from "@/data/contact";

const ADDRESS = CONTACT_INFO.find((info) => info.label === "ADDRESS")?.value ?? "";
const EMAIL = CONTACT_INFO.find((info) => info.label === "EMAIL")?.value ?? "";
const MAX_ATTACHMENT_BYTES = MAX_ATTACHMENT_SIZE_MB * 1024 * 1024;
const MAX_TOTAL_ATTACHMENT_BYTES = MAX_TOTAL_ATTACHMENT_SIZE_MB * 1024 * 1024;

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

type ContactCategory = "production" | "studio";

function subscribeNoop() {
  return () => {};
}

function getCategoryFromUrl(): ContactCategory {
  return new URLSearchParams(window.location.search).get("category") === "studio"
    ? "studio"
    : "production";
}

function getCategoryServerSnapshot(): ContactCategory {
  return "production";
}

function isAllowedFile(file: File) {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  return ALLOWED_ATTACHMENT_EXTENSIONS.includes(ext);
}

async function uploadFile(file: File): Promise<{ filename: string; path: string }> {
  const supabase = createClient();

  // Supabase Storage 키는 공백·한글 등이 섞이면 InvalidKey로 거부되므로,
  // 저장 경로는 UUID(+확장자)만 쓰고 원래 파일명은 이메일 표시용으로 따로 넘긴다.
  const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
  const uniquePath = `${crypto.randomUUID()}${ext}`;

  const { error } = await supabase.storage
    .from(CONTACT_ATTACHMENTS_BUCKET)
    .upload(uniquePath, file);

  if (error) throw error;
  return { filename: file.name, path: uniquePath };
}

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [attachmentsFailed, setAttachmentsFailed] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // STUDIO 페이지 등에서 "?category=studio"로 넘어오면 스튜디오 예약 탭이 미리 선택되어 있다.
  const urlCategory = useSyncExternalStore(
    subscribeNoop,
    getCategoryFromUrl,
    getCategoryServerSnapshot
  );
  const [categoryOverride, setCategoryOverride] = useState<ContactCategory | null>(null);
  const category = categoryOverride ?? urlCategory;

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;

    const accepted: File[] = [];
    let error: string | null = null;
    let runningTotal = files.reduce((sum, f) => sum + f.size, 0);

    Array.from(list).forEach((file) => {
      if (!isAllowedFile(file)) {
        error = `지원하지 않는 파일 형식입니다: ${file.name}`;
        return;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        error = `파일 용량이 ${MAX_ATTACHMENT_SIZE_MB}MB를 초과합니다: ${file.name}`;
        return;
      }
      if (runningTotal + file.size > MAX_TOTAL_ATTACHMENT_BYTES) {
        error = `첨부파일 전체 용량은 ${MAX_TOTAL_ATTACHMENT_SIZE_MB}MB를 넘을 수 없습니다: ${file.name}`;
        return;
      }
      runningTotal += file.size;
      accepted.push(file);
    });

    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted]);
    }
    setFileError(error);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    setSending(true);

    const form = new FormData(e.currentTarget);

    try {
      let attachments: { filename: string; path: string }[] = [];
      let message = form.get("message");
      let uploadFailed = false;
      if (files.length > 0) {
        setUploadingFiles(true);
        try {
          attachments = await Promise.all(files.map(uploadFile));
        } catch {
          // 파일 저장소 장애로 문의 자체를 잃지 않도록, 첨부 없이 보내고 실패 사실을 본문에 남긴다.
          uploadFailed = true;
          message = `${message ?? ""}\n\n[첨부파일 업로드 실패] ${files.map((f) => f.name).join(", ")}`;
        } finally {
          setUploadingFiles(false);
        }
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          company: form.get("company"),
          contactName: form.get("contactName"),
          phone: form.get("phone"),
          email: form.get("email"),
          projectType: form.get("projectType"),
          budget: form.get("budget"),
          timeline: form.get("timeline"),
          desiredDate: form.get("desiredDate"),
          desiredTime: form.get("desiredTime"),
          purpose: form.get("purpose"),
          message,
          attachments,
          consent: form.get("consent") === "on",
        }),
      });

      if (!res.ok) throw new Error();
      setAttachmentsFailed(uploadFailed);
      setSubmitted(true);
    } catch {
      setSubmitError("문의 전송에 실패했습니다. 잠시 후 다시 시도해주시거나 전화로 연락해주세요.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Header />
      <main>
        <PageHero
          label={category === "studio" ? "STUDIO RESERVATION" : "PROJECT INQUIRY"}
          title={category === "studio" ? "스튜디오 예약 문의" : "제작 문의"}
          description={
            category === "studio"
              ? "호리존 스튜디오 대관을 원하신다면 희망 일정과 목적을 남겨주세요. 확인 후 담당자가 안내드립니다."
              : "프로젝트의 목적과 방향을 알려주시면, WIZ CNI가 가장 적합한 제작 방식을 제안합니다."
          }
        />

        <section className="px-6 pt-16 pb-10 md:px-10 md:pt-20 md:pb-12">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 md:grid-cols-[1fr_1.3fr]">
            <div className="flex flex-col gap-8">
              <NaverMap
                address={ADDRESS}
                fallbackHref={NAVER_PLACE_URL}
                coordinates={OFFICE_COORDINATES}
              />

              <div className="flex flex-col gap-6 border-t border-line pt-6">
                {CONTACT_INFO.map((info) => (
                  <div key={info.label}>
                    <p className="text-xs font-semibold tracking-[0.3em] text-muted">
                      {info.label}
                    </p>
                    <p className="mt-2 text-base font-medium text-ink">
                      {info.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              {submitted ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center rounded-md bg-mist text-center">
                  <p className="text-2xl font-black text-ink">Thank you</p>
                  <p className="mt-3 text-sm text-muted">
                    문의가 접수되었습니다. 영업일 기준 1~2일 이내에 담당자가 연락드리겠습니다.
                  </p>
                  {attachmentsFailed && (
                    <p className="mt-3 px-6 text-sm font-medium text-red-500">
                      첨부파일은 전송되지 않았습니다. 파일은 {EMAIL}로 보내주세요.
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="mb-6 inline-flex w-fit rounded-md border border-line bg-mist p-1">
                    {(
                      [
                        { value: "production", label: "영상제작 문의" },
                        { value: "studio", label: "스튜디오 예약" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setCategoryOverride(tab.value)}
                        className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                          category === tab.value
                            ? "bg-paper text-ink shadow-sm"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <form key={category} onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div
                    className={`grid grid-cols-1 gap-5 ${
                      category === "production" ? "sm:grid-cols-2" : ""
                    }`}
                  >
                    {category === "production" && (
                      <input
                        required
                        type="text"
                        name="company"
                        placeholder="회사/기관명"
                        className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                      />
                    )}
                    <input
                      required
                      type="text"
                      name="contactName"
                      placeholder={category === "studio" ? "예약자명" : "담당자명"}
                      className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <input
                      required
                      type="tel"
                      name="phone"
                      placeholder="연락처"
                      className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                    />
                    <input
                      required
                      type="email"
                      name="email"
                      placeholder="이메일"
                      className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                    />
                  </div>

                  {category === "production" ? (
                    <>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <select
                          required
                          name="projectType"
                          defaultValue=""
                          className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                        >
                          <option value="" disabled>
                            프로젝트 종류
                          </option>
                          {PROJECT_TYPES.map((type) => (
                            <option key={type.en} value={type.en}>
                              {type.ko} / {type.en}
                            </option>
                          ))}
                        </select>

                        <select
                          name="budget"
                          defaultValue=""
                          className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                        >
                          <option value="" disabled>
                            예상 예산 (선택)
                          </option>
                          {BUDGET_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        name="timeline"
                        placeholder="희망 제작 일정 (선택, 예: 2026년 3월 초 촬영 희망)"
                        className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                      />
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <input
                          required
                          type="date"
                          name="desiredDate"
                          aria-label="희망 대관 일자"
                          className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                        />
                        <input
                          type="text"
                          name="desiredTime"
                          placeholder="희망 시간대 (예: 오전 9시 ~ 12시)"
                          className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                        />
                      </div>

                      <input
                        type="text"
                        name="purpose"
                        placeholder="대관 목적 (예: 제품 촬영, 인터뷰 촬영 등)"
                        className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                      />
                    </>
                  )}

                  {category === "production" && (
                    <>
                      <textarea
                        required
                        name="message"
                        rows={6}
                        placeholder="프로젝트의 목적과 방향, 참고할 만한 레퍼런스가 있다면 자유롭게 남겨주세요."
                        className="rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent"
                      />

                      <div>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragActive(true);
                          }}
                          onDragLeave={() => setDragActive(false)}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors ${
                            dragActive
                              ? "border-accent bg-accent/5"
                              : "border-line hover:border-accent"
                          }`}
                        >
                          <PaperclipIcon className="h-5 w-5 text-muted" />
                          <p className="text-sm font-medium text-ink">
                            참고 자료 첨부{" "}
                            <span className="text-muted">(선택, 클릭 또는 드래그하여 업로드)</span>
                          </p>
                          <p className="text-xs text-muted">
                            PDF, PPT, DOC, JPG, PNG, ZIP · 파일당 최대 {MAX_ATTACHMENT_SIZE_MB}MB
                          </p>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept={ALLOWED_ATTACHMENT_EXTENSIONS.join(",")}
                            onChange={(e) => addFiles(e.target.files)}
                            className="hidden"
                          />
                        </div>

                        {fileError && (
                          <p className="mt-2 text-xs font-medium text-red-500">{fileError}</p>
                        )}

                        {files.length > 0 && (
                          <ul className="mt-3 flex flex-col gap-2">
                            {files.map((file, i) => (
                              <li
                                key={`${file.name}-${i}`}
                                className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-xs"
                              >
                                <span className="truncate text-ink">{file.name}</span>
                                <span className="flex shrink-0 items-center gap-3 text-muted">
                                  {formatFileSize(file.size)}
                                  <button
                                    type="button"
                                    onClick={() => removeFile(i)}
                                    aria-label={`${file.name} 제거`}
                                    className="text-muted transition-colors hover:text-accent"
                                  >
                                    <XIcon />
                                  </button>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </>
                  )}

                  <PrivacyConsent />

                  <div className="flex flex-col items-end gap-2">
                    {submitError && (
                      <p className="self-end text-xs font-medium text-red-500">{submitError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex w-fit items-center gap-2 self-end rounded-md bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {uploadingFiles
                        ? "첨부파일 업로드 중..."
                        : sending
                          ? "전송 중..."
                          : category === "studio"
                            ? "예약 문의 보내기"
                            : "프로젝트 상담 시작하기"}
                      {!sending && <span aria-hidden>→</span>}
                    </button>
                    <p className="text-xs text-muted">
                      영업일 기준 1~2일 이내에 담당자가 연락드립니다.
                    </p>
                  </div>
                </form>
                </>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
