import Link from "next/link";
import { CONTACT_PRIVACY_ITEMS } from "@/data/contact";

/** 문의 폼 공용 개인정보 수집·이용 동의. 폼 안에 두면 name="consent"로 전송된다. */
export default function PrivacyConsent() {
  return (
    <div className="rounded-md border border-line bg-mist px-4 py-4 break-keep">
      <p className="text-xs font-bold text-ink">개인정보 수집·이용 안내</p>
      <dl className="mt-2 flex flex-col gap-1 text-xs leading-relaxed text-muted">
        {CONTACT_PRIVACY_ITEMS.map((item) => (
          <div key={item.label} className="flex gap-2">
            <dt className="shrink-0 font-semibold">{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        동의를 거부할 수 있으며, 이 경우 온라인 문의가 제한됩니다. 전화로도 문의하실 수 있습니다.{" "}
        <Link href="/privacy" target="_blank" className="font-semibold text-ink underline">
          개인정보처리방침 보기
        </Link>
      </p>
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
        <input required type="checkbox" name="consent" className="h-4 w-4 shrink-0 accent-accent" />
        개인정보 수집·이용에 동의합니다. (필수)
      </label>
    </div>
  );
}
