"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { EventSettings, ContentAsset } from "@/lib/opening/settings";
import type { CompanySlug } from "@/data/companies";

const OPENING_ASSETS_BUCKET = "opening-assets";

function isoToSeoulInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function seoulInputValueToIso(value: string): string {
  return new Date(`${value}:00+09:00`).toISOString();
}

function inputClass() {
  return "w-full rounded-md border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-accent";
}

export default function OpeningSettingsForm({
  company,
  initialSettings,
  initialSpacePhotos,
  initialParkingImages,
}: {
  company: CompanySlug;
  initialSettings: EventSettings;
  initialSpacePhotos: ContentAsset[];
  initialParkingImages: ContentAsset[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [deadlineInput, setDeadlineInput] = useState(
    isoToSeoulInputValue(initialSettings.rsvpDeadlineIso)
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [spacePhotos, setSpacePhotos] = useState(initialSpacePhotos);
  const [parkingImages, setParkingImages] = useState(initialParkingImages);
  const [uploading, setUploading] = useState<"space_photo" | "parking_image" | null>(null);
  const [assetError, setAssetError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const res = await fetch(`/api/admin/opening/settings?company=${company}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          rsvpDeadlineIso: seoulInputValueToIso(deadlineInput),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setSaveError(data?.error ?? "저장 중 오류가 발생했습니다.");
        return;
      }

      setSaveMessage("저장되었습니다.");
    } catch {
      setSaveError("네트워크 오류로 저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(assetKey: "space_photo" | "parking_image", file: File) {
    setUploading(assetKey);
    setAssetError(null);

    try {
      const supabase = createClient();
      const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
      const folder = assetKey === "space_photo" ? "space" : "parking";
      const path = `${company}/${folder}/${crypto.randomUUID()}${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(OPENING_ASSETS_BUCKET)
        .upload(path, file);
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from(OPENING_ASSETS_BUCKET).getPublicUrl(path);

      const res = await fetch("/api/admin/opening/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, assetKey, url: publicUrlData.publicUrl, label: file.name }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "이미지 등록에 실패했습니다.");
      }

      const newAsset: ContentAsset = {
        id: crypto.randomUUID(),
        assetKey,
        url: publicUrlData.publicUrl,
        label: file.name,
        sortOrder: 0,
      };
      if (assetKey === "space_photo") {
        setSpacePhotos((prev) => [...prev, newAsset]);
      } else {
        setParkingImages((prev) => [...prev, newAsset]);
      }
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : "이미지 업로드 중 오류가 발생했습니다.");
    } finally {
      setUploading(null);
    }
  }

  async function handleDeleteAsset(assetKey: "space_photo" | "parking_image", id: string) {
    setAssetError(null);
    try {
      const res = await fetch(`/api/admin/opening/assets?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("이미지 삭제에 실패했습니다.");

      if (assetKey === "space_photo") {
        setSpacePhotos((prev) => prev.filter((a) => a.id !== id));
      } else {
        setParkingImages((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : "이미지 삭제 중 오류가 발생했습니다.");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5 rounded-md border border-line bg-paper p-6">
        <h2 className="text-lg font-bold text-ink">행사 정보</h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="행사명">
            <input
              value={settings.title}
              onChange={(e) => setSettings({ ...settings, title: e.target.value })}
              className={inputClass()}
            />
          </Field>
          <Field label="장소명">
            <input
              value={settings.venueName}
              onChange={(e) => setSettings({ ...settings, venueName: e.target.value })}
              className={inputClass()}
            />
          </Field>
          <Field label="행사 날짜">
            <input
              type="date"
              value={settings.eventDate}
              onChange={(e) => setSettings({ ...settings, eventDate: e.target.value })}
              className={inputClass()}
            />
          </Field>
          <Field label="행사 시간 표기">
            <input
              value={settings.eventTimeLabel}
              onChange={(e) => setSettings({ ...settings, eventTimeLabel: e.target.value })}
              className={inputClass()}
            />
          </Field>
        </div>

        <Field label="상세 주소 (도로명)">
          <input
            value={settings.venueAddress}
            onChange={(e) => setSettings({ ...settings, venueAddress: e.target.value })}
            placeholder="예: 광주광역시 북구 첨단과기로 123"
            className={inputClass()}
          />
        </Field>

        <Field label="상세 주소 및 호실">
          <input
            value={settings.venueDetail}
            onChange={(e) => setSettings({ ...settings, venueDetail: e.target.value })}
            placeholder="예: A동 3층 컨퍼런스홀"
            className={inputClass()}
          />
        </Field>

        <Field label="지도 이미지 URL (오시는 길 섹션, 비워두면 '지도 준비 중'으로 표시)">
          <input
            value={settings.mapImageUrl}
            onChange={(e) => setSettings({ ...settings, mapImageUrl: e.target.value })}
            placeholder="예: /invitation/map.png"
            className={inputClass()}
          />
        </Field>

        <Field label="행사 문의 전화번호 (초대의 글 하단, 비워두면 표시 안 함)">
          <input
            value={settings.contactPhone}
            onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
            placeholder="예: 010-1234-5678"
            className={inputClass()}
          />
        </Field>

        <Field label="초대 문구 (섹션 02 본문, 비워두면 '초대 문구 준비 중'으로 표시)">
          <textarea
            value={settings.inviteMessage}
            onChange={(e) => setSettings({ ...settings, inviteMessage: e.target.value })}
            rows={8}
            className={inputClass()}
          />
        </Field>

        <Field label="초대 문구 서명 (본문 아래 표시)">
          <textarea
            value={settings.signature}
            onChange={(e) => setSettings({ ...settings, signature: e.target.value })}
            rows={2}
            className={inputClass()}
          />
        </Field>

        <Field label="만찬 안내 (화환 사양 안내 바로 위에 표시, 비워두면 숨김)">
          <textarea
            value={settings.dinnerNotice}
            onChange={(e) => setSettings({ ...settings, dinnerNotice: e.target.value })}
            rows={2}
            className={inputClass()}
          />
        </Field>

        <Field label="화환 사양 안내 (섹션 03 하단 표시, 비워두면 숨김)">
          <textarea
            value={settings.noFlowerNotice}
            onChange={(e) => setSettings({ ...settings, noFlowerNotice: e.target.value })}
            rows={2}
            className={inputClass()}
          />
        </Field>

        <Field label="주차 안내 문구">
          <textarea
            value={settings.parkingNotice}
            onChange={(e) => setSettings({ ...settings, parkingNotice: e.target.value })}
            rows={4}
            placeholder="예: 건물 지하주차장 이용, 2시간 무료 주차"
            className={inputClass()}
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="참석 회신 마감 시각 (한국 시간)">
            <input
              type="datetime-local"
              value={deadlineInput}
              onChange={(e) => setDeadlineInput(e.target.value)}
              className={inputClass()}
            />
          </Field>

          <label className="flex items-center gap-2.5 self-end pb-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={settings.rsvpEnabled}
              onChange={(e) => setSettings({ ...settings, rsvpEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-line accent-accent"
            />
            참석 회신 받기 활성화
          </label>
        </div>

        {saveError && (
          <p className="text-xs font-medium text-red-500" role="alert">
            {saveError}
          </p>
        )}
        {saveMessage && <p className="text-xs font-medium text-accent">{saveMessage}</p>}

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex w-fit items-center gap-2 self-end rounded-md bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "저장 중..." : "저장"}
        </button>
      </section>

      <AssetSection
        title="새로운 공간 사진 (갤러리)"
        assetKey="space_photo"
        assets={spacePhotos}
        uploading={uploading === "space_photo"}
        onUpload={handleUpload}
        onDelete={handleDeleteAsset}
      />

      <AssetSection
        title="주차 안내 이미지"
        assetKey="parking_image"
        assets={parkingImages}
        uploading={uploading === "parking_image"}
        onUpload={handleUpload}
        onDelete={handleDeleteAsset}
      />

      {assetError && (
        <p className="text-xs font-medium text-red-500" role="alert">
          {assetError}
        </p>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-muted">{label}</label>
      {children}
    </div>
  );
}

function AssetSection({
  title,
  assetKey,
  assets,
  uploading,
  onUpload,
  onDelete,
}: {
  title: string;
  assetKey: "space_photo" | "parking_image";
  assets: ContentAsset[];
  uploading: boolean;
  onUpload: (assetKey: "space_photo" | "parking_image", file: File) => void;
  onDelete: (assetKey: "space_photo" | "parking_image", id: string) => void;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-md border border-line bg-paper p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent">
          {uploading ? "업로드 중..." : "이미지 추가"}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(assetKey, file);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {assets.length === 0 ? (
        <p className="text-sm text-muted">등록된 이미지가 없습니다.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {assets.map((asset) => (
            <div key={asset.id} className="group relative overflow-hidden rounded-md border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset.url} alt={asset.label} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => onDelete(assetKey, asset.id)}
                className="absolute top-2 right-2 rounded-md bg-ink/70 px-2 py-1 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
