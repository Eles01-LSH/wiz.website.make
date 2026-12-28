import type { Metadata } from "next";
import { getRsvpByEditToken } from "@/lib/opening/rsvp";
import { getEventSettings } from "@/lib/opening/settings";
import { isRsvpOpen } from "@/lib/opening/validation";
import EditRsvpClient from "@/components/invitation/EditRsvpClient";
import { OPENING_THEMES } from "@/data/companies";

export const metadata: Metadata = {
  title: "참석 여부 수정",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EditRsvpPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const rsvp = await getRsvpByEditToken(token);

  if (!rsvp || !rsvp.hasActiveEditLink) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D17] px-6 text-center text-[#F5F7FB]">
        <div>
          <p className="text-lg font-bold">유효하지 않은 수정 링크입니다.</p>
          <p className="mt-2 break-keep text-sm text-[#A8B5C9]">
            링크가 만료되었거나 관리자에 의해 무효화되었을 수 있습니다. 담당자에게 문의해 주세요.
          </p>
        </div>
      </main>
    );
  }

  const settings = await getEventSettings(rsvp.company);

  return (
    <EditRsvpClient
      theme={OPENING_THEMES[rsvp.company]}
      token={token}
      initialValues={{
        name: rsvp.name,
        organization: rsvp.organization,
        phone: rsvp.phone,
        attending: rsvp.attending,
        attendeeCount: rsvp.attending ? rsvp.attendeeCount : 1,
        attendeeCountNote: rsvp.attendeeCountNote,
      }}
      isOpen={isRsvpOpen(settings)}
    />
  );
}
